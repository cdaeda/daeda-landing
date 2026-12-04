import { useEffect, useState } from 'react';

const links = [
  { label: 'Who we are', href: '#who' },
  { label: 'Clients', href: '#clients' },
  { label: 'Contact', href: '#contact' },
];

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'bg-[#0b0a09]/80 backdrop-blur-md border-b border-white/5' : ''
      }`}
    >
      <nav className="mx-auto flex h-[64px] sm:h-[72px] max-w-[1400px] items-center justify-between px-5 sm:px-10">
        <a href="#top" aria-label="Daeda Group home" className="shrink-0">
          <img src="/Daeda Group horizontal-transparent.png" alt="Daeda Group" className="h-[22px] sm:h-[26px] w-auto" />
        </a>
        <div className="flex items-center gap-6 sm:gap-8">
          {links.slice(0, 2).map((l) => (
            <a key={l.href} href={l.href} className="hidden md:inline text-[14px] text-ink-2 hover:text-ink transition-colors">
              {l.label}
            </a>
          ))}
          <a href="#contact" className="btn-ghost">Start a conversation</a>
        </div>
      </nav>
    </header>
  );
}
