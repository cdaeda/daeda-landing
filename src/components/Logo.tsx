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
    <HStack gap={4} align="center">
      <LogoMark size={size} />
      <Text weight="semibold" xstyle={styles.word}>Daeda Group</Text>
    </HStack>
  );
}

const styles = stylex.create({
  mark: {flexShrink: 0, display: 'block'},
  // Classical tracked capitals to sit with the serif DG monogram.
  word: {
    fontFamily: "'Cinzel', 'Times New Roman', serif",
    fontSize: {default: 12, '@media (min-width: 640px)': 17},
    textTransform: 'uppercase',
    letterSpacing: {default: '0.12em', '@media (min-width: 640px)': '0.18em'},
    lineHeight: 1,
    whiteSpace: 'nowrap',
  },
});
