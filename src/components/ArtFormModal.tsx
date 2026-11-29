import React, { useEffect, useRef } from 'react';
import { X, BookOpen } from 'lucide-react';

export interface ArtForm {
  id: 'bharatanatyam' | 'mohiniyattam' | 'kathak' | 'kalari' | (string & {});
  title: string;
  badge: string;
  tagline: string;
  description: string;
  facts?: string[];
  whatYouLearn: string[];
  image: string;
  /** Optional per-form overrides */
  ctaLabel?: string;
  ctaHref?: string;
}

interface ArtFormModalProps {
  /** The active art form. Pass `null` to keep the modal closed. */
  form: ArtForm | null;
  onClose: () => void;
  /**
   * 'contain' (default) shows the full photo over a blurred ambient backdrop, so heads,
   * hands and postures are never cropped. 'cover' fills the frame edge to edge.
   */
  fit?: 'contain' | 'cover';
}

const ArtFormModal: React.FC<ArtFormModalProps> = ({ form, onClose, fit = 'contain' }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Esc to close, lock background scroll, move focus into the dialog
  useEffect(() => {
    if (!form) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [form, onClose]);

  if (!form) return null;

  const titleId = `art-form-title-${form.id}`;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        // Mobile: the whole card scrolls (image on top, details below).
        // Desktop: the card is fixed and only the right column scrolls if it overflows.

        className="relative w-full max-w-[880px] max-h-[92vh] md:max-h-none md:h-[min(600px,90vh)] flex flex-col md:flex-row overflow-y-auto md:overflow-hidden rounded-3xl bg-[#FBF9F5]"
      >
        {/* Close */}
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-10 h-10 rounded-full bg-white/90 text-[#111111] shadow-md backdrop-blur flex items-center justify-center transition-colors hover:bg-[#B91C1C] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
        >
          <X size={18} />
        </button>

        {/* Removed the extra div here and adjusted the grid classes */}
          {/* ---------- LEFT: MEDIA (identical frame for every art form) ---------- */}












        <div className="relative w-full md:w-1/2 h-[38vh] min-h-[220px] sm:h-[44vh] md:h-full md:min-h-[420px] shrink-0 overflow-hidden bg-transparent">
              {/* Removed ambient blurred backdrop */}
              <img
                key={form.id}
                src={form.image}
                alt={form.title}
                decoding="async"

            className="absolute inset-0 w-full h-full object-cover object-center"
              />




              {/* Removed Soft bottom shade */}
              {/* Badge */}
          <span className="absolute top-4 left-4 z-10 rounded-full bg-[#B91C1C] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white shadow-md">
                {form.badge}
              </span>
            </div>

          {/* ---------- RIGHT: CONTENT ---------- */}
        <div className="flex flex-col p-6 sm:p-8 md:p-10 md:h-full md:overflow-y-auto md:w-1/2">
            <h3
              id={titleId}
              className="text-3xl md:text-4xl font-black uppercase tracking-wide text-[#111111] leading-tight pr-10 md:pr-8"
            >
              {form.title}
            </h3>

            <p className="mt-2 text-lg md:text-xl font-semibold italic text-[#B91C1C]">
              {form.tagline}
            </p>

            <div className="my-5 h-[2px] w-16 bg-gradient-to-r from-[#B91C1C] to-[#D97706]" />

            <p className="text-[15px] leading-7 text-gray-600">{form.description}</p>

            {form.facts && form.facts.length > 0 && (
              <div className="mt-6 border-l-2 border-[#D97706] bg-[#D97706]/[0.06] px-4 py-3.5">
                <h4 className="mb-2 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#B91C1C]">
                  <BookOpen size={13} /> Good to know
                </h4>
                <ul className="space-y-2">
                  {form.facts.map((fact) => (
                    <li key={fact} className="flex items-start gap-2 text-[13.5px] leading-6 text-gray-700">
                      <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[#B91C1C]" />
                      {fact}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-7">
              <h4 className="mb-3 text-[11px] font-bold uppercase tracking-[0.3em] text-gray-500">
                What You Learn
              </h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                {form.whatYouLearn.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-gray-700">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#D97706]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA pinned to the bottom of the column */}
            <div className="mt-auto pt-8">
              <a
                href={form.ctaHref ?? '#contact'}
                onClick={onClose}
                className="block w-full rounded-full bg-[#111111] px-8 py-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-white shadow-lg transition-colors hover:bg-[#B91C1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F5]"
              >
                {form.ctaLabel ?? 'Join This Class'}
              </a>
            </div>
          </div>
        </div>
      </div>
  );
};

export default ArtFormModal;
