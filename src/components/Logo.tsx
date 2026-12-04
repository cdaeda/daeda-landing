import * as stylex from '@stylexjs/stylex';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';

/** The DG ligature: a D's stem and bowl opening into a G's crossbar. One stroke. */
export function LogoMark({size = 28}: {size?: number}) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden {...stylex.props(styles.mark)}>
      <path
        d="M45.32 19.14 A20 20 0 0 0 30 12 H14 V52 H30 A20 20 0 0 0 50 32 H32"
        fill="none"
        stroke="currentColor"
        strokeWidth={5.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({size = 28}: {size?: number}) {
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
