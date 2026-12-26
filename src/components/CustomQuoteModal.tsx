import { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, StoreProfile } from '../data/siteContent';

interface CustomQuoteModalProps {
  open: boolean;
  initialProject?: string;
  storeProfile: StoreProfile;
  onClose: () => void;
}

export function CustomQuoteModal({
  open,
  initialProject = '',
  storeProfile,
  onClose,
}: CustomQuoteModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState('Custom Iron Entrance Door');
  const [dimensions, setDimensions] = useState('');
  const [finish, setFinish] = useState('Matte Black Powder Coat');
  const [details, setDetails] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setProjectType(initialProject || 'Custom Iron Entrance Door');
    setError('');
    setSubmitted(false);
  }, [open, initialProject]);

  if (!open) return null;

  const waMessage = `Custom Design Request — ${storeProfile.storeName}\nName: ${name || '-'}\nPhone: ${phone || '-'}\nProject: ${projectType}\nDimensions: ${dimensions || 'To be measured'}\nFinish: ${finish}\nDetails: ${details || '-'}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone number so we can reply with your quote.');
      return;
    }
    setError('');
    setSubmitted(true);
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
            <h2 className="text-lg font-bold text-royal-950">Request Custom Design</h2>
            <p className="text-xs text-ink-muted">
              Custom iron doors, steel fabrication, gates, paint drums, or fitted hardware
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quote modal"
            className="p-2 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-brand-green mx-auto" />
            <div>
              <h3 className="text-xl font-bold text-royal-950">Request Received</h3>
              <p className="text-sm text-ink-secondary mt-1.5 max-w-sm mx-auto">
                Thank you, {name}. Our team will review your {projectType} specifications and contact you at {phone}.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
              <a
                href={buildWhatsAppUrl(storeProfile.whatsappNumber, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg btn-brand-green text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                Send via WhatsApp
              </a>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-lg border border-line text-sm font-medium text-ink hover:bg-canvas"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-secondary">Full Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-secondary">Phone / WhatsApp *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+XX XXX XXXXXXX"
                  className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm font-mono text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Product / Project Type</label>
              <input
                list="project-type-list"
                type="text"
                value={projectType}
                onChange={(e) => setProjectType(e.target.value)}
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-royal-800"
              />
              <datalist id="project-type-list">
                <option value="Custom Iron Entrance Door" />
                <option value="Steel Gate & Security Grill" />
                <option value="Custom Steel Rack / Fridge Jali" />
                <option value="Bulk Paints & Paint Drums Order" />
                <option value="Metal Sheets, Pipes & Cutting" />
                <option value="Door Handles, Locks & Sanitary Set" />
              </datalist>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-secondary">Dimensions (if known)</label>
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g., 7 ft × 4 ft"
                  className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-ink-secondary">Preferred Finish</label>
                <select
                  value={finish}
                  onChange={(e) => setFinish(e.target.value)}
                  className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:border-royal-800"
                >
                  <option>Matte Black Powder Coat</option>
                  <option>Brushed Stainless Steel</option>
                  <option>Antique Brass / Gold Accent</option>
                  <option>Royal Indigo / Custom Color</option>
                  <option>Custom Shade Match</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-ink-secondary">Requirements &amp; Notes</label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share design preferences, gauge, quantity, or timeline..."
                className="w-full rounded-lg bg-canvas border border-line px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:border-royal-800 resize-none"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="submit"
                className="flex-1 py-3 rounded-lg btn-brand-green text-sm font-semibold"
              >
                Submit Quote Request
              </button>
              <a
                href={buildWhatsAppUrl(storeProfile.whatsappNumber, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-royal-800 text-royal-800 hover:bg-royal-50 text-sm font-semibold transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-brand-green" />
                WhatsApp
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
