import React, { useState, useCallback } from 'react';
import { Sparkles } from 'lucide-react';
import ArtFormModal, { ArtForm } from './ArtFormModal';
import { useContent } from '../lib/content';
import type { ArtFormContent } from '../lib/defaultContent';

// Maps a card's data onto the shape the modal expects
const toArtForm = (form: ArtFormContent): ArtForm => ({
  id: form.id,
  title: form.title.toUpperCase(),
  badge: (form.badge ?? 'All Levels').toUpperCase(),
  tagline: form.summary,
  description: form.description,
  facts: form.facts ?? [],
  whatYouLearn: form.whatYouLearn ?? [],
  image: form.image,
  ctaLabel: form.ctaLabel,
  ctaHref: form.ctaHref,
});

const Finial: React.FC = () => (
  <svg viewBox="0 0 40 28" className="w-8 h-6 mx-auto -mb-1 relative z-10" aria-hidden="true">
    <rect x="16" y="14" width="8" height="10" fill="#B91C1C" />
    <ellipse cx="20" cy="12" rx="9" ry="6" fill="#D97706" />
    <circle cx="20" cy="5" r="4" fill="#B91C1C" />
    <line x1="20" y1="0" x2="20" y2="3" stroke="#D97706" strokeWidth="2" />
  </svg>
);

const DanceForms: React.FC = () => {
  const { content } = useContent();
  const artForms = content.artForms;
  const [selectedForm, setSelectedForm] = useState<ArtForm | null>(null);
  const closeModal = useCallback(() => setSelectedForm(null), []);

  return (
    <>
      <section id="art-forms" className="relative">
        {/* TEMPLE-ARCHED COURSE CARDS */}
        <div id="art-forms-cards" className="bg-[#FDFBF7] pt-16 md:pt-24 pb-24 md:pb-32 relative overflow-hidden">
          {/* Background word */}
          <div className="absolute top-20 left-0 text-[15vw] font-black text-[#111111]/[0.03] leading-none pointer-events-none select-none z-0 whitespace-nowrap">
            ART FORMS
          </div>

          <div className="container mx-auto px-6 relative z-10">
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 border border-[#B91C1C]/40 px-4 py-2 mb-4">
                <Sparkles className="text-[#D97706]" size={14} />
                <span className="text-[#B91C1C] text-[10px] uppercase tracking-[0.35em] font-bold">Curriculum</span>
              </div>
              <h2 className="text-4xl sm:text-5xl md:text-7xl font-black text-[#111111] mb-4">THE ART FORMS</h2>
              <div className="w-24 h-[2px] editorial-rule mx-auto mb-5"></div>
              <p className="text-gray-500 text-lg max-w-xl mx-auto">Explore the four classical disciplines we live and breathe.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {artForms.map((form) => (
                <div
                  key={form.id}
                  onClick={() => setSelectedForm(toArtForm(form))}
                  className="group cursor-pointer relative transform transition-all duration-500 hover:-translate-y-2"
                >
                  <Finial />
                  {/* Arch frame */}
                  <div className="temple-arch bg-gradient-to-b from-[#B91C1C] via-[#D97706] to-[#B91C1C] p-[3px] shadow-lg group-hover:shadow-[0_20px_50px_rgba(185,28,28,0.35)] transition-shadow duration-500">
                    <div className="temple-arch relative overflow-hidden bg-[#111111] h-[440px] md:h-[470px]">
                      <img
                        src={form.image}
                        alt={form.title}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/25 to-transparent opacity-85 group-hover:opacity-95 transition-all"></div>

                      {/* Arched inner keyline */}
                      <div className="absolute inset-3 temple-arch-sm border border-white/15 pointer-events-none"></div>

                      <div className="absolute bottom-0 left-0 right-0 p-6 z-10 transition-all duration-500 group-hover:-translate-y-2">
                        <span className="inline-block text-[#FBBF24] text-[10px] font-bold uppercase tracking-[0.25em] mb-2 bg-black/40 border border-[#D97706]/40 px-3 py-1">
                          {form.badge}
                        </span>
                        <h3 className="text-3xl font-bold text-white mb-1">{form.title}</h3>
                        <p className="text-gray-300 text-sm">{form.tagline}</p>

                        <div className="overflow-hidden h-0 group-hover:h-auto group-hover:mt-4 transition-all duration-500">
                          <span className="inline-flex items-center gap-2 text-white text-[11px] font-bold uppercase tracking-[0.2em] border-b border-[#D97706] pb-1">
                            Explore <Sparkles size={12} className="text-[#FBBF24]" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ArtFormModal form={selectedForm} onClose={closeModal} />
    </>
  );
};

export default DanceForms;
