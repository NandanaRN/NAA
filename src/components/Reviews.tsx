import React, { useRef } from 'react';
import { Quote, MapPin, Star, ChevronLeft, ChevronRight } from 'lucide-react';

const testimonials = [
  {
    name: 'Priyaja',
    location: 'Student · Restarting after a break',
    review:
      'After a long break from dance, I was unsure if I could start again. Natyakshetra made it completely seamless — Guru Vinitha gave disciplined foundational training with immense encouragement, and I never felt out of place. Each session is purposeful and deeply fulfilling. Highly recommended if you are restarting your dance journey!',
    rating: 5,
  },
  {
    name: 'Anithasaju',
    location: 'Chandapura',
    review:
      'I am learning dance at Natyakshetra Arts Academy, Chandapura. The teaching is excellent and the teachers are very supportive and friendly. It feels like a second family. Really happy to be part of this academy.',
    rating: 5,
  },
  {
    name: 'Meenakshi V',
    location: 'Student',
    review:
      'A place that gave me confidence, strength and a deep love for dance. Every class pushes me a little further, and the support from Vinitha ma’am makes all the difference. Forever grateful to be part of Natyakshetra.',
    rating: 5,
  },
  {
    name: 'Deepa S',
    location: 'Parent · Chandapura',
    review:
      'My daughter started as a complete beginner, and the patience with which she is guided is remarkable. Basics are taught with so much care, and the children are encouraged at every step. As a parent, I feel reassured seeing her confidence grow.',
    rating: 5,
  },
  {
    name: 'Ramya K',
    location: 'Adult Student · Restarting',
    review:
      'Returning to dance as an adult after so many years felt intimidating, but the atmosphere here is flexible and genuinely supportive. There is no pressure to keep up — only steady guidance and encouragement. It has been a wonderful way to reconnect with the art.',
    rating: 5,
  },
  {
    name: 'Shwetha M',
    location: 'Student · Chandapura Studio',
    review:
      'The Guru–Shishya discipline here is traditional and deeply respectful, yet the studio culture is warm and positive. Guru Vinitha Nair holds every student to a high standard while making each class feel encouraging. It is a truly special place to learn.',
    rating: 5,
  },
];

const Reviews: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-card]');
    const amount = (card?.offsetWidth ?? 320) + 20;
    el.scrollBy({ left: dir * amount, behavior: 'smooth' });
  };

  return (
    <section id="reviews" className="py-16 md:py-20 bg-[#FDFBF7] relative overflow-hidden scroll-mt-24">
      {/* Top hairline */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#D97706] via-[#B91C1C] to-[#D97706]"></div>

      {/* Subtle watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[16vw] font-black text-[#111111]/[0.02] select-none pointer-events-none whitespace-nowrap">
        VOICES
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 px-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-8 md:w-12 h-px bg-[#D97706]"></span>
            <span className="text-[#B91C1C] text-[10px] md:text-xs uppercase tracking-[0.35em] md:tracking-[0.4em] font-bold">
              Testimonials
            </span>
            <span className="w-8 md:w-12 h-px bg-[#D97706]"></span>
          </div>

          <h2 className="text-[2.2rem] sm:text-5xl md:text-6xl font-black text-[#111111] leading-[0.95]">
            VOICES OF <span className="text-fire">ART</span>
          </h2>

          <div className="flex items-center justify-center gap-2.5 mt-4">
            <span className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#B91C1C]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#B91C1C]"></span>
          </div>
        </div>

        {/* Slider + arrows */}
        <div className="relative max-w-5xl mx-auto">
          <button
            type="button"
            aria-label="Previous reviews"
            onClick={() => scrollBy(-1)}
            className="hidden md:flex absolute -left-4 lg:-left-12 top-1/2 -translate-y-1/2 z-20 w-11 h-11 items-center justify-center bg-white border border-[#B91C1C]/15 shadow-[0_8px_24px_rgba(185,28,28,0.08)] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white hover:border-[#B91C1C] transition-colors duration-300"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            aria-label="Next reviews"
            onClick={() => scrollBy(1)}
            className="absolute -right-2 md:-right-4 lg:-right-12 top-1/2 -translate-y-1/2 z-20 w-11 h-11 flex items-center justify-center bg-white border border-[#B91C1C]/15 shadow-[0_8px_24px_rgba(185,28,28,0.08)] text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white hover:border-[#B91C1C] transition-colors duration-300"
          >
            <ChevronRight size={20} />
          </button>

          {/* Edge fades */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r from-[#FDFBF7] to-transparent z-10"></div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-[#FDFBF7] to-transparent z-10"></div>

          <div
            ref={trackRef}
            className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {testimonials.map((t, i) => (
              <article
                key={i}
                data-card
                className="group relative w-[85vw] sm:w-[360px] shrink-0 snap-start bg-white border border-[#B91C1C]/10 shadow-[0_8px_30px_rgba(185,28,28,0.05)] p-6 sm:p-7 flex flex-col hover:border-[#D97706]/50 hover:shadow-[0_12px_40px_rgba(217,119,6,0.10)] transition-all duration-300"
              >
                <Quote
                  className="absolute top-5 right-5 text-[#B91C1C]/10 group-hover:text-[#B91C1C]/20 transition-colors"
                  size={40}
                />

                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, s) => (
                    <Star
                      key={s}
                      size={14}
                      className="text-[#D97706] fill-[#D97706]"
                    />
                  ))}
                </div>

                <p className="text-gray-600 text-[15px] leading-relaxed italic mb-5 flex-1">
                  “{t.review}”
                </p>

                <div className="w-10 h-px bg-gradient-to-r from-[#B91C1C] to-transparent mb-4"></div>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#111111] rounded-full flex items-center justify-center text-white font-serif font-bold text-sm shrink-0 group-hover:bg-[#B91C1C] transition-colors duration-300">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-serif font-bold text-[#111111] text-sm sm:text-base">
                      {t.name}
                    </h4>
                    <p className="text-gray-400 text-xs flex items-center gap-1 mt-0.5">
                      <MapPin size={11} />
                      {t.location}
                    </p>
                  </div>
                </div>

                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"></span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
