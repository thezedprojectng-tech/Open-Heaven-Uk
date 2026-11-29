'use client';

import React, { useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Undo,
  Redo,
} from 'lucide-react';

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function TiptapEditor({ value, onChange }: TiptapEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          class: 'underline text-[var(--a-primary)]',
        },
      }),
    ],
    content: value || '',
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          'min-h-[260px] px-4 py-3 text-[14px] text-[var(--a-ink)] focus:outline-none prose prose-sm max-w-none',
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div className="h-72 rounded-[8px] border border-[var(--a-border)] bg-[var(--a-bg)] animate-pulse" />
    );
  }

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes('link').href || '';
    const url = window.prompt('Enter link URL (https:// or mailto:):', prev);
    if (url === null) return;
    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run();
  }

  const btnClass = (active: boolean) =>
    `p-1.5 rounded-[6px] text-xs transition-colors ${
      active
        ? 'bg-[var(--a-primary-soft)] text-[var(--a-primary)]'
        : 'text-[var(--a-muted)] hover:bg-[var(--a-surface)] hover:text-[var(--a-ink)]'
    }`;

  return (
    <div className="border border-[var(--a-border)] rounded-[8px] overflow-hidden bg-[var(--a-surface)] focus-within:border-[var(--a-primary)] focus-within:ring-2 focus-within:ring-[var(--a-primary)]/20">
      <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 border-b border-[var(--a-border)] bg-[var(--a-bg)]">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor.isActive('heading', { level: 2 }))}
          title="Heading 2"
          aria-label="Heading 2"
        >
          <Heading2 className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor.isActive('heading', { level: 3 }))}
          title="Heading 3"
          aria-label="Heading 3"
        >
          <Heading3 className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnClass(editor.isActive('bold'))}
          title="Bold"
          aria-label="Bold"
        >
          <Bold className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnClass(editor.isActive('italic'))}
          title="Italic"
          aria-label="Italic"
        >
          <Italic className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnClass(editor.isActive('bulletList'))}
          title="Bullet List"
          aria-label="Bullet List"
        >
          <List className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor.isActive('orderedList'))}
          title="Numbered List"
          aria-label="Numbered List"
        >
          <ListOrdered className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor.isActive('blockquote'))}
          title="Quote"
          aria-label="Quote"
        >
          <Quote className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={setLink}
          className={btnClass(editor.isActive('link'))}
          title="Add/Edit Link"
          aria-label="Add or edit link"
        >
          <Link2 className="w-4 h-4" aria-hidden="true" />
        </button>
        <div className="h-4 w-px bg-[var(--a-border)] mx-1" aria-hidden="true" />
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          className={btnClass(false)}
          title="Undo"
          aria-label="Undo"
        >
          <Undo className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          className={btnClass(false)}
          title="Redo"
          aria-label="Redo"
        >
          <Redo className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
