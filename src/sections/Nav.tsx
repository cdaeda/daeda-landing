import {useEffect, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {TopNav} from '@astryxdesign/core/TopNav';
import {HStack} from '@astryxdesign/core/HStack';
import {Link} from '@astryxdesign/core/Link';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {Logo} from '../components/Logo';

const DESKTOP = '@media (min-width: 768px)';
const NARROW = '@media (max-width: 399px)';

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, {passive: true});
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <TopNav
      label="Main"
      xstyle={[styles.nav, scrolled && styles.scrolled]}
      heading={<Logo />}
      endContent={
        <HStack gap={6} align="center">
          <Link href="#who" color="secondary" xstyle={styles.desktopOnly}>Who we are</Link>
          <Link href="#clients" color="secondary" xstyle={styles.desktopOnly}>Clients</Link>
          <Button href="#contact" label="Start a conversation" variant="secondary" size="sm">
            <Text type="inherit" xstyle={styles.ctaLong}>Start a conversation</Text>
            <Text type="inherit" xstyle={styles.ctaShort}>Let’s talk</Text>
          </Button>
        </HStack>
      }
    />
  );
}

const styles = stylex.create({
  nav: {
    position: 'fixed',
    insetInline: 0,
    top: 0,
    zIndex: 50,
    backgroundColor: 'transparent',
    borderBottomWidth: 0,
    // Sits 20px below the top of the window, always.
    paddingTop: 20,
    paddingInline: {default: 'var(--spacing-4)', [DESKTOP]: 'var(--spacing-8)'},
    transitionProperty: 'background-color, backdrop-filter',
    transitionDuration: 'var(--duration-medium)',
  },
  scrolled: {
    backgroundColor: 'color-mix(in srgb, var(--color-background-body) 82%, transparent)',
    backdropFilter: 'blur(12px)',
  },
  desktopOnly: {display: {default: 'none', [DESKTOP]: 'inline'}},
  ctaLong: {display: {default: 'inline', [NARROW]: 'none'}},
  ctaShort: {display: {default: 'none', [NARROW]: 'inline'}},
});
