import React from 'react';
import { Instagram, Phone, Mail, MapPin, MessageCircle, Lock } from 'lucide-react';

const INSTAGRAM = 'https://www.instagram.com/natyakshetra_arts_academy/?hl=en';
const WHATSAPP = 'https://wa.me/918073885917';
const PHONE = '+91 80738 85917';
const PHONE_TEL = 'tel:+918073885917';
const EMAIL = 'natyakshetraartsacademy.naa@gmail.com';

const quickLinks = [
  { name: 'About', href: '#about' },
  { name: 'Art Forms', href: '#art-forms' },
  { name: 'Our Team', href: '#gurus-faculty' },
  { name: 'Productions', href: '#productions' },
  { name: 'Performances', href: '#performances' },
  { name: 'Contact', href: '#contact' },
];

const Footer: React.FC = () => {
  return (
    <footer id="footer" className="relative bg-[#111111] overflow-hidden">
      {/* Top hairline */}
      <div className="h-1 w-full bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]"></div>

      <div className="container mx-auto px-4 sm:px-6 pt-10 md:pt-12 pb-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-6 mb-8">
          {/* Blurb */}
          <div className="md:col-span-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 md:w-8 h-px bg-[#D97706]"></span>
              <span className="text-[#D97706] text-[10px] uppercase tracking-[0.3em] font-bold">
                Natyakshetra
              </span>
              <span className="w-6 md:w-8 h-px bg-[#D97706]"></span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed max-w-xs">
              A classical dance academy preserving parampara through Bharatanatyam,
              Mohiniyattam, Kathak and Kalari.
            </p>
            <div className="flex items-center justify-center md:justify-start gap-2.5 mt-4 w-max">
              <span className="w-8 h-px bg-gradient-to-r from-transparent to-[#B91C1C]"></span>
              <span className="w-1.5 h-1.5 bg-[#B91C1C] rotate-45"></span>
              <span className="w-1 h-1 rounded-full bg-[#D97706]"></span>
              <span className="w-1.5 h-1.5 bg-[#B91C1C] rotate-45"></span>
              <span className="w-8 h-px bg-gradient-to-l from-transparent to-[#B91C1C]"></span>
            </div>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[#D97706]"></span>
              <span className="text-[#D97706] text-[10px] uppercase tracking-[0.3em] font-bold">
                Explore
              </span>
            </div>
            <ul className="space-y-1.5">
              {quickLinks.map((l) => (
                <li key={l.name}>
                  <a
                    href={l.href}
                    className="text-gray-400 text-sm hover:text-white transition-colors"
                  >
                    {l.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact strip */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[#D97706]"></span>
              <span className="text-[#D97706] text-[10px] uppercase tracking-[0.3em] font-bold">
                Reach Us
              </span>
            </div>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex gap-3">
                <MapPin size={14} className="text-[#B91C1C] shrink-0 mt-0.5" />
                <span>
                  4th Floor, Chinnareddy Bizpark, Iggalur,
                  Chandapura – Anekal Road, Byagadadenahalli,
                  Bengaluru, Karnataka 560099
                </span>
              </li>
              <li className="flex gap-3">
                <Phone size={14} className="text-[#B91C1C] shrink-0 mt-0.5" />
                <a href={PHONE_TEL} className="hover:text-white transition-colors">
                  {PHONE}
                </a>
              </li>
              <li className="flex gap-3">
                <Mail size={14} className="text-[#B91C1C] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${EMAIL}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {EMAIL}
                </a>
              </li>
              <li className="flex gap-3">
                <Instagram size={14} className="text-[#B91C1C] shrink-0 mt-0.5" />
                <a
                  href={INSTAGRAM}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  @natyakshetra_arts_academy
                </a>
              </li>
            </ul>

            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 border border-white/20 text-white text-[11px] uppercase tracking-[0.18em] font-bold hover:bg-white hover:text-[#111111] transition-colors duration-300"
            >
              <MessageCircle size={14} /> WhatsApp
            </a>
          </div>
        </div>

        {/* Legal bar */}
        <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-6 text-[11px] text-gray-600 uppercase tracking-[0.15em]">
          <p>© 2026 Natyakshetra Arts Academy</p>
          <a
            href="#/admin"
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-white transition-colors"
          >
            <Lock size={11} /> Admin
          </a>
        </div>
        <p className="mt-3 text-center text-[10px] leading-relaxed tracking-wide text-gray-500">
          <span className="font-bold uppercase tracking-[0.16em] text-[#D97706]">
            Developed by:
          </span>{' '}
          Nandana R Nair <span className="text-gray-600">(Design and Frontend)</span>
          <span className="mx-2 text-[#B91C1C]">·</span>
          Karasi Sonica <span className="text-gray-600">(Backend and admin)</span>
        </p>
      </div>
    </footer>
  );
};

export default Footer;

