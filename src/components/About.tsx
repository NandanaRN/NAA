import React from 'react';
import TempleMandala from './TempleMandala';

const About: React.FC = () => {
  return (
    <section id="about" className="bg-[#FDFBF7] pt-16 md:pt-24 pb-16 md:pb-24 relative overflow-hidden">

      {/* Background gradient */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#B91C1C]/5 to-transparent pointer-events-none"></div>

      {/* Giant watermark */}
      <div className="absolute bottom-4 right-0 text-[22vw] font-black text-[#111111]/[0.04] leading-none pointer-events-none select-none z-0">
        PARAMPARA
      </div>

      {/* Corner frames */}
      <div className="absolute top-6 left-6 w-16 h-16 border-l-2 border-t-2 border-[#B91C1C]/30 pointer-events-none"></div>
      <div className="absolute top-6 right-6 w-16 h-16 border-r-2 border-t-2 border-[#B91C1C]/30 pointer-events-none"></div>
      <div className="absolute bottom-6 left-6 w-16 h-16 border-l-2 border-b-2 border-[#D97706]/40 pointer-events-none"></div>
      <div className="absolute bottom-6 right-6 w-16 h-16 border-r-2 border-b-2 border-[#D97706]/40 pointer-events-none"></div>

      {/* Spinning mandala — top right decoration */}
      <div className="absolute -top-24 -right-24 w-[420px] h-[420px] md:w-[520px] md:h-[520px] opacity-[0.1] animate-spin-slow pointer-events-none z-0" style={{ animationDuration: '80s' }}>
        <TempleMandala className="w-full h-full" color="#B91C1C" accent="#D97706" strokeWidth={0.5} />
      </div>

      <div className="container mx-auto px-6 relative z-10">

        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          <span className="inline-flex items-center gap-3 text-[#B91C1C] text-xs uppercase tracking-[0.4em] font-bold">
            <span className="w-8 h-px bg-[#D97706]"></span>
            The Academy
            <span className="w-8 h-px bg-[#D97706]"></span>
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-7xl font-black text-[#111111] mt-4 leading-none">
            WHERE THE JOURNEY <span className="text-fire">BEGINS</span>
          </h2>

          {/* Ornamental divider: diamond + lines */}
          <div className="flex items-center justify-center gap-3 mt-6">
            <span className="w-16 md:w-24 h-px bg-gradient-to-r from-transparent to-[#B91C1C]"></span>
            <span className="w-2.5 h-2.5 bg-[#B91C1C] rotate-45"></span>
            <span className="w-2 h-2 rounded-full bg-[#D97706]"></span>
            <span className="w-2.5 h-2.5 bg-[#B91C1C] rotate-45"></span>
            <span className="w-16 md:w-24 h-px bg-gradient-to-l from-transparent to-[#B91C1C]"></span>
          </div>
        </div>

        {/* Intro block */}
        <div className="max-w-3xl mx-auto text-center mb-10 md:mb-14">
          <h3 className="text-2xl md:text-4xl font-bold text-[#111111] mb-3 leading-tight">
            Natyakshetra Arts Academy
          </h3>
          <p className="text-[#D97706] font-semibold italic text-lg md:text-xl">
            Building an enduring legacy of classical dance, rooted in devotion and mastery.
          </p>
        </div>

        {/* Two-column editorial — copy + heritage card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start max-w-6xl mx-auto">

          {/* Left: story with drop cap */}
          <div className="lg:col-span-7 space-y-5 text-gray-600 text-base md:text-lg leading-relaxed">
            <p className="drop-cap">
              Natyakshetra Arts Academy, Bengaluru, is where <strong className="text-[#111111]">Guru Dr. Vinitha Nair</strong> gives this classical tradition its living form. What began as a personal journey of devotion and practice has grown into a space where dance is taught with depth, precision and care.
            </p>
            <p>
              Rooted in <strong className="text-[#111111]">Parampara, discipline and artistic excellence</strong>, Guru Dr. Vinitha Nair establishes and carries forward this tradition at Natyakshetra — nurturing every student through rigorous training, heartfelt devotion and an unwavering commitment to the art.
            </p>
          </div>

          {/* Right: heritage pillars card */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#B91C1C]/15 shadow-[0_8px_40px_rgba(185,28,28,0.06)] p-6 md:p-8 relative">
              {/* top accent */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]"></div>

              <p className="text-xs uppercase tracking-[0.3em] font-bold text-[#B91C1C] mb-6 text-center">Our Foundation</p>

              <div className="space-y-5">
                {[
                  { title: 'Parampara', desc: 'A living tradition rooted in Guru–Shishya discipline' },
                  { title: 'Discipline', desc: 'Rooted practice, patience and devotion' },
                  { title: 'Excellence', desc: 'Artistic rigour on every stage' },
                ].map((item, i) => (
                  <div key={item.title} className="flex items-start gap-4 group">
                    <span className="shrink-0 w-10 h-10 flex items-center justify-center border border-[#D97706]/50 bg-[#D97706]/10 text-[#B91C1C] font-black text-sm rotate-45 mt-0.5">
                      <span className="-rotate-45">{i + 1}</span>
                    </span>
                    <div>
                      <p className="font-bold text-[#111111] uppercase tracking-wider text-sm group-hover:text-[#B91C1C] transition-colors">
                        {item.title}
                      </p>
                      <p className="text-gray-500 text-sm leading-relaxed mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Pull quote — legacy line */}
        <div className="max-w-3xl mx-auto mt-12 md:mt-16 relative">
          {/* quote marks */}
          <span className="absolute -top-6 left-2 md:left-6 text-6xl md:text-7xl font-serif text-[#B91C1C]/20 leading-none select-none" aria-hidden="true">“</span>
          <span className="absolute -bottom-10 right-2 md:right-6 text-6xl md:text-7xl font-serif text-[#B91C1C]/20 leading-none select-none" aria-hidden="true">”</span>

          <div className="border-y-2 border-[#B91C1C]/20 py-8 px-6 md:px-12 text-center bg-gradient-to-r from-transparent via-[#D97706]/[0.06] to-transparent">
            <p className="text-xl md:text-3xl font-bold text-[#111111] leading-snug">
              Rooted in tradition. Carried with devotion. <span className="text-[#B91C1C]">The legacy begins here.</span>
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};

export default About;
