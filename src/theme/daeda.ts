/**
 * Daeda Group theme: dark, warm neutrals, refined gold accent.
 * Edit here, then run `npm run astryx -- theme build src/theme/daeda.ts`.
 */
import {defineTheme} from '@astryxdesign/core/theme';

export const daedaTheme = defineTheme({
  name: 'daeda',

  color: {accent: '#D9A55A', neutralStyle: 'warm', contrast: 'high'},

  typography: {
    scale: {base: 16, ratio: 1.25},
    body: {family: 'Inter Tight', fallbacks: 'system-ui, -apple-system, sans-serif'},
    heading: {
      family: 'Inter Tight',
      fallbacks: 'system-ui, -apple-system, sans-serif',
      weight: 'medium',
      weights: {1: 'medium', 2: 'medium', 3: 'medium'},
    },
    code: {family: 'JetBrains Mono', fallbacks: 'ui-monospace, monospace'},
  },

  radius: {base: 5, multiplier: 1.5},

  motion: {tempo: 1, character: 'expressive'},

  tokens: {
    // Gold accent with dark ink on top of it; the page is dark in both modes.
    '--color-accent': ['#B07A2C', '#E0AC62'],
    '--color-on-accent': ['#FFFFFF', '#1A1309'],
    '--color-background-body': ['#F6F2EC', '#0B0A09'],
    '--color-background-surface': ['#FFFFFF', '#131110'],
    '--color-background-card': ['#FFFFFF', '#161412'],
    '--color-text-primary': ['#17130E', '#F3EFE8'],
    '--color-text-secondary': ['#5C554C', '#B9B2A7'],
    '--color-text-accent': ['#9A6A22', '#E6B571'],
    '--focus-outline-color': 'var(--color-accent)',
  },

  components: {
    button: {
      base: {
        borderRadius: 'var(--radius-full)',
        fontWeight: 'var(--font-weight-medium)',
      },
      'variant:primary': {
        '@dark': {
          backgroundImage: 'linear-gradient(180deg, #ECBD77, #D79A4B)',
          boxShadow: '0 10px 30px -10px rgb(224 169 92 / 0.7), inset 0 1px 0 rgb(255 255 255 / 0.35)',
        },
      },
    },
    'toggle-button': {
      base: {
        borderRadius: 'var(--radius-full)',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--color-border-emphasized)',
      },
      isPressed: {
        borderColor: 'var(--color-accent)',
        backgroundColor: 'var(--color-accent-muted)',
        color: 'var(--color-text-primary)',
      },
    },
    card: {
      base: {
        borderRadius: 'var(--radius-container)',
        padding: 'var(--spacing-6)',
      },
    },
    // Display serif for accent words: <Text type="accent">.
    text: {
      'type:accent': {
        fontFamily: '"Instrument Serif", Georgia, serif',
        fontStyle: 'italic',
        fontWeight: 'var(--font-weight-normal)',
        fontSize: 'inherit',
        lineHeight: 'inherit',
        letterSpacing: '-0.01em',
        color: 'var(--color-accent)',
      },
      'type:eyebrow': {
        fontFamily: 'var(--font-family-code)',
        fontSize: '0.75rem',
        lineHeight: '1.5',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: 'var(--color-accent)',
      },
    },
  },
});
