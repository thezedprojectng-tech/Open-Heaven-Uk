'use client';

import React, { useState } from 'react';
import { Save, Plus, Trash2, Edit, Clock } from 'lucide-react';
import { SiteSettings, ServiceTime } from '@/types';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminButton } from '@/components/admin/AdminButton';
import { DataTable, DataTableColumn, DataTableAction } from '@/components/admin/DataTable';
import { StatusBadge } from '@/components/admin/StatusBadge';
import { AdminDrawer, ConfirmDialog } from '@/components/admin/AdminDrawer';
import { AdminToast, ToastMessage } from '@/components/admin/AdminToast';
import {
  AdminField,
  AdminFormSection,
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  ADMIN_TEXTAREA_CLASS,
} from '@/components/admin/AdminField';
import {
  updateSiteSettingsAction,
  saveServiceTimeAction,
  deleteServiceTimeAction,
} from '@/lib/actions/admin';
import { scrollToFirstAdminError } from '@/lib/validation/admin-errors';

const EMPTY_SERVICE: Partial<ServiceTime> = {
  title: '',
  day_of_week: 'Sunday',
  start_time: '10:30',
  end_time: '12:30',
  venue: 'Main Auditorium, Edgware',
  description: '',
  is_online: false,
  online_link: '',
  is_active: true,
  display_order: 1,
};

export function SettingsManager({
  initialSettings,
  initialServiceTimes,
}: {
  initialSettings: SiteSettings;
  initialServiceTimes: ServiceTime[];
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [services, setServices] = useState<ServiceTime[]>(initialServiceTimes);
  const [savingSettings, setSavingSettings] = useState(false);
  const [serviceDrawerOpen, setServiceDrawerOpen] = useState(false);
  const [currentService, setCurrentService] = useState<Partial<ServiceTime>>(EMPTY_SERVICE);
  const [isDirty, setIsDirty] = useState(false);
  const [savingService, setSavingService] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ServiceTime | null>(null);
  const [deletingService, setDeletingService] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [settingsErrors, setSettingsErrors] = useState<Record<string, string>>({});
  const [serviceErrors, setServiceErrors] = useState<Record<string, string>>({});

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSettingsErrors({});
    setSavingSettings(true);
    try {
      const res = await updateSiteSettingsAction({
        church_name: settings.church_name,
        charity_number: settings.charity_number,
        address_line1: settings.address_line1,
        address_line2: settings.address_line2 || '',
        city: settings.city,
        postcode: settings.postcode,
        primary_phone: settings.primary_phone,
        secondary_phone: settings.secondary_phone || '',
        contact_email: settings.contact_email,
        bank_name: settings.bank_name,
        bank_account_name: settings.bank_account_name,
        bank_sort_code: settings.bank_sort_code,
        bank_account_number: settings.bank_account_number,
        gift_aid_notice: settings.gift_aid_notice,
        social_facebook: settings.social_facebook || '',
        social_instagram: settings.social_instagram || '',
        social_youtube: settings.social_youtube || '',
        social_twitter: settings.social_twitter || '',
        visit_starting_count: settings.visit_starting_count ?? 0,
      });
      if (!res.success) {
        if (res.fieldErrors) {
          setSettingsErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({ id: Date.now().toString(), type: 'error', message: res.error || 'Save failed.' });
        return;
      }
      setToast({ id: Date.now().toString(), type: 'success', message: 'Site settings saved.' });
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    setServiceErrors({});
    setSavingService(true);
    try {
      const res = await saveServiceTimeAction({
        id: currentService.id,
        title: currentService.title || '',
        day_of_week:
          (currentService.day_of_week as ServiceTime['day_of_week'] &
            ('Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday')) ||
          'Sunday',
        start_time: currentService.start_time || '10:30',
        end_time: currentService.end_time || '12:30',
        venue: currentService.venue || '',
        description: currentService.description || '',
        is_online: Boolean(currentService.is_online),
        online_link: currentService.online_link || '',
        is_active: currentService.is_active !== false,
        display_order: Number(currentService.display_order || 0),
      });
      if (!res.success) {
        if (res.fieldErrors) {
          setServiceErrors(res.fieldErrors);
          scrollToFirstAdminError();
        }
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Failed to save service time.',
        });
        return;
      }
      if (currentService.id) {
        setServices(
          services.map((s) =>
            s.id === currentService.id ? ({ ...s, ...currentService } as ServiceTime) : s
          )
        );
      } else {
        setServices([
          ...services,
          { ...currentService, id: Date.now().toString() } as ServiceTime,
        ]);
      }
      setIsDirty(false);
      setServiceDrawerOpen(false);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Service time saved.' });
    } finally {
      setSavingService(false);
    }
  }

  async function confirmDeleteService() {
    if (!deleteTarget) return;
    setDeletingService(true);
    try {
      const res = await deleteServiceTimeAction(deleteTarget.id);
      if (!res.success) {
        setToast({
          id: Date.now().toString(),
          type: 'error',
          message: res.error || 'Delete failed.',
        });
        return;
      }
      setServices(services.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
      setToast({ id: Date.now().toString(), type: 'success', message: 'Service time deleted.' });
    } finally {
      setDeletingService(false);
    }
  }

  const serviceColumns: DataTableColumn<ServiceTime>[] = [
    {
      key: 'title',
      header: 'Service',
      render: (s) => (
        <div className="min-w-0">
          <p className="font-semibold text-[var(--a-ink)]">{s.title}</p>
          <p className="text-[12px] text-[var(--a-muted)]">{s.venue}</p>
        </div>
      ),
    },
    {
      key: 'when',
      header: 'Day & Time',
      render: (s) => (
        <span className="text-[13px] text-[var(--a-ink)] whitespace-nowrap">
          {s.day_of_week} &middot; <span className="font-mono">{s.start_time}</span>
          {s.end_time ? `–${s.end_time}` : ''}
        </span>
      ),
    },
    {
      key: 'format',
      header: 'Format',
      render: (s) => (
        <StatusBadge
          status={s.is_online ? 'Online' : 'In-Person'}
          variant={s.is_online ? 'teal' : 'blue'}
        />
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => (
        <StatusBadge
          status={s.is_active ? 'Active' : 'Inactive'}
          variant={s.is_active ? 'active' : 'inactive'}
        />
      ),
    },
  ];

  const serviceActions: DataTableAction<ServiceTime>[] = [
    {
      label: 'Edit',
      icon: <Edit className="w-4 h-4" aria-hidden="true" />,
      onClick: (s) => {
        setCurrentService(s);
        setIsDirty(false);
        setServiceDrawerOpen(true);
      },
    },
    {
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" aria-hidden="true" />,
      destructive: true,
      onClick: (s) => setDeleteTarget(s),
    },
  ];

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Site Settings"
        description="Manage weekly service times (single source of truth for the public site), contact details, and giving information."
      />

      {/* Service Times Section */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-[18px] font-bold text-[var(--a-ink)]">Weekly Service Times</h2>
            <p className="text-[13px] text-[var(--a-muted)]">
              Synced directly to the public Service Times bar and Week Plan.
            </p>
          </div>
          <AdminButton
            variant="primary"
            onClick={() => {
              setCurrentService({ ...EMPTY_SERVICE, display_order: services.length + 1 });
              setIsDirty(false);
              setServiceDrawerOpen(true);
            }}
            icon={<Plus className="w-4 h-4" aria-hidden="true" />}
          >
            Add service time
          </AdminButton>
        </div>

        <DataTable
          rows={services}
          columns={serviceColumns}
          actions={serviceActions}
          emptyIcon={<Clock className="w-6 h-6 text-[var(--a-amber)]" aria-hidden="true" />}
          emptyTitle="No service times configured"
          emptyDescription="Add your Sunday and midweek gathering times."
        />
      </section>

      {/* General Church Settings Form */}
      <form onSubmit={handleSaveSettings} noValidate className="admin-card p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--a-border)]">
          <div>
            <h2 className="text-[18px] font-bold text-[var(--a-ink)]">Church Details &amp; Giving</h2>
            <p className="text-[13px] text-[var(--a-muted)]">
              Displayed in the footer, Contact page, and Give page.
            </p>
          </div>
          <AdminButton
            type="submit"
            variant="primary"
            loading={savingSettings}
            icon={<Save className="w-4 h-4" aria-hidden="true" />}
          >
            Save settings
          </AdminButton>
        </div>

        <AdminFormSection title="Identity & Address">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Church Name" htmlFor="st-name" required error={settingsErrors.church_name}>
              <input
                id="st-name"
                required
                value={settings.church_name}
                onChange={(e) => setSettings({ ...settings, church_name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Charity Number" htmlFor="st-charity" required error={settingsErrors.charity_number}>
              <input
                id="st-charity"
                required
                value={settings.charity_number}
                onChange={(e) => setSettings({ ...settings, charity_number: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField
              label="Visit Counter Starting Count (Optional)"
              htmlFor="st-visit-start"
              helper="Leave at 0 to count only new visits, or enter genuine historical visits from a previous site."
            >
              <input
                id="st-visit-start"
                type="number"
                min={0}
                value={settings.visit_starting_count ?? 0}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    visit_starting_count: Math.max(0, Number.parseInt(e.target.value || '0', 10) || 0),
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Address Line 1" htmlFor="st-addr1" required>
              <input
                id="st-addr1"
                required
                value={settings.address_line1}
                onChange={(e) => setSettings({ ...settings, address_line1: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Address Line 2" htmlFor="st-addr2">
              <input
                id="st-addr2"
                value={settings.address_line2 || ''}
                onChange={(e) => setSettings({ ...settings, address_line2: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="City" htmlFor="st-city" required>
              <input
                id="st-city"
                required
                value={settings.city}
                onChange={(e) => setSettings({ ...settings, city: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Postcode" htmlFor="st-post" required>
              <input
                id="st-post"
                required
                value={settings.postcode}
                onChange={(e) => setSettings({ ...settings, postcode: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>
        </AdminFormSection>

        <AdminFormSection title="Contact & Social Links">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <AdminField label="Primary Phone" htmlFor="st-p1" required>
              <input
                id="st-p1"
                required
                value={settings.primary_phone}
                onChange={(e) => setSettings({ ...settings, primary_phone: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Secondary Phone" htmlFor="st-p2">
              <input
                id="st-p2"
                value={settings.secondary_phone || ''}
                onChange={(e) => setSettings({ ...settings, secondary_phone: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Contact Email" htmlFor="st-email" required>
              <input
                id="st-email"
                type="email"
                required
                value={settings.contact_email}
                onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="YouTube URL" htmlFor="st-yt">
              <input
                id="st-yt"
                type="url"
                value={settings.social_youtube || ''}
                onChange={(e) => setSettings({ ...settings, social_youtube: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Instagram URL" htmlFor="st-ig">
              <input
                id="st-ig"
                type="url"
                value={settings.social_instagram || ''}
                onChange={(e) => setSettings({ ...settings, social_instagram: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Facebook URL" htmlFor="st-fb">
              <input
                id="st-fb"
                type="url"
                value={settings.social_facebook || ''}
                onChange={(e) => setSettings({ ...settings, social_facebook: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="X / Twitter URL" htmlFor="st-tw">
              <input
                id="st-tw"
                type="url"
                value={settings.social_twitter || ''}
                onChange={(e) => setSettings({ ...settings, social_twitter: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>
        </AdminFormSection>

        <AdminFormSection title="Bank Details & Gift Aid">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AdminField label="Bank Name" htmlFor="st-bname" required>
              <input
                id="st-bname"
                required
                value={settings.bank_name}
                onChange={(e) => setSettings({ ...settings, bank_name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Account Name" htmlFor="st-bacc" required>
              <input
                id="st-bacc"
                required
                value={settings.bank_account_name}
                onChange={(e) => setSettings({ ...settings, bank_account_name: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Sort Code" htmlFor="st-sort" required>
              <input
                id="st-sort"
                required
                value={settings.bank_sort_code}
                onChange={(e) => setSettings({ ...settings, bank_sort_code: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="Account Number" htmlFor="st-num" required>
              <input
                id="st-num"
                required
                value={settings.bank_account_number}
                onChange={(e) => setSettings({ ...settings, bank_account_number: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>
          <AdminField label="Gift Aid Notice" htmlFor="st-ga" required>
            <textarea
              id="st-ga"
              required
              rows={3}
              value={settings.gift_aid_notice}
              onChange={(e) => setSettings({ ...settings, gift_aid_notice: e.target.value })}
              className={ADMIN_TEXTAREA_CLASS}
            />
          </AdminField>
        </AdminFormSection>
      </form>

      <AdminDrawer
        open={serviceDrawerOpen}
        title={currentService.id ? 'Edit Service Time' : 'Add Service Time'}
        isDirty={isDirty}
        onClose={() => setServiceDrawerOpen(false)}
        footer={
          <>
            <AdminButton
              variant="secondary"
              onClick={() => setServiceDrawerOpen(false)}
              disabled={savingService}
            >
              Cancel
            </AdminButton>
            <AdminButton type="submit" form="service-form" variant="primary" loading={savingService}>
              Save service time
            </AdminButton>
          </>
        }
      >
        <form id="service-form" onSubmit={handleSaveService} className="space-y-5">
          <AdminField label="Service Label" htmlFor="sv-title" required>
            <input
              id="sv-title"
              required
              value={currentService.title || ''}
              onChange={(e) => {
                setCurrentService({ ...currentService, title: e.target.value });
                setIsDirty(true);
              }}
              placeholder="e.g. Sunday Morning Worship"
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <AdminField label="Day" htmlFor="sv-day" required>
              <select
                id="sv-day"
                value={currentService.day_of_week || 'Sunday'}
                onChange={(e) => {
                  setCurrentService({
                    ...currentService,
                    day_of_week: e.target.value as ServiceTime['day_of_week'],
                  });
                  setIsDirty(true);
                }}
                className={ADMIN_SELECT_CLASS}
              >
                {['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
            </AdminField>
            <AdminField label="Start Time" htmlFor="sv-start" required error={serviceErrors.start_time}>
              <input
                id="sv-start"
                required
                value={currentService.start_time || ''}
                onChange={(e) => {
                  setCurrentService({ ...currentService, start_time: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="10:30"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
            <AdminField label="End Time" htmlFor="sv-end" error={serviceErrors.end_time}>
              <input
                id="sv-end"
                value={currentService.end_time || ''}
                onChange={(e) => {
                  setCurrentService({ ...currentService, end_time: e.target.value });
                  setIsDirty(true);
                }}
                placeholder="12:30"
                className={ADMIN_INPUT_CLASS}
              />
            </AdminField>
          </div>

          <AdminField label="Venue / Place" htmlFor="sv-venue" required error={serviceErrors.venue}>
            <input
              id="sv-venue"
              required
              value={currentService.venue || ''}
              onChange={(e) => {
                setCurrentService({ ...currentService, venue: e.target.value });
                setIsDirty(true);
              }}
              className={ADMIN_INPUT_CLASS}
            />
          </AdminField>

          <AdminField label="Description" htmlFor="sv-desc">
            <textarea
              id="sv-desc"
              rows={3}
              value={currentService.description || ''}
              onChange={(e) => {
                setCurrentService({ ...currentService, description: e.target.value });
                setIsDirty(true);
              }}
              className={ADMIN_TEXTAREA_CLASS}
            />
          </AdminField>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--a-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(currentService.is_online)}
                onChange={(e) => {
                  setCurrentService({ ...currentService, is_online: e.target.checked });
                  setIsDirty(true);
                }}
                className="w-4 h-4 rounded border-[var(--a-border)] text-[var(--a-primary)]"
              />
              <span>Online / Livestreamed service</span>
            </label>
            {Boolean(currentService.is_online) && (
              <AdminField
                label="Online Join Link (optional)"
                helper="Shown as a 'Join online' button on the website only when set. Never enter Zoom IDs or passcodes here."
              >
                <input
                  type="url"
                  value={currentService.online_link || ''}
                  onChange={(e) => {
                    setCurrentService({ ...currentService, online_link: e.target.value });
                    setIsDirty(true);
                  }}
                  className={ADMIN_INPUT_CLASS}
                  placeholder="https://..."
                />
              </AdminField>
            )}
            <label className="flex items-center gap-2.5 text-[14px] font-medium text-[var(--a-ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={currentService.is_active !== false}
                onChange={(e) => {
                  setCurrentService({ ...currentService, is_active: e.target.checked });
                  setIsDirty(true);
                }}
                className="w-4 h-4 rounded border-[var(--a-border)] text-[var(--a-primary)]"
              />
              <span>Active on public site</span>
            </label>
          </div>
        </form>
      </AdminDrawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete "${deleteTarget?.title}"?`}
        description={`This will permanently remove "${deleteTarget?.title}" from weekly service times.`}
        loading={deletingService}
        onConfirm={confirmDeleteService}
        onCancel={() => setDeleteTarget(null)}
      />

      <AdminToast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
