import {useCallback, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {ArrowRight, ChevronDown} from 'lucide-react';
import {VStack} from '@astryxdesign/core/VStack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import UseCaseWheel from '../components/UseCaseWheel';
import {useCases, site} from '../content';

interface Props {
  onTalk: (useCase: string) => void;
}

const SM = '@media (min-width: 640px)';
const VERTICAL = '@media (orientation: portrait) and (max-width: 900px)';
/** Short landscape screens (e.g. 13" laptops, 1366x768): tighten vertical rhythm. */
const SHORT = '@media (min-width: 640px) and (max-height: 860px)';

export default function Hero({onTalk}: Props) {
  const [index, setIndex] = useState(0);
  const onChange = useCallback((i: number) => setIndex(i), []);
  const item = useCases[index];

  return (
    <VStack as="section" id="top" align="center" xstyle={styles.hero}>
      <VStack align="center" gap={3} xstyle={styles.top}>
        <Text type="eyebrow" color="accent" justify="center">{site.tagline}</Text>
        <Heading level={1} justify="center" xstyle={styles.headline}>
          <Text type="inherit" xstyle={styles.lead}>10x your</Text>{' '}
          <Text key={item.word} type="accent" xstyle={styles.word}>{item.word}</Text>
        </Heading>
      </VStack>

      <VStack align="center" justify="center" width="100%" xstyle={styles.wheel}>
        <UseCaseWheel items={useCases} onChange={onChange} onPick={(i) => onTalk(useCases[i].label)} />
      </VStack>

      <VStack align="center" gap={4} paddingInline={6}>
        <Text key={item.label} as="p" color="secondary" justify="center" textWrap="balance" xstyle={styles.pitch}>
          {item.pitch}
        </Text>
        <Button
          variant="primary"
          size="lg"
          label={`Talk to us about ${item.label.toLowerCase()}`}
          endContent={<Icon icon={ArrowRight} />}
          onClick={() => onTalk(item.label)}
        >
          <Text type="inherit" xstyle={styles.ctaLong}>Talk to us about {item.label.toLowerCase()}</Text>
          <Text type="inherit" xstyle={styles.ctaShort}>Let’s talk about this</Text>
        </Button>
      </VStack>

      <IconButton
        href="#who"
        label="Scroll to learn more"
        variant="ghost"
        icon={<Icon icon={ChevronDown} color="secondary" />}
        xstyle={styles.cue}
      />
    </VStack>
  );
}

const wordIn = stylex.keyframes({
  from: {opacity: 0, transform: 'translateY(0.35em) rotateX(-50deg)', filter: 'blur(10px)'},
  to: {opacity: 1, transform: 'none', filter: 'blur(0)'},
});
const fadeUp = stylex.keyframes({
  from: {opacity: 0, transform: 'translateY(6px)'},
  to: {opacity: 1, transform: 'none'},
});
const bob = stylex.keyframes({
  '0%, 100%': {transform: 'translateY(0)'},
  '50%': {transform: 'translateY(5px)'},
});

const styles = stylex.create({
  hero: {
    position: 'relative',
    // Fill the screen, but grow past it rather than letting the wheel overlap the text.
    minHeight: '100svh',
    paddingTop: {default: 88, [SM]: 96},
    paddingBottom: {default: 'var(--spacing-3)', [SM]: 'var(--spacing-6)'},
    overflow: 'hidden',
    backgroundImage:
      'radial-gradient(60% 45% at 50% 58%, color-mix(in srgb, var(--color-accent) 16%, transparent), transparent 70%)',
  },
  top: {
    paddingInline: 'var(--spacing-5)',
    marginTop: {default: '1.5vh', [SM]: '5vh', [SHORT]: '1vh'},
  },
  headline: {
    fontSize: {default: 'clamp(44px, 8.2vw, 128px)', [SHORT]: 'clamp(44px, min(8.2vw, 11vh), 128px)'},
    lineHeight: 0.95,
    letterSpacing: '-0.035em',
    fontWeight: 'var(--font-weight-medium)',
  },
  lead: {display: {default: 'block', [SM]: 'inline'}},
  word: {
    display: 'inline-block',
    fontSize: '1em',
    paddingRight: '0.06em',
    paddingBottom: '0.08em',
    backgroundImage: 'linear-gradient(100deg, #F4D29B 0%, var(--color-accent) 45%, #B97A2E 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    color: 'transparent',
    animationName: wordIn,
    animationDuration: '620ms',
    animationTimingFunction: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    animationFillMode: 'both',
  },
  wheel: {
    flexGrow: 1,
    flexShrink: 0,
    minHeight: {default: 230, [SM]: 250},
    marginBlock: {default: 'var(--spacing-1)', [SM]: 'var(--spacing-6)', [SHORT]: 'var(--spacing-2)'},
    paddingInline: {default: 'var(--spacing-2)', [SM]: 'var(--spacing-6)'},
  },
  pitch: {
    maxWidth: 560,
    fontSize: {default: 16, [SM]: 19},
    lineHeight: 1.45,
    minHeight: '2.6em',
    animationName: fadeUp,
    animationDuration: '500ms',
    animationFillMode: 'both',
  },
  ctaLong: {display: {default: 'inline', [VERTICAL]: 'none'}},
  ctaShort: {display: {default: 'none', [VERTICAL]: 'inline'}},
  cue: {
    marginTop: {default: 'var(--spacing-3)', [SM]: 'var(--spacing-6)', [SHORT]: 'var(--spacing-2)'},
    animationName: bob,
    animationDuration: '2.4s',
    animationIterationCount: 'infinite',
    animationTimingFunction: 'ease-in-out',
  },
});
