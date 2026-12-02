'use server';

import sharp from 'sharp';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export interface MediaRecord {
  id: string;
  filename: string;
  file_path: string;
  public_url: string;
  file_size: number;
  mime_type: string;
  alt_text: string;
  created_at: string;
}

function toPlainEnglishMediaError(err: unknown, fallback: string): string {
  const raw =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message: unknown }).message)
      : '';
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  if (code === '42501' || raw.toLowerCase().includes('permission denied')) {
    return 'Database permission denied for the media table. Please run the latest supabase/setup.sql grants in Supabase.';
  }
  if (raw.toLowerCase().includes('row-level security')) {
    return 'You do not have permission to modify the Media Library. Please sign in with an active staff account.';
  }
  if (raw.toLowerCase().includes('bucket not found')) {
    return 'The Supabase Storage "media" bucket was not found. Please run supabase/setup.sql in Supabase.';
  }
  if (!raw || raw.startsWith('[') || raw.startsWith('{')) {
    return fallback;
  }
  return raw;
}

async function requireEditor() {
  const supabase = await createClient();

  if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
    return {
      supabase,
      user: { id: 'mock-admin-id', email: 'admin@openheavens.org.uk' },
      isMock: true,
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error('Unauthorized: Please sign in.');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .single();

  if (!profile || !profile.is_active || !['editor', 'super_admin'].includes(profile.role)) {
    throw new Error('Forbidden: Active staff role required.');
  }

  return { supabase, user, isMock: false };
}

export async function uploadMediaAction(formData: FormData): Promise<{
  success: boolean;
  item?: MediaRecord;
  error?: string;
}> {
  try {
    const { supabase, user, isMock } = await requireEditor();

    const file = formData.get('file') as File | null;
    const altText = String(formData.get('alt_text') || '').trim();

    if (!file || file.size === 0) {
      return { success: false, error: 'Please select a file to upload.' };
    }
    if (altText.length < 3) {
      return {
        success: false,
        error: 'Mandatory alt text (at least 3 characters) is required for accessibility.',
      };
    }
    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return {
        success: false,
        error: 'Unsupported file type. Allowed: JPG, PNG, WebP, and PDF.',
      };
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      return {
        success: false,
        error: 'File exceeds the 5MB maximum upload limit.',
      };
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    let uploadBuffer: Buffer = rawBuffer;
    let finalMime = file.type;
    const baseName = file.name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .slice(0, 60);

    let ext = file.name.split('.').pop()?.toLowerCase() || 'bin';

    // Auto-resize images (JPG, PNG, WebP) to max 1600px width, converting to optimised WebP
    if (file.type.startsWith('image/')) {
      uploadBuffer = await sharp(rawBuffer)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 84 })
        .toBuffer();
      finalMime = 'image/webp';
      ext = 'webp';
    }

    const uniqueName = `${Date.now()}-${baseName || 'upload'}.${ext}`;
    const storagePath = `uploads/${uniqueName}`;

    if (isMock) {
      return {
        success: true,
        item: {
          id: `mock-${Date.now()}`,
          filename: uniqueName,
          file_path: storagePath,
          public_url: '/church-pew.jpg',
          file_size: uploadBuffer.length,
          mime_type: finalMime,
          alt_text: altText,
          created_at: new Date().toISOString(),
        },
      };
    }

    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(storagePath, uploadBuffer, {
        contentType: finalMime,
        upsert: false,
      });

    if (uploadError) {
      console.error('[MEDIA STORAGE UPLOAD ERROR]', {
        storagePath,
        message: uploadError.message,
        error: uploadError,
      });
      return {
        success: false,
        error: `Could not upload file to Storage: ${toPlainEnglishMediaError(uploadError, 'Storage upload failed.')}`,
      };
    }

    const { data: urlData } = supabase.storage.from('media').getPublicUrl(storagePath);
    const publicUrl = urlData.publicUrl;

    const baseRow = {
      filename: uniqueName,
      file_path: storagePath,
      file_size: uploadBuffer.length,
      mime_type: finalMime,
      alt_text: altText,
      uploaded_by: user.id,
    };

    let { data: inserted, error: dbError } = await supabase
      .from('media')
      .insert({ ...baseRow, public_url: publicUrl })
      .select()
      .single();

    // Backwards-compatible retry if the live DB has not yet added the public_url column
    if (
      dbError &&
      (dbError.code === '42703' ||
        dbError.code === 'PGRST204' ||
        dbError.message.toLowerCase().includes('public_url'))
    ) {
      console.warn('[MEDIA DB WARNING] public_url column missing; retrying insert without public_url.');
      const retry = await supabase.from('media').insert(baseRow).select().single();
      inserted = retry.data;
      dbError = retry.error;
    }

    if (dbError || !inserted) {
      console.error('[MEDIA DB INSERT ERROR]', {
        storagePath,
        code: dbError?.code,
        message: dbError?.message,
        details: dbError?.details,
        hint: dbError?.hint,
      });
      await supabase.storage.from('media').remove([storagePath]);
      return {
        success: false,
        error: toPlainEnglishMediaError(dbError, 'Could not save the media record to the database.'),
      };
    }

    const { error: auditError } = await supabase.from('audit_log').insert({
      user_id: user.id,
      user_email: user.email || 'unknown',
      action: 'INSERT',
      entity_type: 'media',
      entity_id: inserted.id,
      new_values: {
        filename: uniqueName,
        file_path: storagePath,
        public_url: publicUrl,
        alt_text: altText,
      },
    });
    if (auditError) {
      console.error('[MEDIA AUDIT LOG WARNING]', auditError);
    }

    revalidatePath('/admin/media');
    revalidatePath('/admin');
    return {
      success: true,
      item: {
        ...inserted,
        public_url: inserted.public_url || publicUrl,
      },
    };
  } catch (err: unknown) {
    console.error('[MEDIA UPLOAD UNEXPECTED ERROR]', err);
    return {
      success: false,
      error: toPlainEnglishMediaError(err, 'Failed to upload media. Please try again.'),
    };
  }
}

export async function listMediaAction(): Promise<{
  success: boolean;
  items: MediaRecord[];
  error?: string;
}> {
  try {
    const { supabase, isMock } = await requireEditor();
    if (isMock) {
      return {
        success: true,
        items: [
          {
            id: 'mock-1',
            filename: 'church-pew.jpg',
            file_path: '/church-pew.jpg',
            public_url: '/church-pew.jpg',
            file_size: 142000,
            mime_type: 'image/jpeg',
            alt_text: 'Warm sunlit wooden church pews',
            created_at: new Date().toISOString(),
          },
          {
            id: 'mock-2',
            filename: 'church-garden.jpg',
            file_path: '/church-garden.jpg',
            public_url: '/church-garden.jpg',
            file_size: 188000,
            mime_type: 'image/jpeg',
            alt_text: 'Church courtyard and garden trees in sunlight',
            created_at: new Date().toISOString(),
          },
        ],
      };
    }

    const { data, error } = await supabase
      .from('media')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[MEDIA LIST ERROR]', {
        code: error.code,
        message: error.message,
        details: error.details,
      });
      return {
        success: false,
        items: [],
        error: toPlainEnglishMediaError(error, 'Could not load the Media Library from the database.'),
      };
    }

    const items: MediaRecord[] = (data || []).map((row) => {
      const publicUrl =
        row.public_url ||
        (row.file_path.startsWith('/')
          ? row.file_path
          : supabase.storage.from('media').getPublicUrl(row.file_path).data.publicUrl);
      return {
        id: row.id,
        filename: row.filename,
        file_path: row.file_path,
        public_url: publicUrl,
        file_size: row.file_size,
        mime_type: row.mime_type,
        alt_text: row.alt_text,
        created_at: row.created_at,
      };
    });

    return { success: true, items };
  } catch (err: unknown) {
    console.error('[MEDIA LIST UNEXPECTED ERROR]', err);
    return {
      success: false,
      items: [],
      error: toPlainEnglishMediaError(err, 'Could not load the Media Library.'),
    };
  }
}

export async function deleteMediaAction(id: string, filePath: string) {
  try {
    const { supabase, user, isMock } = await requireEditor();
    if (isMock) return { success: true };

    if (filePath && !filePath.startsWith('/')) {
      const { error: storageError } = await supabase.storage.from('media').remove([filePath]);
      if (storageError) {
        console.error('[MEDIA DELETE STORAGE WARNING]', storageError.message);
      }
    }

    const { error: dbError } = await supabase.from('media').delete().eq('id', id);
    if (dbError) throw dbError;

    await supabase.from('audit_log').insert({
      user_id: user.id,
      user_email: user.email || 'unknown',
      action: 'DELETE',
      entity_type: 'media',
      entity_id: id,
      old_values: { file_path: filePath },
    });

    revalidatePath('/admin/media');
    return { success: true };
  } catch (err: unknown) {
    console.error('[MEDIA DELETE ERROR]', err);
    return {
      success: false,
      error: toPlainEnglishMediaError(err, 'Could not delete the media file.'),
    };
  }
}
