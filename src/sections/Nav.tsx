import {useEffect, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {TopNav} from '@astryxdesign/core/TopNav';
import {HStack} from '@astryxdesign/core/HStack';
import {Link} from '@astryxdesign/core/Link';
import {Button} from '@astryxdesign/core/Button';
import {Logo} from '../components/Logo';

const DESKTOP = '@media (min-width: 768px)';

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
      heading={
        <Link href="#top" label="Daeda Group home" color="inherit">
          <Logo />
        </Link>
      }
      endContent={
        <HStack gap={6} align="center">
          <Link href="#who" color="secondary" xstyle={styles.desktopOnly}>Who we are</Link>
          <Link href="#clients" color="secondary" xstyle={styles.desktopOnly}>Clients</Link>
          <Button href="#contact" label="Start a conversation" variant="secondary" size="sm" />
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
    // Sit 20px lower at the top of the page; tuck back up once scrolling.
    paddingTop: 20,
    paddingInline: {default: 'var(--spacing-4)', [DESKTOP]: 'var(--spacing-8)'},
    transitionProperty: 'background-color, backdrop-filter, padding-top',
    transitionDuration: 'var(--duration-medium)',
  },
  scrolled: {
    backgroundColor: 'color-mix(in srgb, var(--color-background-body) 82%, transparent)',
    backdropFilter: 'blur(12px)',
    paddingTop: 0,
  },
  desktopOnly: {display: {default: 'none', [DESKTOP]: 'inline'}},
});
