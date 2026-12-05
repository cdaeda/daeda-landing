import {useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import Nav from './sections/Nav';
import Hero from './sections/Hero';
import Credibility from './sections/Credibility';
import Contact from './sections/Contact';
import {Logo} from './components/Logo';
import {useSectionPaging} from './components/useSectionPaging';

export default function App() {
  const [picked, setPicked] = useState<string | null>(null);
  useSectionPaging();

  const talk = (useCase: string) => {
    setPicked(useCase);
    document.getElementById('contact')?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <VStack xstyle={styles.root}>
      <Nav />
      <VStack as="main">
        <Hero onTalk={talk} />
        <Credibility />
        <Contact preselect={picked} />
      </VStack>
      <VStack as="footer" align="center" xstyle={styles.footer}>
        <HStack justify="between" align="center" gap={4} wrap="wrap" width="100%" maxWidth={1200}>
          <Logo size={22} />
          <Text type="supporting" color="secondary">© {new Date().getFullYear()} Daeda Group · Charlotte, NC</Text>
        </HStack>
      </VStack>
    </VStack>
  );
}

const styles = stylex.create({
  root: {
    position: 'relative',
    minHeight: '100vh',
    backgroundColor: 'var(--color-background-body)',
    color: 'var(--color-text-primary)',
    overflowX: 'clip',
  },
  footer: {
    paddingInline: 'var(--spacing-6)',
    paddingBlock: 'var(--spacing-10)',
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--color-border)',
  },
});
