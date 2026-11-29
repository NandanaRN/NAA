import React from 'react';
import { Quote } from 'lucide-react';
import TempleMandala from './TempleMandala';

const AboutGuru: React.FC = () => {
  return (
    <section id="guru" className="bg-[#FDFBF7] pt-8 md:pt-12 pb-20 md:pb-32 relative overflow-hidden">

      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-[#B91C1C]/5 to-transparent pointer-events-none"></div>

      {/* Refined frame borders — classical motif */}
      <div className="absolute top-6 left-6 w-16 h-16 border-l-2 border-t-2 border-[#B91C1C]/30 pointer-events-none"></div>
      <div className="absolute bottom-6 right-6 w-16 h-16 border-r-2 border-b-2 border-[#B91C1C]/30 pointer-events-none"></div>

      <div className="container mx-auto px-6 relative z-10">

        {/* Editorial Section Header */}
        <div className="text-center mb-16">
          <span className="text-[#B91C1C] text-xs uppercase tracking-[0.4em] font-bold">The Woman Behind the Vision</span>
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-black text-[#111111] mt-4 leading-none">
            THE <span className="text-fire">GURU</span>
          </h2>
          <div className="w-24 h-1 editorial-rule mx-auto mt-6"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

          {/* LEFT: Dr. Vinitha Nair Portrait */}
          <div className="lg:col-span-5 relative flex justify-center items-center">

             {/* Temple mandala backdrop */}
             <div className="absolute w-[500px] h-[500px] opacity-[0.14] animate-spin-slow z-0" style={{ animationDuration: '70s' }}>
                <TempleMandala className="w-full h-full" color="#B91C1C" accent="#D97706" strokeWidth={0.55} />
             </div>

             {/* Image — temple-arch framed portrait with rotated gold backdrop */}
             <div className="relative z-10 group w-full max-w-[380px]">
               <div
                 className="absolute -inset-5 temple-arch bg-gradient-to-br from-[#D97706]/45 via-[#D97706]/20 to-[#B91C1C]/30 rotate-3 scale-[1.04] -z-10 pointer-events-none"
                 aria-hidden="true"
               ></div>
               <div className="temple-arch bg-gradient-to-b from-[#B91C1C] to-[#D97706] p-[3px] shadow-2xl">
                 <div className="temple-arch overflow-hidden bg-[#111111]">
                   <img
                     src="/guru.jpeg"
                     alt="Dr. Vinitha Nair — Founder & Director"
                     loading="lazy"
                     decoding="async"
                     className="w-full h-[480px] object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent opacity-90"></div>

                   <div className="absolute bottom-0 left-0 right-0 p-7 z-20">
                     <p className="text-[#D97706] uppercase tracking-[0.3em] text-[10px] font-bold mb-1">Founder & Director</p>
                     <h3 className="text-3xl font-bold text-white tracking-wide">Dr. Vinitha Nair</h3>
                     <p className="text-white/60 text-xs uppercase tracking-widest mt-1">Bengaluru</p>
                   </div>
                 </div>
               </div>

               <div className="absolute -top-4 -right-4 bg-[#B91C1C] text-white p-4 shadow-xl z-20 hidden md:block">
                 <Quote size={24} />
               </div>
             </div>
          </div>

          {/* RIGHT: Editorial column */}
          <div className="lg:col-span-7 lg:pl-8">

            <div className="mb-6">
              <h3 className="text-3xl md:text-4xl font-bold text-[#111111] mb-1 leading-tight">
                Dr. Vinitha Nair
              </h3>
              <p className="text-xs uppercase tracking-[0.3em] font-bold text-[#D97706]">Founder & Director</p>
            </div>

            <div className="space-y-5 text-gray-600 text-lg leading-relaxed">
              <p>
                With a deep-rooted passion for the classical arts, <strong className="text-[#111111]">Dr. Vinitha Nair</strong> founded Natyakshetra with a vision to create a space where learning, dedication and artistic expression could come together.
              </p>
              <p>
                Her journey reflects a steadfast commitment to nurturing artists and creating meaningful opportunities to learn, perform and grow. Through her leadership, Natyakshetra continues to evolve while remaining true to the values upon which it was founded.
              </p>
            </div>

            <div className="mt-10 border-l-2 border-[#B91C1C] pl-5 py-1 max-w-md">
              <p className="text-xs uppercase tracking-[0.3em] font-bold text-[#D97706] mb-1">Vision</p>
              <p className="text-gray-600 text-sm leading-relaxed">To keep the classical arts living, breathing and accessible to every seeker.</p>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutGuru;
