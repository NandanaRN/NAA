import React from 'react';
import { Users } from 'lucide-react';
import { useContent } from '../lib/content';
import type { TeamMemberContent } from '../lib/defaultContent';

type Member = TeamMemberContent;

const TeamCard: React.FC<{ member: Member }> = ({ member }) => (
  <article className="group relative w-[230px] sm:w-[260px] md:w-[280px] shrink-0 mr-4 md:mr-5 bg-white border border-[#B91C1C]/12 shadow-[0_8px_30px_rgba(185,28,28,0.06)] overflow-hidden hover:border-[#D97706]/60 hover:shadow-[0_14px_40px_rgba(217,119,6,0.12)] transition-all duration-300">
    <div className="relative h-64 sm:h-72 bg-gradient-to-br from-[#111111] via-[#1a1a1a] to-[#2a1515] overflow-hidden">
      {member.img ? (
        <img
          src={member.img}
          alt={member.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          draggable={false}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/95 via-[#111111]/30 to-transparent"></div>
      <span className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]"></span>

      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
        <h3 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug">
          {member.name}
        </h3>
        <p className="mt-1 text-[10px] uppercase tracking-[0.18em] font-bold text-[#FBBF24]">
          {member.role}
        </p>
        {member.bio && (
          <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-white/75">
            {member.bio}
          </p>
        )}
      </div>
    </div>
  </article>
);

const Mentors: React.FC = () => {
  const { content } = useContent();
  const team = content.team;
  const loop = [...team, ...team];

  return (
    <section
      id="gurus-faculty"
      className="py-16 md:py-24 bg-[#FDFBF7] relative overflow-hidden scroll-mt-24"
    >
      {/* Top hairline */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]"></div>

      {/* Subtle side watermarks only — no corner frames */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 -left-6 -translate-y-1/2 text-[10vw] font-black text-[#B91C1C]/[0.03] rotate-[-90deg] origin-center select-none whitespace-nowrap">
          TEAM
        </div>
        <div className="absolute top-1/2 -right-6 -translate-y-1/2 text-[10vw] font-black text-[#D97706]/[0.04] rotate-90 origin-center select-none whitespace-nowrap">
          NATYAKSHETRA
        </div>
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="text-center mb-10 md:mb-12 px-4 sm:px-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-8 md:w-12 h-px bg-[#D97706]"></span>
            <span className="text-[#B91C1C] text-[10px] md:text-xs uppercase tracking-[0.35em] md:tracking-[0.4em] font-bold flex items-center gap-2">
              <Users size={14} />
              Meet Our People
            </span>
            <span className="w-8 md:w-12 h-px bg-[#D97706]"></span>
          </div>

          <h2 className="text-[2.2rem] sm:text-5xl md:text-6xl lg:text-7xl font-black text-[#111111] leading-[0.95]">
            OUR <span className="text-fire">TEAM</span>
          </h2>

          <div className="flex items-center justify-center gap-2.5 mt-4 mb-4">
            <span className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#B91C1C]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#B91C1C]"></span>
          </div>

          <p className="text-gray-500 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed px-2">
            The faces behind Natyakshetra — guiding every class, every rehearsal
            and every performance with passion and dedication.
          </p>
        </div>

        {/* Moving marquee */}
        <div className="team-marquee overflow-hidden relative [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]">
          <div className="flex w-max py-2">
            {loop.map((member, i) => (
              <TeamCard key={`${member.name}-${i}`} member={member} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Mentors;
