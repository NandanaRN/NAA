import React, { useEffect, useState } from 'react';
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
import { ContentProvider } from './lib/content';

// Component for Rising Fire Particles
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
    <a href="#main" className="skip-link">
      Skip to content
    </a>

    {/* Cosmic Background Elements */}
    <div className="fixed inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 z-0"></div>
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
        <Contact />
      </main>

      <Footer />
    </div>
  </div>
);

const App: React.FC = () => {
  const [isAdminRoute, setIsAdminRoute] = useState(() =>
    window.location.hash.startsWith('#/admin')
  );

  useEffect(() => {
    const onHashChange = () =>
      setIsAdminRoute(window.location.hash.startsWith('#/admin'));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <ContentProvider>{isAdminRoute ? <AdminPage /> : <Site />}</ContentProvider>
  );
};

export default App;
