import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_STORE_PROFILE, StoreProfile } from '../data/siteContent';

interface StoreSettingsModalProps {
  open: boolean;
  profile: StoreProfile;
  onClose: () => void;
  onSave: (next: StoreProfile) => void;
}

export function StoreSettingsModal({ open, profile, onClose, onSave }: StoreSettingsModalProps) {
  const [form, setForm] = useState<StoreProfile>(profile);

  useEffect(() => {
    if (open) setForm(profile);
  }, [open, profile]);

  if (!open) return null;

  const update = (key: keyof StoreProfile, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-royal-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-surface border border-line overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full shop-accent-stripe" aria-hidden="true" />
        <div className="flex items-center justify-between px-6 py-4 border-b border-line">
          <div>
            <h2 className="text-base font-bold text-royal-950">Edit Store Information</h2>
            <p className="text-xs text-ink-muted">
              Update store name, phone, WhatsApp, email, address, and hours anytime
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ink-secondary">Store / Brand Name</label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => update('storeName', e.target.value)}
              className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-royal-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Phone Number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => update('phone', e.target.value)}
                placeholder="+92 300 0000000"
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm font-mono text-ink focus:outline-none focus:border-royal-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">WhatsApp (digits only)</label>
              <input
                type="text"
                value={form.whatsappNumber}
                onChange={(e) => update('whatsappNumber', e.target.value)}
                placeholder="923000000000"
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm font-mono text-ink focus:outline-none focus:border-royal-800"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ink-secondary">Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-royal-800"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Street Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => update('address', e.target.value)}
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-royal-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">City / Region</label>
              <input
                type="text"
                value={form.cityRegion}
                onChange={(e) => update('cityRegion', e.target.value)}
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-royal-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Weekday Hours</label>
              <input
                type="text"
                value={form.hoursWeekdays}
                onChange={(e) => update('hoursWeekdays', e.target.value)}
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-royal-800"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Sunday Hours</label>
              <input
                type="text"
                value={form.hoursSunday}
                onChange={(e) => update('hoursSunday', e.target.value)}
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-royal-800"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-ink-secondary">Google Maps Search Query</label>
            <input
              type="text"
              value={form.mapsQuery}
              onChange={(e) => update('mapsQuery', e.target.value)}
              placeholder="e.g., Main Bazaar Sangla Hill"
              className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2 text-sm text-ink focus:outline-none focus:border-royal-800"
            />
          </div>

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-line">
            <button
              type="button"
              onClick={() => setForm(DEFAULT_STORE_PROFILE)}
              className="text-xs text-ink-muted hover:text-royal-900"
            >
              Reset defaults
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-line text-xs font-medium text-ink hover:bg-canvas"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg btn-brand-green text-xs font-semibold"
              >
                Save Details
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
