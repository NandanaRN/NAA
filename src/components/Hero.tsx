import React, { useState, useEffect } from 'react';
import { ChevronDown, Image } from 'lucide-react';
import TempleMandala from './TempleMandala';

const slides = [
  { image: "/hero/img1.jpg" },
  { image: "/hero/img2.jpeg" },
];

const Hero: React.FC = () => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="home" className="relative min-h-[100svh] w-full flex items-center justify-center overflow-hidden py-24">
      {/* Background Images - Fixed Scale */}
      {slides.map((s, i) => (
        <div key={i} className={`absolute inset-0 transition-opacity duration-1000 ${i === current ? 'opacity-100' : 'opacity-0'}`}>
          <img
            src={s.image}
            className="w-full h-full object-cover"
            alt=""
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
          />
          {/* Balanced overlay — photos visible, text readable */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#FDFBF7] via-[#FDFBF7]/78 to-[#FDFBF7]/55"></div>
        </div>
      ))}

      {/*
        TEMPLE MANDALA RINGS
      */}

      {/* Layer 1: Outer temple mandala — slow clockwise */}
      <div className="absolute w-[120vw] h-[120vw] md:w-[900px] md:h-[900px] opacity-[0.18] animate-spin-slow">
        <TempleMandala className="w-full h-full" color="#B91C1C" accent="#D97706" strokeWidth={0.55} />
      </div>

      {/* Layer 2: Middle mandala — reverse, gold-forward */}
      <div
        className="absolute w-[88vw] h-[88vw] md:w-[640px] md:h-[640px] opacity-[0.22] animate-spin-slow"
        style={{ animationDirection: 'reverse', animationDuration: '55s' }}
      >
        <TempleMandala className="w-full h-full" color="#D97706" accent="#B91C1C" strokeWidth={0.5} />
      </div>

      {/* Layer 3: Inner core mandala — pulse */}
      <div className="absolute w-[50vw] h-[50vw] md:w-[300px] md:h-[300px] opacity-[0.16] animate-pulse">
        <TempleMandala className="w-full h-full" color="#B91C1C" accent="#D97706" strokeWidth={0.7} />
        <div className="absolute inset-[28%] rounded-full border border-[#B91C1C]/40 shadow-[0_0_50px_10px_rgba(185,28,28,0.15)]"></div>
      </div>

      {/* Content */}
      <div className="relative z-10 text-center px-2 max-w-5xl mx-auto">
        <div className="overflow-hidden mb-2">
          <p
            className="text-[#92400E] text-xs md:text-sm uppercase tracking-[0.5em] font-bold animate-epic drop-shadow-[0_1px_6px_rgba(253,251,247,1)]"
            style={{ animationDelay: '0.2s', opacity: 0 }}
          >
            Welcome to
          </p>
        </div>

        <div className="overflow-hidden">
          <h1
            className="text-[clamp(2rem,10.5vw,6rem)] font-black leading-none mb-3 animate-epic text-[#111111] drop-shadow-[0_2px_10px_rgba(253,251,247,1)]"
            style={{ animationDelay: '0.4s', opacity: 0 }}
          >
            NATYAKSHETRA
          </h1>
        </div>

        <div className="overflow-hidden">
          <p
            className="text-lg sm:text-xl md:text-3xl font-bold uppercase tracking-[0.2em] md:tracking-[0.35em] text-[#B91C1C] mb-4 animate-epic drop-shadow-[0_1px_8px_rgba(253,251,247,1)]"
            style={{ animationDelay: '0.5s', opacity: 0 }}
          >
            Arts Academy
          </p>
        </div>

        <div className="w-24 h-[2px] bg-gradient-to-r from-transparent via-[#B91C1C] to-transparent mx-auto mb-5 animate-epic" style={{ animationDelay: '0.6s', opacity: 0 }}></div>

        <div className="overflow-hidden">
          <h2
            className="text-lg md:text-2xl font-medium text-[#1C1C1C] tracking-wide animate-epic px-4 drop-shadow-[0_1px_8px_rgba(253,251,247,1)]"
            style={{ animationDelay: '0.65s', opacity: 0 }}
          >
            Where Passion Meets Divinity
          </h2>
        </div>

        {/* Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center animate-epic" style={{ animationDelay: '0.85s', opacity: 0 }}>
          <a href="#contact" className="relative inline-block px-8 md:px-12 py-4 md:py-5 bg-[#B91C1C] text-white text-xs uppercase tracking-widest font-bold group overflow-hidden shadow-lg">
            <span className="relative z-10">Join the Academy</span>
            <div className="absolute inset-0 bg-gradient-to-r from-[#111111] to-[#B91C1C] transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
          </a>

          <a href="#about" className="relative inline-flex items-center gap-2 px-8 md:px-12 py-4 md:py-5 border-2 border-[#111111] bg-[#FDFBF7]/70 backdrop-blur-sm text-[#111111] text-xs uppercase tracking-widest font-bold group hover:bg-[#111111] hover:text-white transition-colors duration-300">
            <Image size={16} className="opacity-50 group-hover:opacity-100 transition-opacity"/>
            Explore Academy
          </a>
        </div>
      </div>

      {/* Scroll Icon */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 animate-bounce text-[#B91C1C] z-20">
        <ChevronDown size={32} />
      </div>

      {/* Curved boundary — small refined traditional ornaments */}
      <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0] z-10">
        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="none"
          className="relative block w-full h-[70px] md:h-[110px]"
          aria-hidden="true"
        >
          <defs>
            {/* Jewel diamond: crimson + gold outline + gold core */}
            <g id="bead">
              <rect
                x="-4.5"
                y="-4.5"
                width="9"
                height="9"
                fill="#B91C1C"
                stroke="#D97706"
                strokeWidth="1"
                transform="rotate(45)"
              />
              <circle r="1.4" fill="#D97706" />
            </g>
            {/* Tiny gold bead */}
            <g id="dot">
              <circle r="2.2" fill="#D97706" />
              <circle r="1" fill="#B91C1C" />
            </g>
          </defs>

          {/* Cream fill → About */}
          <path
            d="M0 140 V78 C260 128 520 140 780 104 C1040 68 1260 18 1440 48 V140 Z"
            fill="#FDFBF7"
          />
          {/* Main crimson curve */}
          <path
            d="M0 78 C260 128 520 140 780 104 C1040 68 1260 18 1440 48"
            fill="none"
            stroke="#B91C1C"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {/* Fine gold line (solid, cleaner) */}
          <path
            d="M0 69 C260 119 520 131 780 95 C1040 59 1260 9 1440 39"
            fill="none"
            stroke="#D97706"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />

          {/* Jewel diamonds along the curve */}
          <g>
            <use href="#bead" x="60" y="90" />
            <use href="#bead" x="168" y="105" />
            <use href="#bead" x="276" y="117" />
            <use href="#bead" x="384" y="123" />
            <use href="#bead" x="492" y="125" />
            <use href="#bead" x="600" y="122" />
            <use href="#bead" x="708" y="111" />
            <use href="#bead" x="816" y="95" />
            <use href="#bead" x="924" y="79" />
            <use href="#bead" x="1032" y="63" />
            <use href="#bead" x="1140" y="49" />
            <use href="#bead" x="1248" y="37" />
            <use href="#bead" x="1356" y="38" />
          </g>
          {/* Small gold beads between jewels */}
          <g>
            <use href="#dot" x="114" y="98" />
            <use href="#dot" x="222" y="112" />
            <use href="#dot" x="330" y="120" />
            <use href="#dot" x="438" y="125" />
            <use href="#dot" x="546" y="124" />
            <use href="#dot" x="654" y="117" />
            <use href="#dot" x="762" y="104" />
            <use href="#dot" x="870" y="87" />
            <use href="#dot" x="978" y="71" />
            <use href="#dot" x="1086" y="56" />
            <use href="#dot" x="1194" y="43" />
            <use href="#dot" x="1302" y="37" />
            <use href="#dot" x="1404" y="40" />
          </g>
        </svg>
      </div>

    </section>
  );
};

export default Hero;
