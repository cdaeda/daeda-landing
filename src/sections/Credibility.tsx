import {useEffect, useRef, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Divider} from '@astryxdesign/core/Divider';
import {positioning, currentClients, priorExperience} from '../content';
import {Reveal} from '../components/Reveal';

const SM = '@media (min-width: 640px)';
const LG = '@media (min-width: 1024px)';

export default function Credibility() {
  const logos = priorExperience.logos;
  // The loop slides the track by half its width, so it must not start until every
  // logo has its final size; otherwise each late image shifts the loop mid-scroll.
  const trackRef = useRef<HTMLDivElement>(null);
  const [logosReady, setLogosReady] = useState(false);
  useEffect(() => {
    const imgs = [...(trackRef.current?.querySelectorAll('img') ?? [])];
    let live = true;
    Promise.all(imgs.map((img) => img.decode().catch(() => {}))).then(() => live && setLogosReady(true));
    return () => { live = false; };
  }, []);
  return (
    <>
      <VStack as="section" id="who" align="center" justify="center" xstyle={[styles.section, styles.fillView]}>
        <VStack gap={10} width="100%" maxWidth={1200}>
          <Reveal>
            <VStack gap={5} xstyle={styles.titleBlock}>
              <Text type="eyebrow" color="accent">{positioning.eyebrow}</Text>
              <Heading level={2} xstyle={styles.title}>
                {positioning.headline}{' '}
                <Text type="accent">{positioning.headlineAccent}</Text>
              </Heading>
            </VStack>
          </Reveal>

          <VStack gap={0}>
            <Divider />
            <Grid columns={{minWidth: 240, max: 3}} gap={0}>
              {positioning.pillars.map((p, i) => (
                <Reveal key={p.title} delay={i * 90}>
                  <VStack gap={2} xstyle={[styles.pillar, i > 0 && styles.pillarRule]}>
                    <Text type="code" color="accent">0{i + 1}</Text>
                    <Heading level={3} xstyle={styles.pillarTitle}>{p.title}</Heading>
                    <Text as="p" color="secondary">{p.text}</Text>
                  </VStack>
                </Reveal>
              ))}
            </Grid>
          </VStack>
        </VStack>
      </VStack>

      <VStack as="section" id="clients" align="center" xstyle={[styles.section, styles.sectionTight]}>
        <VStack gap={8} width="100%" maxWidth={1200}>
          <Reveal>
            <VStack gap={4}>
              <Text type="eyebrow" color="accent">Working with today</Text>
              <Heading level={2} xstyle={styles.titleSm}>
                Building alongside <Text type="accent">teams like yours.</Text>
              </Heading>
            </VStack>
          </Reveal>

          <Grid columns={{minWidth: 160, max: 4}} gap={3}>
            {currentClients.map((c, i) => (
              <Reveal key={c.name} delay={(i % 4) * 70}>
                <ClickableCard
                  href={c.url}
                  target="_blank"
                  label={`${c.name} (opens in a new tab)`}
                  xstyle={styles.clientCard}
                >
                  <VStack justify="between" gap={3} height="100%">
                    <HStack gap={3} align="center">
                      <img src={c.logo} alt="" width={40} height={40} {...stylex.props(styles.clientLogo)} />
                      <Text weight="medium" xstyle={styles.clientName}>{c.name}</Text>
                    </HStack>
                    {c.note && <Text type="supporting" color="secondary">{c.note}</Text>}
                  </VStack>
                </ClickableCard>
              </Reveal>
            ))}
            <Reveal delay={210}>
              <ClickableCard href="#contact" label="Start a conversation" xstyle={[styles.clientCard, styles.ctaCard]}>
                <VStack justify="between" gap={3} height="100%">
                  <Text weight="medium" color="accent" xstyle={styles.clientName}>Your business?</Text>
                  <Text type="supporting" color="accent">Let’s talk →</Text>
                </VStack>
              </ClickableCard>
            </Reveal>
          </Grid>

          <Reveal>
            <VStack gap={4} xstyle={styles.experience}>
              <Text type="eyebrow" color="accent">Experience behind the work</Text>
              <Text as="p" type="large" color="secondary" xstyle={styles.lede}>{priorExperience.intro}</Text>
            </VStack>
          </Reveal>
        </VStack>

        <HStack width="100%" xstyle={styles.marquee} aria-label="Organizations our founder worked with in prior roles">
          <HStack ref={trackRef} align="center" xstyle={[styles.track, !logosReady && styles.trackWaiting]}>
            {[...logos, ...logos].map((l, i) => (
              <img
                key={`${l.name}-${i}`}
                src={l.src}
                alt={i < logos.length ? l.name : ''}
                aria-hidden={i >= logos.length}
                decoding="async"
                {...stylex.props(styles.logo, 'scale' in l && l.scale ? styles.logoScale(l.scale) : null)}
              />
            ))}
          </HStack>
        </HStack>
      </VStack>
    </>
  );
}

const marquee = stylex.keyframes({to: {transform: 'translateX(-50%)'}});
/** A quick playful wiggle that settles back to rest. */
const jiggle = stylex.keyframes({
  '0%, 100%': {transform: 'rotate(0deg)'},
  '15%': {transform: 'rotate(-2deg) scale(1.02)'},
  '30%': {transform: 'rotate(1.75deg) scale(1.02)'},
  '45%': {transform: 'rotate(-1.25deg) scale(1.015)'},
  '60%': {transform: 'rotate(0.75deg) scale(1.01)'},
  '75%': {transform: 'rotate(-0.25deg)'},
});
const REDUCED_MOTION = '@media (prefers-reduced-motion: reduce)';

const styles = stylex.create({
  clientLogo: {
    width: 40,
    height: 40,
    flexShrink: 0,
    borderRadius: 4,
    objectFit: 'contain',
  },
  section: {
    paddingInline: {default: 'var(--spacing-6)', [SM]: 'var(--spacing-10)'},
    paddingBlock: {default: 80, [SM]: 112},
  },
  // A "Who we are" jump shows only this section, at any window size: it fills the
  // view below the fixed nav (84px = scroll-padding-top in index.css), so the next
  // section always starts past the bottom edge.
  fillView: {minHeight: 'calc(100svh - 84px)'},
  sectionTight: {paddingTop: {default: 'var(--spacing-6)', [SM]: 'var(--spacing-8)'}, paddingBottom: {default: 80, [SM]: 96}},
  titleBlock: {maxWidth: 1080},
  title: {
    textWrap: 'balance',
    fontSize: 'clamp(38px, 5.6vw, 80px)',
    lineHeight: 1,
    letterSpacing: '-0.035em',
  },
  titleSm: {
    maxWidth: 820,
    fontSize: 'clamp(28px, 3.6vw, 48px)',
    lineHeight: 1.05,
    letterSpacing: '-0.03em',
  },
  lede: {maxWidth: 760, lineHeight: 1.6},
  pillar: {
    paddingBlock: 'var(--spacing-8)',
    paddingInline: {default: 0, [SM]: 'var(--spacing-8)'},
  },
  pillarRule: {
    borderTopWidth: {default: 1, [LG]: 0},
    borderInlineStartWidth: {default: 0, [LG]: 1},
    borderStyle: 'solid',
    borderColor: 'var(--color-border)',
  },
  pillarTitle: {fontSize: 26},
  clientCard: {
    minHeight: {default: 104, [SM]: 128},
    height: '100%',
    backgroundColor: 'color-mix(in srgb, var(--color-text-primary) 2.5%, transparent)',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--color-border)',
    animationName: {default: null, ':hover': jiggle, [REDUCED_MOTION]: 'none'},
    animationDuration: '520ms',
    animationTimingFunction: 'ease-in-out',
  },
  ctaCard: {
    backgroundColor: 'color-mix(in srgb, var(--color-accent) 7%, transparent)',
    borderColor: 'color-mix(in srgb, var(--color-accent) 35%, transparent)',
  },
  clientName: {fontSize: {default: 17, [SM]: 22}, lineHeight: 1.2},
  experience: {marginTop: {default: 'var(--spacing-8)', [SM]: 'var(--spacing-10)'}},
  marquee: {
    overflow: 'hidden',
    marginTop: 'var(--spacing-6)',
    maskImage: 'linear-gradient(90deg, transparent, black 10%, black 90%, transparent)',
  },
  track: {
    gap: 'clamp(48px, 7vw, 96px)',
    paddingRight: 'clamp(48px, 7vw, 96px)',
    width: 'max-content',
    flexShrink: 0,
    animationName: marquee,
    animationDuration: '55s',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    animationPlayState: {default: 'running', ':hover': 'paused'},
    willChange: 'transform',
  },
  trackWaiting: {animationPlayState: 'paused'},
  logo: {
    height: 'clamp(28px, 3.4vw, 42px)',
    width: 'auto',
    maxWidth: 170,
    objectFit: 'contain',
    filter: 'brightness(0) invert(1)',
    opacity: 0.55,
  },
  logoScale: (s: number) => ({height: `calc(clamp(28px, 3.4vw, 42px) * ${s})`, maxWidth: 170 * s}),
});
