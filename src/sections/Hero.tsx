import { useCallback, useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import UseCaseWheel from '../components/UseCaseWheel';
import { useCases, site } from '../content';

interface Props {
  onTalk: (useCase: string) => void;
}

export default function Hero({ onTalk }: Props) {
  const [index, setIndex] = useState(0);
  const onChange = useCallback((i: number) => setIndex(i), []);
  const item = useCases[index];

  return (
    <section
      id="top"
      className="relative flex flex-col h-[100svh] min-h-[600px] pt-[68px] sm:pt-[76px] pb-3 sm:pb-6 overflow-hidden"
    >
      <div className="hero-glow" aria-hidden />

      <div className="relative z-10 text-center px-5 mt-[1.5vh] sm:mt-[5vh]">
        <p className="eyebrow mb-3 sm:mb-6">{site.tagline}</p>
        <h1 className="headline" aria-live="polite">
          <span className="block sm:inline">10x your</span>{' '}
          <span className="headline-word-slot">
            <span key={item.word} className="headline-word">{item.word}</span>
          </span>
        </h1>
      </div>

      <div className="relative z-10 flex-1 flex items-center justify-center min-h-0 my-1 sm:my-6 px-2 sm:px-6">
        <UseCaseWheel items={useCases} onChange={onChange} onPick={(i) => onTalk(useCases[i].label)} />
      </div>

      <div className="relative z-10 px-6 text-center">
        <p key={item.label} className="pitch mx-auto max-w-[560px] text-[15px] sm:text-[18px] leading-snug sm:leading-relaxed text-ink-2 min-h-[2.6em] sm:min-h-[3.2em]">
          {item.pitch}
        </p>
        <button
          type="button"
          onClick={() => onTalk(item.label)}
          className="btn-primary mt-4 sm:mt-5"
        >
          <span className="only-horizontal">Talk to us about {item.label.toLowerCase()}</span>
          <span className="only-vertical">Let’s talk about this</span>
          <ArrowRight size={18} />
        </button>
        <p className="mt-3 sm:mt-4 text-[11px] sm:text-[12px] tracking-[0.14em] uppercase text-ink-3">
          <span className="only-horizontal">Drag, swipe or use ← → to explore</span>
          <span className="only-vertical">Swipe to explore</span>
          {' · '}{useCases.length} ways AI helps
        </p>
      </div>

      <a href="#who" className="scroll-cue relative z-10 mx-auto mt-1 sm:mt-3" aria-label="Scroll to learn more">
        <ChevronDown size={22} />
      </a>
    </section>
  );
}
