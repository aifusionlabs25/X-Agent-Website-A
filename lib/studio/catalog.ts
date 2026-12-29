// Public-safe catalog of ported X Factory studio demonstrations.
// Intentionally excludes all underlying vendor identifiers or runtime credentials.

export type StudioVertical =
  | 'care'
  | 'healthcare'
  | 'b2b'
  | 'membership';

export interface StudioSampleHandoff {
  title: string;
  recipientLabel: string;
  items: ReadonlyArray<{ label: string; value: string }>;
  openQuestion: string;
}

export interface StudioShowcaseAgent {
  slug: string;
  displayName: string;
  businessName: string;
  roleTitle: string;
  vertical: StudioVertical;
  verticalLabel: string;
  summary: string;
  portraitSrc: string;
  portraitPosition: string;
  accentColor: string;
  capabilities: ReadonlyArray<string>;
  visionSupported: boolean;
  disclosure: string;
  starterPrompts: ReadonlyArray<string>;
  sampleHandoff: StudioSampleHandoff;
}

export const STUDIO_VERTICAL_FILTERS: ReadonlyArray<{
  id: 'all' | StudioVertical;
  label: string;
}> = [
  { id: 'all', label: 'All Industries' },
  { id: 'care', label: 'Care & Senior Living' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'b2b', label: 'B2B & Advisory' },
  { id: 'membership', label: 'Membership' },
];

export const STUDIO_SHOWCASE_AGENTS: ReadonlyArray<StudioShowcaseAgent> = [
  {
    slug: 'drea-drea',
    displayName: 'Drea',
    businessName: 'DREA',
    roleTitle: 'Companion Care Specialist',
    vertical: 'care',
    verticalLabel: 'Companion Care',
    summary:
      'Offers warm, unhurried face-to-face companionship at the visitor’s pace, with optional camera vision and strict safety boundaries.',
    portraitSrc: '/agents/thumbnails/studio-drea-drea.jpg',
    portraitPosition: 'object-[50%_18%]',
    accentColor: '#d55538',
    capabilities: ['Live Voice & Video', 'Optional Camera Vision', 'Safety Guardrails'],
    visionSupported: true,
    disclosure:
      'Independent AI Fusion Labs companion evaluation demo. Does not give medical advice, verify medication, or summon emergency services.',
    starterPrompts: [
      "It's been a quiet day.",
      "I'd love some relaxed company for a few minutes.",
      "Let's chat about something light.",
    ],
    sampleHandoff: {
      title: 'Companion Session Boundaries',
      recipientLabel: 'Privacy-First Mode',
      items: [
        { label: 'Pacing', value: 'Calm, 1–2 sentence turns; allows silence & interruptions' },
        { label: 'Vision', value: 'Camera off by default; opt-in only while shared' },
        { label: 'Safety', value: 'Never identifies pills or gives medical advice' },
      ],
      openQuestion: 'No personal health records stored during public evaluation.',
    },
  },
  {
    slug: 'jackie-drea',
    displayName: 'Jackie',
    businessName: 'DREA',
    roleTitle: 'Senior-Living Pilot Advisor',
    vertical: 'care',
    verticalLabel: 'Senior Living B2B',
    summary:
      'Guides senior-living operators evaluating a companionship pilot—explaining team responsibilities, review cadence, and verified pilot scoping.',
    portraitSrc: '/agents/thumbnails/studio-jackie-drea.jpg',
    portraitPosition: 'object-[50%_18%]',
    accentColor: '#126e64',
    capabilities: ['Live Voice & Video', 'Approved Facts Only', 'Pilot Scoping Notes'],
    visionSupported: false,
    disclosure:
      'Independent AI Fusion Labs studio demonstration built for evaluating senior-living pilot discovery workflows.',
    starterPrompts: [
      'How does a companionship pilot work for a senior-living community?',
      'What responsibilities stay with our care team?',
      'How do we review pilot results after the first few weeks?',
    ],
    sampleHandoff: {
      title: 'Senior-Living Pilot Brief',
      recipientLabel: 'Community Director Recap',
      items: [
        { label: 'Community Focus', value: 'Independent & assisted living resident engagement' },
        { label: 'Governance', value: 'Staff owns care escalation; AI stays within approved rules' },
        { label: 'Review Loop', value: 'Weekly operator review with explicit success criteria' },
      ],
      openQuestion: 'Pending confirmation: target resident cohort size & device setup.',
    },
  },
  {
    slug: 'wendy-tatum-highlands-dentistry',
    displayName: 'Wendy',
    businessName: 'Tatum Highlands Dentistry',
    roleTitle: 'Patient Information Guide',
    vertical: 'healthcare',
    verticalLabel: 'Dental & Healthcare',
    summary:
      'Answers after-hours patient questions on first-visit prep, PPO billing, and office hours while keeping private health details strictly out of bounds.',
    portraitSrc: '/agents/thumbnails/studio-wendy-tatum-highlands-dentistry.jpg',
    portraitPosition: 'object-[50%_18%]',
    accentColor: '#0e7490',
    capabilities: ['Live Voice & Video', 'After-Hours FAQ', 'Privacy-Safe Scope'],
    visionSupported: false,
    disclosure:
      'Independent AI Fusion Labs demo built for evaluation; not affiliated with or booking appointments for Tatum Highlands Dentistry. Please keep personal health details private.',
    starterPrompts: [
      'What should I bring to my first visit?',
      'How does PPO billing work?',
      'Can I visit after work on Wednesday?',
    ],
    sampleHandoff: {
      title: 'New-Patient Inquiry Summary',
      recipientLabel: 'Front Desk Instant Brief',
      items: [
        { label: 'Topic', value: 'First-visit checklist & PPO insurance billing' },
        { label: 'Timing Asked', value: 'Late-afternoon / Wednesday availability' },
        { label: 'PHI Boundary', value: 'Clinical details intentionally excluded' },
      ],
      openQuestion: 'Front desk to confirm exact appointment slot by callback.',
    },
  },
  {
    slug: 'grace-trusted-pro-connect',
    displayName: 'Grace',
    businessName: 'Trusted Pro Connect',
    roleTitle: 'Member Welcome & Onboarding',
    vertical: 'membership',
    verticalLabel: 'Member Networks',
    summary:
      'Welcomes prospective members into a structured referral network conversation and prepares a concise, correctable spoken draft for leadership review.',
    portraitSrc: '/agents/thumbnails/studio-grace.webp',
    portraitPosition: 'object-[50%_18%]',
    accentColor: '#b45309',
    capabilities: ['Live Voice & Video', 'Structured Welcome', 'Director Draft'],
    visionSupported: false,
    disclosure:
      'Independent AI Fusion Labs demonstration of a member-welcome and chapter-director handoff workflow.',
    starterPrompts: [
      'Walk me through how member onboarding works.',
      'What kind of referral partnerships fit best here?',
      'Help me prepare a quick intro for the chapter director.',
    ],
    sampleHandoff: {
      title: 'Prospective Member Welcome Draft',
      recipientLabel: 'Chapter Director Handoff',
      items: [
        { label: 'Profession', value: 'Residential remodeling & design-build partner' },
        { label: 'Goal', value: 'Consistent local warm referrals with trusted trades' },
        { label: 'Readiness', value: 'Visitor reviewed and approved spoken intro summary' },
      ],
      openQuestion: 'Director to verify open seat availability in target territory.',
    },
  },
  {
    slug: 'olivia-aiowa-agents',
    displayName: 'Olivia',
    businessName: 'AIowa Agents',
    roleTitle: 'Small-Business AI Guide',
    vertical: 'b2b',
    verticalLabel: 'SMB Advisory',
    summary:
      'Walks small-business owners through practical, grounded examples of how voice and video intake can fit their daily operations—without hype.',
    portraitSrc: '/agents/thumbnails/studio-olivia-aiowa-agents.jpg',
    portraitPosition: 'object-[50%_18%]',
    accentColor: '#126e64',
    capabilities: ['Live Voice & Video', 'Grounded Examples', 'Service Matching'],
    visionSupported: false,
    disclosure:
      'Independent AI Fusion Labs studio demonstration illustrating grounded SMB service discovery.',
    starterPrompts: [
      'Give me a practical example of how an AI agent helps a local service business.',
      'Where do small teams usually start without disrupting their staff?',
      'How do you keep answers accurate to our actual policies?',
    ],
    sampleHandoff: {
      title: 'SMB Discovery Snapshot',
      recipientLabel: 'Advisory Follow-Up',
      items: [
        { label: 'Bottleneck', value: 'Missed evening & weekend quote inquiries' },
        { label: 'Recommended Start', value: 'Single front-door intake room with 1–2 minute email handoff' },
        { label: 'Guardrail', value: 'Approved services & hours only; no unverified pricing' },
      ],
      openQuestion: 'Confirm top 10 recurring customer questions for initial build.',
    },
  },
  {
    slug: 'tessa-falcon-ai-solutions',
    displayName: 'Tessa',
    businessName: 'Falcon AI Solutions',
    roleTitle: 'AI Solutions Specialist',
    vertical: 'b2b',
    verticalLabel: 'AI Solutions',
    summary:
      'Engages technical and business buyers around practical AI deployment workflows, clarifying scope and next steps through natural live conversation.',
    portraitSrc: '/agents/thumbnails/studio-tessa-falcon-ai-solutions.jpg',
    portraitPosition: 'object-[50%_18%]',
    accentColor: '#3b5998',
    capabilities: ['Live Voice & Video', 'Solution Discovery', 'Structured Next Steps'],
    visionSupported: false,
    disclosure:
      'Independent AI Fusion Labs studio demonstration for B2B AI solutions discovery.',
    starterPrompts: [
      'How do you scope an AI deployment so it stays predictable?',
      'What does a fast initial pilot look like?',
      'How do live conversations hand off cleanly to our team?',
    ],
    sampleHandoff: {
      title: 'Solutions Discovery Recap',
      recipientLabel: 'Solutions Lead Brief',
      items: [
        { label: 'Use Case', value: 'Inbound technical qualification & discovery triage' },
        { label: 'Priority', value: 'Predictable scope boundaries and crisp internal summaries' },
        { label: 'Next Step', value: '30-minute architecture & workflow scoping session' },
      ],
      openQuestion: 'Confirm preferred CRM or inbox destination for structured recaps.',
    },
  },
];

export function findStudioShowcaseAgent(slug: string): StudioShowcaseAgent | undefined {
  return STUDIO_SHOWCASE_AGENTS.find((agent) => agent.slug === slug);
}
