import { positioning, currentClients, priorExperience } from '../content';

export default function Credibility() {
  const logos = priorExperience.logos;
  return (
    <>
      <section id="who" className="relative px-6 sm:px-10 py-24 sm:py-36">
        <div className="mx-auto max-w-[1200px] grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-20 items-end">
          <div className="reveal">
            <p className="eyebrow mb-6">{positioning.eyebrow}</p>
            <h2 className="section-title">
              {positioning.headline}{' '}
              <em className="accent-serif">{positioning.headlineAccent}</em>
            </h2>
          </div>
          <p className="reveal text-[17px] sm:text-[19px] leading-relaxed text-ink-2">{positioning.body}</p>
        </div>

        <div className="mx-auto max-w-[1200px] mt-16 sm:mt-24 grid sm:grid-cols-3 border-t border-white/10">
          {positioning.pillars.map((p, i) => (
            <div
              key={p.title}
              className={`reveal py-8 sm:py-10 sm:px-8 ${i > 0 ? 'border-t sm:border-t-0 sm:border-l border-white/10' : 'sm:pl-0'}`}
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <span className="text-gold font-mono text-[13px]">0{i + 1}</span>
              <h3 className="mt-3 text-[26px] font-medium text-ink">{p.title}</h3>
              <p className="mt-2 text-ink-2 leading-relaxed">{p.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="clients" className="relative px-6 sm:px-10 pb-24 sm:pb-36">
        <div className="mx-auto max-w-[1200px]">
          <div className="reveal flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow mb-4">Working with today</p>
              <h2 className="section-title-sm">
                Startups, healthcare AI, sports tech <em className="accent-serif">and a high school arts program.</em>
              </h2>
            </div>
          </div>

          <ul className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {currentClients.map((c, i) => (
              <li
                key={c.name}
                className="reveal client-card"
                style={{ transitionDelay: `${(i % 4) * 70}ms` }}
              >
                <span className="text-[17px] sm:text-[22px] font-medium text-ink leading-tight">{c.name}</span>
                {c.note && <span className="mt-2 text-[13px] text-ink-3">{c.note}</span>}
              </li>
            ))}
            <li className="reveal client-card client-card-cta">
              <a href="#contact" className="flex h-full flex-col justify-between">
                <span className="text-[17px] sm:text-[22px] font-medium leading-tight">Your business?</span>
                <span className="mt-2 text-[13px]">Let’s talk →</span>
              </a>
            </li>
          </ul>

          <div className="reveal mt-24 sm:mt-32">
            <p className="eyebrow mb-4">Experience behind the work</p>
            <p className="max-w-[760px] text-[17px] sm:text-[19px] leading-relaxed text-ink-2">{priorExperience.intro}</p>
          </div>
        </div>

        <div className="reveal logo-marquee mt-10" aria-label="Organizations our founder worked with in prior roles">
          <div className="logo-track">
            {[...logos, ...logos].map((l, i) => (
              <img
                key={`${l.name}-${i}`}
                src={l.src}
                alt={i < logos.length ? l.name : ''}
                aria-hidden={i >= logos.length}
                loading="lazy"
                className="logo-img"
              />
            ))}
          </div>
        </div>

        <p className="mx-auto max-w-[1200px] mt-8 text-[12px] leading-relaxed text-ink-3">
          {priorExperience.disclaimer}
        </p>
      </section>
    </>
  );
}
