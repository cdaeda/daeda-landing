import { useEffect, useState } from 'react';
import { ArrowRight, Check, Mail, MapPin } from 'lucide-react';
import { contact, site } from '../content';

interface Props {
  /** A use case picked on the hero wheel; added to the interests. */
  preselect: string | null;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

export default function Contact({ preselect }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [size, setSize] = useState('');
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

  const toggle = (v: string) =>
    setInterests((cur) => (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]));

  const summary = () =>
    [
      `Name: ${name}`,
      `Email: ${email}`,
      company && `Company: ${company}`,
      size && `Team size: ${size}`,
      interests.length > 0 && `Interested in: ${interests.join(', ')}`,
      '',
      message,
    ].filter((l) => l !== false && l !== '').join('\n');

  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(`Daeda Group inquiry from ${name || 'website'}`)}&body=${encodeURIComponent(summary())}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, company, size, interests, message, website }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="relative px-6 sm:px-10 py-24 sm:py-36 border-t border-white/10">
      <div className="contact-glow" aria-hidden />
      <div className="relative mx-auto max-w-[1200px] grid lg:grid-cols-[1fr_1.15fr] gap-14 lg:gap-24">
        <div className="reveal">
          <p className="eyebrow mb-6">Contact</p>
          <h2 className="section-title">{contact.headline}</h2>
          <p className="mt-6 max-w-[440px] text-[17px] sm:text-[19px] leading-relaxed text-ink-2">{contact.body}</p>
          <div className="mt-10 space-y-3 text-ink-2">
            <a href={`mailto:${site.email}`} className="flex items-center gap-3 hover:text-gold transition-colors">
              <Mail size={18} strokeWidth={1.6} /> {site.email}
            </a>
            <p className="flex items-center gap-3"><MapPin size={18} strokeWidth={1.6} /> {site.location}</p>
          </div>
          {/* Parking lot: an AI concierge chat goes here later. */}
        </div>

        <div className="reveal">
          {status === 'sent' ? (
            <div className="form-card flex flex-col items-start gap-4">
              <span className="grid place-items-center w-12 h-12 rounded-full bg-gold text-[#14110d]"><Check size={22} /></span>
              <h3 className="text-[28px] font-medium">Thanks, {name.split(' ')[0] || 'friend'}.</h3>
              <p className="text-ink-2 leading-relaxed">We’ve got your note and will be in touch shortly.</p>
            </div>
          ) : (
            <form onSubmit={submit} className="form-card space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Your name" required value={name} onChange={setName} autoComplete="name" />
                <Field label="Email" type="email" required value={email} onChange={setEmail} autoComplete="email" />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Company (optional)" value={company} onChange={setCompany} autoComplete="organization" />
                <label className="block">
                  <span className="field-label">Team size</span>
                  <select value={size} onChange={(e) => setSize(e.target.value)} className="field-input">
                    <option value="">Select…</option>
                    {contact.sizes.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
              </div>

              <fieldset>
                <legend className="field-label">How can we help?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {chips.map((c) => {
                    const on = interests.includes(c);
                    return (
                      <button
                        type="button"
                        key={c}
                        onClick={() => toggle(c)}
                        aria-pressed={on}
                        className={`chip ${on ? 'chip-on' : ''}`}
                      >
                        {on && <Check size={14} />} {c}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <label className="block">
                <span className="field-label">Tell us a little about your business and goals</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  className="field-input resize-y min-h-[120px]"
                  placeholder="Where does your time go? What would you do with 10x more capacity?"
                />
              </label>

              <input
                type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden
                value={website} onChange={(e) => setWebsite(e.target.value)}
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button type="submit" disabled={status === 'sending'} className="btn-primary justify-center">
                  {status === 'sending' ? 'Sending…' : 'Send'} <ArrowRight size={18} />
                </button>
                {status === 'error' && (
                  <p className="text-[14px] text-ink-2">
                    That didn’t go through.{' '}
                    <a href={mailto} className="text-gold underline underline-offset-4">Send it by email instead</a>.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field(props: {
  label: string; value: string; onChange: (v: string) => void;
  type?: string; required?: boolean; autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="field-label">{props.label}</span>
      <input
        type={props.type ?? 'text'}
        required={props.required}
        autoComplete={props.autoComplete}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="field-input"
      />
    </label>
  );
}
