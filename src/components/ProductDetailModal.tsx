import { useEffect, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { buildWhatsAppUrl, CatalogProduct, StoreProfile } from '../data/siteContent';

interface ProductDetailModalProps {
  product: CatalogProduct | null;
  storeProfile: StoreProfile;
  onClose: () => void;
  onRequestQuote: (productName: string, finish: string) => void;
}

export function ProductDetailModal({
  product,
  storeProfile,
  onClose,
  onRequestQuote,
}: ProductDetailModalProps) {
  const [selectedFinish, setSelectedFinish] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedFinish(product.finishes[0] ?? '');
    }
  }, [product]);

  if (!product) return null;

  const waMessage = `Hello ${storeProfile.storeName}, I would like pricing and availability for: ${product.name} (${product.code})${
    selectedFinish ? ` — Finish: ${selectedFinish}` : ''
  }.`;

  return (
    <div
      className="fixed inset-0 z-50 bg-royal-950/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl rounded-2xl bg-surface border border-line overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-6 relative bg-canvas min-h-[260px] md:min-h-[420px]">
          <img
            src={product.image}
            alt={product.name}
            referrerPolicy="no-referrer"
            style={{ objectPosition: product.objectPosition ?? 'center center' }}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="md:hidden absolute top-3 right-3 p-2 rounded-lg bg-royal-950/80 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="text-xs text-ink-muted font-mono">
                {product.code} · <span className="text-brand-green font-semibold font-sans">{product.availability}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="hidden md:inline-flex p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-royal-950 leading-snug">
                {product.name}
              </h2>
              <p className="text-sm text-ink-secondary mt-2.5 leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-line text-xs">
              <div>
                <p className="text-ink-muted">Material</p>
                <p className="text-ink font-semibold mt-0.5">{product.material}</p>
              </div>
              <div>
                <p className="text-ink-muted">Dimensions</p>
                <p className="text-ink font-semibold mt-0.5 tabular-nums">{product.dimensions}</p>
              </div>
            </div>

            {product.finishes.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs text-ink-muted">Available Finishes</p>
                <div className="flex flex-wrap gap-2">
                  {product.finishes.map((finish) => {
                    const active = selectedFinish === finish;
                    return (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => setSelectedFinish(finish)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          active
                            ? 'bg-royal-800 text-white'
                            : 'bg-canvas text-ink-secondary border border-line hover:border-royal-800'
                        }`}
                      >
                        {finish}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2.5 pt-4 border-t border-line">
            <a
              href={buildWhatsAppUrl(storeProfile.whatsappNumber, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg btn-brand-green text-sm font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              Inquire on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                onRequestQuote(product.name, selectedFinish);
                onClose();
              }}
              className="w-full py-2.5 rounded-lg border border-royal-800 text-royal-800 hover:bg-royal-50 text-sm font-semibold transition-colors"
            >
              Request Custom Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
