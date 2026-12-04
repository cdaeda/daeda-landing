import * as stylex from '@stylexjs/stylex';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';

/** The DG monogram: a G nested inside a D, one line weight. */
export function LogoMark({size = 28}: {size?: number}) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden {...stylex.props(styles.mark)}>
      <g fill="none" stroke="currentColor" strokeWidth={4.75} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 10 H30 A22 22 0 0 1 30 54 H12 Z" />
        <path d="M38.78 24.22 A11 11 0 1 0 42 32 H32" />
      </g>
    </svg>
  );
}

export function Logo({size = 32}: {size?: number}) {
  return (
    <HStack gap={2} align="center">
      <LogoMark size={size} />
      <Text weight="semibold" size="lg" xstyle={styles.word}>Daeda Group</Text>
    </HStack>
  );
}

const styles = stylex.create({
  mark: {color: 'var(--color-accent)', flexShrink: 0},
  word: {letterSpacing: '-0.02em', whiteSpace: 'nowrap'},
});
