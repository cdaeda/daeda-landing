import * as stylex from '@stylexjs/stylex';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';

/** The DG monogram (amber serif D and G, interlocked). Aspect ratio 274:160. */
export function LogoMark({size = 28}: {size?: number}) {
  return (
    <img
      src="/dg-mark.png"
      alt=""
      aria-hidden
      height={size}
      width={Math.round((size * 274) / 160)}
      {...stylex.props(styles.mark)}
    />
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
  mark: {flexShrink: 0, display: 'block'},
  word: {letterSpacing: '-0.02em', whiteSpace: 'nowrap'},
});
