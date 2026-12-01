import React, { Suspense } from 'react';
import { Toaster } from './components/ui/sonner';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import About from './components/About';
import AboutGuru from './components/AboutGuru';
import DanceForms from './components/DanceForms';
import Achievements from './components/Achievements';
import Mentors from './components/Mentors';
import Reviews from './components/Reviews';
import Contact from './components/Contact';
import Footer from './components/Footer';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import AdminOperations from './pages/AdminOperations';
import PublicRegistration from './pages/PublicRegistration';
import NewsUpdates from './components/NewsUpdates';
import { ContentProvider } from './lib/content';
import { usePathname } from './lib/router';

const ParticleField = () => (
  <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
    {[...Array(20)].map((_, i) => (
      <div
        key={i}
        className="fire-particle"
        style={{
          left: `${Math.random() * 100}%`,
          bottom: `-${Math.random() * 10}%`,
          animationDelay: `${Math.random() * 5}s`,
          animationDuration: `${5 + Math.random() * 5}s`,
        }}
      />
    ))}
  </div>
);

const Site: React.FC = () => (
  <div className="relative bg-[#FDFBF7] text-[#111111] overflow-hidden">
    <a href="#main" className="skip-link">Skip to content</a>
    <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 z-0" />
    <ParticleField />
    <div className="relative z-10">
      <Navigation />
      <main id="main">
        <Hero />
        <About />
        <AboutGuru />
        <DanceForms />
        <Achievements />
        <Mentors />
        <Reviews />
        <NewsUpdates />
        <section className="bg-[#111111] px-4 py-12 text-center text-white">
          <h2 className="font-serif text-3xl font-bold">Register for an event</h2>
          <p className="mt-2 text-sm text-white/70">Event registrations are subject to availability.</p>
          <a href="/register" className="mt-5 inline-flex bg-[#B91C1C] px-6 py-3 text-xs font-bold uppercase tracking-[0.16em] hover:bg-[#D97706]">
            Registration details
          </a>
        </section>
        <Contact />
      </main>
      <Footer />
    </div>
  </div>
);

const RouteView = () => {
  const path = usePathname();
  if (path === '/login') return <LoginPage />;
  if (path === '/admin') return <AdminPage />;
  if (path === '/admin/operations') return <AdminOperations />;
  if (path === '/register') return <PublicRegistration />;
  return <Site />;
};

const App: React.FC = () => (
  <>
    <ContentProvider>
      <Suspense fallback={<div className="min-h-screen bg-[#FDFBF7]" />}>
        <RouteView />
      </Suspense>
    </ContentProvider>
    <Toaster />
  </>
);

export default App;
