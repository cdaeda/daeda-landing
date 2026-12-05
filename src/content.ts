/**
 * All site copy lives here.
 *
 * useCases drives the hero wheel: `label` is the item name, `word` completes
 * the headline "10x your ___", and `pitch` is the one-liner shown under the
 * wheel when the item is selected. Order is the order on the wheel; it loops.
 */
import type { LucideIcon } from 'lucide-react';
import {
  Bot, Compass, Magnet, Users, Workflow, Map, Megaphone, Headset, Handshake,
  PenTool, Target, Share2, CalendarCheck, Receipt, BarChart3, BookOpen,
  UserPlus, GraduationCap, FileText, Search, MessageSquareHeart, Inbox,
  ScanText, PhoneCall, ShoppingCart, MessagesSquare, Network, ShieldCheck,
  Database, Layers, Rocket, Presentation, HandCoins, HeartHandshake, Gauge,
  BrainCircuit, Zap, Star, Package, ClipboardCheck,
} from 'lucide-react';

export interface UseCase {
  label: string;
  word: string;
  pitch: string;
  icon: LucideIcon;
}

export const site = {
  name: 'Daeda Group',
  email: 'chris.larsen@daeda.net',
  location: 'Charlotte, NC · Working everywhere',
  tagline: 'Your micro-fractional Chief AI Officer',
};

export const useCases: UseCase[] = [
  { label: 'Agent Engineering', word: 'workforce', icon: Bot,
    pitch: 'Custom AI agents that research, follow up and get work done. A team that never clocks out.' },
  { label: 'Lead Generation', word: 'pipeline', icon: Magnet,
    pitch: 'Find, qualify and warm up prospects automatically, so your time goes to closing.' },
  { label: 'Automated Workflows', word: 'hours', icon: Workflow,
    pitch: 'Hand off the copy-paste, the data entry and the follow-ups. Get your evenings back.' },
  { label: 'AI & Digital Strategy', word: 'clarity', icon: Compass,
    pitch: 'A clear, prioritized AI roadmap tied to revenue and time saved. No hype.' },
  { label: 'Community Engagement', word: 'community', icon: Users,
    pitch: 'Keep members, fans and customers engaged with timely, personal outreach at scale.' },
  { label: 'AI Communications', word: 'voice', icon: Megaphone,
    pitch: 'On-brand emails, posts and newsletters drafted in minutes, in your voice.' },
  { label: 'Business Planning', word: 'foresight', icon: Map,
    pitch: 'Forecasts, scenarios and plans built with AI, so decisions come faster and land better.' },
  { label: 'AI Receptionist', word: 'availability', icon: PhoneCall,
    pitch: 'Every call answered, appointments booked and messages taken, even at 2 a.m.' },
  { label: 'Customer Support', word: 'service', icon: Headset,
    pitch: 'Around-the-clock support that resolves the routine and hands off the rest with full context.' },
  { label: 'Sales Follow-up', word: 'close rate', icon: Handshake,
    pitch: 'No warm lead goes cold. Every proposal, reminder and next step is handled.' },
  { label: 'Content Engine', word: 'content', icon: PenTool,
    pitch: 'Blogs, video scripts and social posts on a steady cadence, without the blank page.' },
  { label: 'Marketing Automation', word: 'reach', icon: Target,
    pitch: 'Campaigns that segment, personalize and improve themselves as they run.' },
  { label: 'Social Media', word: 'presence', icon: Share2,
    pitch: 'A consistent, engaging social presence without living on your phone.' },
  { label: 'Scheduling & Booking', word: 'calendar', icon: CalendarCheck,
    pitch: 'AI that books, reschedules and reminds, so no-shows drop and slots fill.' },
  { label: 'Invoicing & Bookkeeping', word: 'cash flow', icon: Receipt,
    pitch: 'Invoices out, receipts categorized, late payers nudged. Automatically.' },
  { label: 'Inbox Triage', word: 'focus', icon: Inbox,
    pitch: 'Your inbox sorted, prioritized and pre-drafted, so you only touch what matters.' },
  { label: 'Website Chat Assistants', word: 'website', icon: MessagesSquare,
    pitch: 'A site that talks back: assistants that answer questions and qualify visitors.' },
  { label: 'Reviews & Reputation', word: 'reputation', icon: Star,
    pitch: 'Request, monitor and respond to reviews automatically and watch your rating climb.' },
  { label: 'Grant Writing', word: 'funding', icon: HandCoins,
    pitch: 'Find and draft grants faster, for nonprofits, schools and community organizations.' },
  { label: 'Volunteer & Event Coordination', word: 'impact', icon: HeartHandshake,
    pitch: 'Sign-ups, reminders and updates that run themselves, so people show up.' },
  { label: 'Fundraising & Pitch Decks', word: 'pitch', icon: Presentation,
    pitch: 'Investor narratives, decks and data rooms sharpened with AI.' },
  { label: 'Rapid Prototyping', word: 'speed to market', icon: Rocket,
    pitch: 'Go from idea to a working AI prototype in weeks, not quarters.' },
  { label: 'Personal AI Copilots', word: 'day', icon: Zap,
    pitch: 'AI set up around how you work: notes, research, writing and to-dos.' },
  { label: 'Knowledge Assistants', word: 'know-how', icon: BookOpen,
    pitch: 'An assistant that knows your docs and SOPs and answers your team instantly.' },
  { label: 'Data & Analytics', word: 'insight', icon: BarChart3,
    pitch: 'Scattered spreadsheets turned into dashboards and answers you can act on.' },
  { label: 'Customer Insights', word: 'retention', icon: MessageSquareHeart,
    pitch: 'Hear what customers really say across reviews, surveys and calls, then act on it.' },
  { label: 'Market Research', word: 'edge', icon: Search,
    pitch: 'Competitor, customer and market intel gathered and summarized on demand.' },
  { label: 'Proposals & RFPs', word: 'win rate', icon: FileText,
    pitch: 'Proposals and RFP responses drafted in hours, built from your best past work.' },
  { label: 'Hiring & Onboarding', word: 'team', icon: UserPlus,
    pitch: 'Screen candidates, schedule interviews and onboard new hires with less friction.' },
  { label: 'AI Training & Enablement', word: 'talent', icon: GraduationCap,
    pitch: 'Hands-on workshops that make your people confident with AI on their real work.' },
  { label: 'Document Processing', word: 'throughput', icon: ScanText,
    pitch: 'Data pulled, checked and routed from contracts, forms and PDFs automatically.' },
  { label: 'E-commerce Personalization', word: 'sales', icon: ShoppingCart,
    pitch: 'Product recommendations, descriptions and offers tuned to each shopper.' },
  { label: 'Inventory & Demand', word: 'margins', icon: Package,
    pitch: 'Forecast demand, reorder smarter and spot supply issues before they hit.' },
  { label: 'Operations Dashboards', word: 'visibility', icon: Gauge,
    pitch: 'A live view of the numbers that run your business, with alerts when something drifts.' },
  { label: 'Process Mapping', word: 'operations', icon: Network,
    pitch: 'We map how work really flows and show where AI pays off first.' },
  { label: 'Tool & Vendor Selection', word: 'stack', icon: Layers,
    pitch: 'Cut through thousands of AI tools. We pick, set up and connect what fits.' },
  { label: 'Data Foundations', word: 'data', icon: Database,
    pitch: 'Clean, connected data pipelines that make every AI initiative possible.' },
  { label: 'AI Governance & Risk', word: 'confidence', icon: ShieldCheck,
    pitch: 'Policies, guardrails and vendor reviews so you adopt AI safely and compliantly.' },
  { label: 'Compliance Monitoring', word: 'peace of mind', icon: ClipboardCheck,
    pitch: 'Documents and processes continuously checked against the rules that matter to you.' },
  { label: 'Executive AI Advisory', word: 'decisions', icon: BrainCircuit,
    pitch: 'Senior AI leadership in your corner, board-ready, without the C-suite salary.' },
];

export const positioning = {
  eyebrow: 'Who we are',
  headline: 'Your micro-fractional Chief AI Officer.',
  headlineAccent: 'Without the CAIO price tag.',
  pillars: [
    { title: 'Strategy', text: 'Find where AI pays off for your business, and what to skip.' },
    { title: 'Build', text: 'Agents, automations and tools that ship and get used, not slide decks.' },
    { title: 'Guidance', text: 'An advisor on call: training, governance and the next right move.' },
  ],
};

/** Current Daeda Group clients. `note` is optional. */
export const currentClients: { name: string; note?: string; url: string; logo: string }[] = [
  { name: 'Celara.ai', note: 'Governed AI agent harness', url: 'https://www.celara.ai/', logo: '/logos/clients/celara.svg' },
  { name: 'AJ Gallagher', note: 'Insurance', url: 'https://www.ajg.com/', logo: '/logos/clients/ajg.png' },
  { name: 'Cardio Intelligence AI Foundation', note: 'Healthcare AI', url: 'https://cardiointelligence.org/', logo: '/logos/clients/cardiointelligence.png' },
  { name: 'Health Assert', note: 'Healthcare', url: 'https://healthassert.com/', logo: '/logos/clients/healthassert.png' },
  { name: 'CourtTime.ai', note: 'Sports tech', url: 'https://courttime.ai/', logo: '/logos/clients/courttime.png' },
  { name: 'Sessions.tennis', note: 'Sports community', url: 'https://sessions.tennis/', logo: '/logos/clients/sessions.png' },
  { name: 'Cuthbertson High School Arts', note: 'Arts organization support', url: 'https://chschaos.org/', logo: '/logos/clients/chs.png' },
];

/**
 * Organizations the founder worked with in earlier roles at other firms.
 * These are NOT Daeda Group clients; the section copy says so.
 */
export const priorExperience = {
  intro:
    'Before founding Daeda Group, our founder spent three decades supporting and advising on data, analytics, AI, automation, modernization and digital transformation work, in roles at other firms, for organizations including:',
  /** `scale` enlarges a logo whose artwork reads small at the shared height. */
  logos: [
    { name: 'Bank of America', src: '/logos/Bank-of-America-Emblem.png' },
    { name: 'TIAA', src: '/logos/TIAA_logo.png' },
    { name: 'Blue Cross NC', src: '/logos/bcbs-nc.png' },
    { name: 'Johnson & Johnson', src: '/logos/Johnson-Johnson.png' },
    { name: 'Sanofi Genzyme', src: '/logos/sanofi-genzyme.png' },
    { name: 'Chick-fil-A', src: '/logos/chick-fil-a.png', scale: 1.5 },
    { name: 'Duke Energy', src: '/logos/Duke_Energy.png' },
    { name: 'Confluent', src: '/logos/confluent.png' },
    { name: 'Qlik', src: '/logos/qlik.png' },
    { name: 'Nubank', src: '/logos/Nubank_logo.png' },
    { name: 'Redpanda', src: '/logos/redpanda.svg' },
    { name: 'Texas Instruments', src: '/logos/texas-instruments.svg' },
    { name: 'Stericycle', src: '/logos/stericycle.svg' },
    { name: 'High Sierra', src: '/logos/high-sierra-logo.png' },
    { name: 'Shedd Aquarium', src: '/logos/shedd-aquarium.svg' },
    { name: 'Children’s Healthcare of Atlanta', src: '/logos/choa.png' },
    { name: 'Dallas Independent School District', src: '/logos/dallas-isd.svg' },
    { name: 'Epic Games', src: '/logos/Epic_Games_logo.png' },
  ],
};

export const contact = {
  headline: 'Let’s find your 10x.',
  body:
    'Tell us where you are and where you want to be. You’ll hear back from a person, usually within one business day.',
  sizes: ['Just me', '2–10', '11–50', '51–500', '500+'],
  interests: [
    'AI strategy & roadmap',
    'Agents & automation',
    'Sales & marketing',
    'Customer support',
    'Data & analytics',
    'Training my team',
    'Micro-fractional CAIO',
    'Not sure yet',
  ],
};
