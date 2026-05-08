import { useEffect, useRef, useState } from 'react';

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        backgroundColor: scrolled ? 'rgba(10,10,12,0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
      }}
    >
      <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="text-label text-white tracking-[0.1em] font-bold"
        >
          HILLWAY
        </button>
        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={() => scrollTo('sectors')}
            className="text-label text-[#a1a1a1] hover:text-white transition-none"
          >
            Sectors
          </button>
          <button
            onClick={() => scrollTo('solution')}
            className="text-label text-[#a1a1a1] hover:text-white transition-none"
          >
            Process
          </button>
          <button
            onClick={() => scrollTo('thesis')}
            className="text-label text-[#a1a1a1] hover:text-white transition-none"
          >
            Thesis
          </button>
        </div>
      </div>
    </nav>
  );
}
