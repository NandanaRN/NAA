import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import logo from '../assets/logo.png';

interface NavigationProps {
  onGalleryClick?: () => void;
}

const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Art Forms', href: '#art-forms' },
  { name: 'Our Team', href: '#gurus-faculty' },
  { name: 'Contact', href: '#contact' },
];

const Navigation: React.FC<NavigationProps> = ({ onGalleryClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const ids = navLinks.map((l) => l.href.replace('#', ''));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <>
      <nav
        className={`fixed w-full z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FDFBF7]/95 backdrop-blur-md shadow-[0_4px_24px_rgba(17,17,17,0.08)]'
            : 'bg-gradient-to-b from-[#FDFBF7]/80 via-[#FDFBF7]/40 to-transparent'
        }`}
      >
        {/* Traditional top accent: crimson → gold hairline */}
        <div className="h-[3px] w-full bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]" />

        <div className="container mx-auto px-5 md:px-6">
          <div className={`flex items-center justify-between transition-all duration-300 ${scrolled ? 'h-16' : 'h-20'}`}>
            {/* Logo */}
            <a href="#home" className="flex items-center shrink-0 group">
              <img
                src={logo}
                alt="Natyakshetra Arts Academy"
                className={`h-12 sm:h-14 md:h-16 w-auto object-contain transition-all duration-300 ${
                  scrolled ? '' : 'drop-shadow-[0_2px_8px_rgba(253,251,247,0.9)]'
                } group-hover:scale-[1.03]`}
              />
            </a>

            {/* Desktop */}
            <div className="hidden lg:flex items-center gap-7">
              {navLinks.map((link) => {
                const isActive = active === link.href.replace('#', '') && link.name !== 'Gallery';
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => handleLinkClick()}
                    className={`group/link relative text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors duration-200 pb-1 ${
                      isActive
                        ? 'text-[#B91C1C]'
                        : scrolled
                          ? 'text-[#111111]/65 hover:text-[#B91C1C]'
                          : 'text-[#111111]/75 hover:text-[#B91C1C] [text-shadow:0_1px_6px_rgba(253,251,247,0.9)]'
                    }`}
                  >
                    {link.name}
                    {/* Gold→crimson underline: solid if active, grows on hover */}
                    <span
                      className={`absolute left-0 -bottom-0.5 h-[2px] bg-gradient-to-r from-[#D97706] to-[#B91C1C] transition-all duration-300 ${
                        isActive ? 'w-full' : 'w-0 group-hover/link:w-full'
                      }`}
                    />
                  </a>
                );
              })}
              <a
                href="/login"
                onClick={handleLinkClick}
                className="inline-flex items-center bg-[#B91C1C] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#991B1B]"
              >
                Admin Login
              </a>
            </div>

            {/* Mobile toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? 'Close menu' : 'Open menu'}
              className={`lg:hidden w-11 h-11 flex items-center justify-center border transition-all duration-200 ${
                isOpen
                  ? 'bg-[#B91C1C] border-[#B91C1C] text-white'
                  : scrolled
                    ? 'bg-white/70 border-[#111111]/15 text-[#111111]'
                    : 'bg-[#FDFBF7]/70 border-[#111111]/15 text-[#111111] backdrop-blur-sm'
              }`}
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Bottom hairline when scrolled */}
        <div className={`h-px w-full transition-opacity duration-300 ${scrolled ? 'bg-[#D97706]/40 opacity-100' : 'opacity-0'}`} />
      </nav>

      {/* Mobile menu */}
      {isOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-[#FDFBF7]" onClick={() => setIsOpen(false)}></div>
          <div className="relative h-full flex flex-col px-8 pb-16 pt-28 overflow-y-auto">
            {/* Mini logo in menu */}
            <img
              src={logo}
              alt="Natyakshetra Arts Academy"
              className="h-14 w-auto object-contain self-start mb-6"
            />

            <div className="flex flex-col flex-1 justify-center">
              {navLinks.map((link, i) => {
                const isActive = active === link.href.replace('#', '') && link.name !== 'Gallery';
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    style={{ animationDelay: `${i * 40}ms` }}
                    className={`py-3.5 border-b border-[#111111]/8 font-serif text-xl font-semibold flex items-center justify-between group animate-fade-in ${
                      isActive ? 'text-[#B91C1C]' : 'text-[#111111]'
                    }`}
                  >
                    <span>{link.name}</span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-colors ${
                        isActive ? 'bg-[#D97706]' : 'bg-transparent group-hover:bg-[#D97706]'
                      }`}
                    />
                  </a>
                );
              })}
              <a
                href="/login"
                onClick={() => setIsOpen(false)}
                className="mt-6 inline-flex min-h-12 items-center justify-center bg-[#B91C1C] px-5 text-sm font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#991B1B]"
              >
                Admin Login
              </a>
            </div>

            {/* Traditional foot accent */}
            <div className="mt-6 h-[3px] w-full bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C] opacity-60" />
          </div>
        </div>
      )}
    </>
  );
};

export default Navigation;
