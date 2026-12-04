import { useEffect, useState } from 'react';
import Nav from './sections/Nav';
import Hero from './sections/Hero';
import Credibility from './sections/Credibility';
import Contact from './sections/Contact';

export default function App() {
  const [picked, setPicked] = useState<string | null>(null);

  // Fade sections in as they enter the viewport.
  useEffect(() => {
    const els = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }),
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const talk = (useCase: string) => {
    setPicked(useCase);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-base text-ink overflow-x-clip">
      <Nav />
      <main>
        <Hero onTalk={talk} />
        <Credibility />
        <Contact preselect={picked} />
      </main>
      <footer className="px-6 sm:px-10 py-10 border-t border-white/10">
        <div className="mx-auto max-w-[1200px] flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between text-[13px] text-ink-3">
          <img src="/Daeda Group horizontal-transparent.png" alt="Daeda Group" className="h-[18px] w-auto self-start opacity-80" />
          <p>© {new Date().getFullYear()} Daeda Group · Charlotte, NC</p>
        </div>
      </footer>
    </div>
  );
}
