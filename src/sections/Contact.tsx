import {useEffect, useState} from 'react';
import * as stylex from '@stylexjs/stylex';
import {ArrowRight, Check, Mail, MapPin} from 'lucide-react';
import {VStack} from '@astryxdesign/core/VStack';
import {HStack} from '@astryxdesign/core/HStack';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';
import {Card} from '@astryxdesign/core/Card';
import {Icon} from '@astryxdesign/core/Icon';
import {Button} from '@astryxdesign/core/Button';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {Selector} from '@astryxdesign/core/Selector';
import {ToggleButton} from '@astryxdesign/core/ToggleButton';
import {FieldLabel} from '@astryxdesign/core/Field';
import {VisuallyHidden} from '@astryxdesign/core/VisuallyHidden';
import {contact, site} from '../content';
import {Reveal} from '../components/Reveal';

interface Props {
  /** A use case picked on the hero wheel; added to the interests. */
  preselect: string | null;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

const SM = '@media (min-width: 640px)';

export default function Contact({preselect}: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [size, setSize] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [status, setStatus] = useState<Status>('idle');

  const chips = preselect && !contact.interests.includes(preselect)
    ? [preselect, ...contact.interests]
    : contact.interests;

  useEffect(() => {
    if (preselect) setInterests((cur) => (cur.includes(preselect) ? cur : [preselect, ...cur]));
  }, [preselect]);

  const toggle = (v: string, on: boolean) =>
    setInterests((cur) => (on ? [...cur.filter((x) => x !== v), v] : cur.filter((x) => x !== v)));

  const summary = [
    `Name: ${name}`,
    `Email: ${email}`,
    company && `Company: ${company}`,
    size && `Team size: ${size}`,
    interests.length > 0 && `Interested in: ${interests.join(', ')}`,
    '',
    message,
  ].filter((l) => l !== false && l !== null && l !== '').join('\n');
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Daeda Group inquiry from ${name || 'website'}`)}&body=${encodeURIComponent(summary)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, company, size: size ?? '', interests, message, website}),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <VStack as="section" id="contact" align="center" xstyle={styles.section}>
      <Grid columns={{minWidth: 340, max: 2}} gap={10} width="100%" maxWidth={1200}>
        <Reveal>
          <VStack gap={6}>
            <Text type="eyebrow" color="accent">Contact</Text>
            <Heading level={2} xstyle={styles.title}>{contact.headline}</Heading>
            <Text as="p" type="large" color="secondary" xstyle={styles.lede}>{contact.body}</Text>
            <VStack gap={3} xstyle={styles.details}>
              <HStack gap={3} align="center">
                <Icon icon={Mail} color="secondary" />
                <Link href={`mailto:${site.email}`} color="secondary">{site.email}</Link>
              </HStack>
              <HStack gap={3} align="center">
                <Icon icon={MapPin} color="secondary" />
                <Text color="secondary">{site.location}</Text>
              </HStack>
            </VStack>
            {/* Parking lot: an AI concierge chat goes here later. */}
          </VStack>
        </Reveal>

        <Reveal>
          <Card padding={8} xstyle={styles.formCard}>
            {status === 'sent' ? (
              <VStack gap={4} align="start">
                <HStack align="center" justify="center" xstyle={styles.done}>
                  <Icon icon={Check} />
                </HStack>
                <Heading level={3}>Thanks, {name.split(' ')[0] || 'friend'}.</Heading>
                <Text color="secondary">We’ve got your note and will be in touch shortly.</Text>
              </VStack>
            ) : (
              <VStack as="form" gap={6} onSubmit={submit}>
                <Grid columns={{minWidth: 220, max: 2}} gap={4}>
                  <TextInput label="Your name" value={name} onChange={setName} isRequired autoComplete="name" size="lg" />
                  <TextInput label="Email" type="email" value={email} onChange={setEmail} isRequired autoComplete="email" size="lg" />
                  <TextInput label="Company (optional)" value={company} onChange={setCompany} autoComplete="organization" size="lg" />
                  <Selector label="Team size" options={[...contact.sizes]} value={size ?? undefined} onChange={setSize} size="lg" />
                </Grid>

                <VStack gap={2} role="group" aria-labelledby="help-label">
                  <FieldLabel label="How can we help?" inputID="help" labelID="help-label" isGroupLabel />
                  <HStack gap={2} wrap="wrap">
                    {chips.map((c) => (
                      <ToggleButton
                        key={c}
                        label={c}
                        size="sm"
                        isPressed={interests.includes(c)}
                        onPressedChange={(on) => toggle(c, on)}
                        icon={interests.includes(c) ? <Icon icon={Check} size="sm" /> : undefined}
                      />
                    ))}
                  </HStack>
                </VStack>

                <TextArea
                  label="Tell us a little about your business and goals"
                  value={message}
                  onChange={setMessage}
                  rows={4}
                  isRequired
                  placeholder="Where does your time go? What would you do with 10x more capacity?"
                />

                <VisuallyHidden>
                  <TextInput label="Website" value={website} onChange={setWebsite} tabIndex={-1} autoComplete="off" />
                </VisuallyHidden>

                <HStack gap={4} align="center" wrap="wrap">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    label="Send"
                    isLoading={status === 'sending'}
                    endContent={<Icon icon={ArrowRight} />}
                  />
                  {status === 'error' && (
                    <Text color="secondary">
                      That didn’t go through. <Link href={mailto}>Send it by email instead</Link>.
                    </Text>
                  )}
                </HStack>
              </VStack>
            )}
          </Card>
        </Reveal>
      </Grid>
    </VStack>
  );
}

const styles = stylex.create({
  section: {
    position: 'relative',
    paddingInline: {default: 'var(--spacing-6)', [SM]: 'var(--spacing-10)'},
    paddingBlock: {default: 96, [SM]: 144},
    borderTopWidth: 1,
    borderTopStyle: 'solid',
    borderTopColor: 'var(--color-border)',
    backgroundImage:
      'radial-gradient(50% 50% at 80% 40%, color-mix(in srgb, var(--color-accent) 8%, transparent), transparent 70%)',
  },
  title: {fontSize: 'clamp(38px, 5.6vw, 80px)', lineHeight: 1, letterSpacing: '-0.035em'},
  lede: {maxWidth: 440, lineHeight: 1.6},
  details: {marginTop: 'var(--spacing-4)'},
  formCard: {
    backgroundColor: 'color-mix(in srgb, var(--color-text-primary) 3%, transparent)',
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'var(--color-border)',
    backdropFilter: 'blur(10px)',
  },
  done: {
    width: 48,
    height: 48,
    borderRadius: 'var(--radius-full)',
    backgroundColor: 'var(--color-accent)',
    color: 'var(--color-on-accent)',
  },
});
