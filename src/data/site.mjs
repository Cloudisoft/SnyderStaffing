// Single source of truth for site content. Used by the page generator (Node) and the browser.

export const company = {
  name: 'Snyder Staffing',
  tagline: 'From talent to technology — Snyder Staffing builds, scales, and staffs the future.',
  motto: 'Modular. Scalable. Built for the future.',
  email: 'info@snyderstaffing.com',
  // Contact-form submissions are delivered to this inbox by FormSubmit (formsubmit.co). The first
  // submission sends a one-time activation email to the address; click it once and forms flow in.
  formEndpoint: 'https://formsubmit.co/ajax/info@snyderstaffing.com',
  phone: '+1 (941) 940-9896',
  phoneHref: 'tel:+19419409896',
  // Both numbers take calls and WhatsApp messages.
  phones: [
    { region: 'USA', code: 'us', display: '+1 (941) 940-9896', tel: '+19419409896', wa: '19419409896' },
    { region: 'India', code: 'in', display: '+91 96607 36553', tel: '+919660736553', wa: '919660736553' },
  ],
  address: { street: '30 N Gould St', city: 'Sheridan', region: 'WY', postal: '82801', country: 'US' },
  hours: 'Mon–Fri · 9:00 AM – 6:00 PM EST',
  linkedin: 'https://www.linkedin.com/company/snyder-staffing/',
  url: 'https://snyderstaffing.com',
};

// Where Snyder works. Flags are served from /flags (flag-icons, MIT); tz drives the live local clock.
export const locations = [
  { code: 'us', country: 'United States', region: 'North America', tz: 'America/New_York', lat: 44.8, lng: -106.96, office: '30 N Gould St, Sheridan, WY 82801', phone: 0 },
  { code: 'gb', country: 'United Kingdom', region: 'Europe', tz: 'Europe/London', lat: 51.5, lng: -0.12 },
  { code: 'in', country: 'India', region: 'South Asia', tz: 'Asia/Kolkata', lat: 23.0, lng: 77.5, phone: 1 },
  { code: 'ae', country: 'United Arab Emirates', region: 'Middle East', tz: 'Asia/Dubai', lat: 25.2, lng: 55.3 },
  { code: 'ca', country: 'Canada', region: 'North America', tz: 'America/Toronto', lat: 49.5, lng: -84.0 },
  { code: 'au', country: 'Australia', region: 'Asia Pacific', tz: 'Australia/Sydney', lat: -30.5, lng: 145.0 },
  { code: 'nz', country: 'New Zealand', region: 'Asia Pacific', tz: 'Pacific/Auckland', lat: -40.5, lng: 175.0 },
];

// Job categories on the careers board (the domains micro1 files its open roles under).
export const jobDomains = [
  ['software-engineering', 'Software Engineering'], ['ai-machine-learning', 'AI & Machine Learning'], ['data-analysis', 'Data Analysis'],
  ['cybersecurity', 'Cybersecurity'], ['applied-engineering', 'Applied Engineering'], ['robotics', 'Robotics'], ['medicine', 'Medicine'],
  ['finance', 'Finance'], ['law', 'Law'], ['business-operations', 'Business Operations'], ['sales-marketing', 'Sales & Marketing'],
  ['education', 'Education'], ['sciences-research', 'Sciences & Research'], ['language-audio', 'Language & Audio'], ['arts-design', 'Arts & Design'],
  ['humanities', 'Humanities'], ['retail-hospitality', 'Retail & Hospitality'], ['skilled-trades-construction', 'Skilled Trades & Construction'], ['generalist', 'Generalist'],
];

export const stats = [
  { value: 35000, suffix: '+', label: 'Placements served' },
  { value: 250, suffix: '+', label: 'Projects shipped' },
  { value: 25, suffix: '+', label: 'Enterprise clients' },
  { value: 98, suffix: '%', label: 'Client satisfaction' },
];

export const heroStats = [
  { value: 13, suffix: '', label: 'Services' },
  { value: 40, suffix: '+', label: 'Enterprise' },
  { value: 98, suffix: '%', label: 'Retention' },
];

export const services = [
  {
    slug: 'ai-development', verb: 'Build', name: 'AI Development', icon: 'brain-circuit', video: 'ai-voice',
    short: 'Custom AI copilots, LLM pipelines, RAG systems, and internal tools that eliminate the busywork your team hates.',
    tags: ['LLM', 'RAG', 'Copilots'],
    headline: 'AI that does real work inside your business.',
    deliverables: ['Internal copilots trained on your docs and data', 'Retrieval-augmented generation (RAG) pipelines', 'LLM evaluation, guardrails and monitoring', 'Workflow automation wired into your existing stack', 'Secure deployment on your cloud (AWS / Azure)'],
    outcomes: ['Hours of manual work removed every week', 'Answers grounded in your own knowledge base', 'Production-grade from the first release'],
    pairs: ['ai-agents', 'saas-platforms', 'plug-and-play-modules'],
  },
  {
    slug: 'staffing', verb: 'People', name: 'Staffing', icon: 'users', video: 'talent-network',
    short: 'Contract, permanent, and project-based hiring backed by pre-vetted pipelines across engineering, ops, and go-to-market.',
    tags: ['Contract', 'FTE', 'Global'],
    headline: 'Elite talent, delivered like a system.',
    deliverables: ['Contract, contract-to-hire and permanent placements', 'Pre-vetted pipelines across engineering, ops and GTM', 'AI-screened global talent through our micro1 partnership', 'Dedicated recruiter and weekly pipeline reporting', 'Onboarding, payroll and compliance handled end-to-end'],
    outcomes: ['Qualified shortlists in days, not weeks', '98% retention across placements', 'One partner from sourcing to payroll'],
    pairs: ['background-checks', 'payroll', 'co-recruitment'],
  },
  {
    slug: 'payroll', verb: 'Run', name: 'Payroll', icon: 'wallet', video: 'data-city',
    short: 'End-to-end payroll, contractor payouts, tax filing, and multi-country compliance with a live audit trail every cycle.',
    tags: ['1099', 'W-2', 'Global'],
    headline: 'Compliant, on-time, audit-ready — every cycle.',
    deliverables: ['W-2 and 1099 payroll processing', 'Contractor payouts and multi-country compliance', 'Tax filing and year-end reporting', 'Live audit trail and approval workflows', 'Payroll dashboards connected to your CRM'],
    outcomes: ['On-time pay, every cycle', 'Fewer manual reconciliations', 'Full visibility for finance and HR'],
    pairs: ['staffing', 'crm', 'plug-and-play-modules'],
  },
  {
    slug: 'crm', verb: 'Grow', name: 'CRM', icon: 'chart-no-axes-combined', video: 'data-city', demo: 'crm',
    short: 'Sales pipelines, admin dashboards, and revenue analytics engineered around how your team actually sells — not the tool.',
    tags: ['Pipeline', 'Reports', 'Automations'],
    headline: 'A CRM shaped around how your team actually sells.',
    deliverables: ['Custom sales pipelines and deal stages', 'Admin dashboards and revenue analytics', 'Automations for follow-ups, routing and alerts', 'Migration from HubSpot, Salesforce or spreadsheets', 'SnyderCRM — our flat-priced all-in-one platform'],
    outcomes: ['One source of truth for revenue', 'Reps who actually use the CRM', 'Reports leadership can trust'],
    pairs: ['websites-crm', 'ai-agents', 'payroll'],
  },
  {
    slug: 'ai-agents', verb: 'Automate', name: 'AI Agents', icon: 'audio-lines', video: 'ai-voice', demo: 'voice',
    short: 'Voice agents, chat, and background workflow bots that live inside your stack and take real work off human queues.',
    tags: ['Voice', 'Chat', 'Workflows'],
    headline: 'Agents that pick up the phone — and the busywork.',
    deliverables: ['Natural-sounding AI voice agents for inbound and outbound calls', 'Chat agents for websites, SMS and support', 'Background workflow bots across CRM, calendar and email', 'Live call monitoring and warm transfer to humans', 'Recordings, transcripts and analytics for every conversation'],
    outcomes: ['Every lead contacted, every time', 'Appointments booked while you sleep', 'Human queues freed for high-value work'],
    pairs: ['ai-development', 'crm', 'websites-crm'],
  },
  {
    slug: 'background-checks', verb: 'Verify', name: 'Background Checks', icon: 'shield-check', video: 'global-globe',
    short: 'Identity, education, criminal, and employment verification across 200+ countries with a compliance-first reporting layer.',
    tags: ['Global', 'SOC 2', 'Reports'],
    headline: 'Verification that clears fast and holds up.',
    deliverables: ['Identity and right-to-work verification', 'Education and employment history checks', 'Criminal record searches across 200+ countries', 'Compliance-first reporting with candidate consent flows', 'Status tracking inside your hiring pipeline'],
    outcomes: ['Clear candidates faster', 'Consistent, defensible reports', 'Less back-and-forth for HR'],
    pairs: ['staffing', 'co-recruitment', 'interview-support'],
  },
  {
    slug: 'resume-building', verb: 'Coach', name: 'Resume Building', icon: 'file-text', video: 'talent-network',
    short: 'ATS-optimized resumes rebuilt around the target role, wired to keyword scoring so every submission ranks.',
    tags: ['ATS', 'Roles', 'Scoring'],
    headline: 'Resumes rebuilt to rank — and to get the call.',
    deliverables: ['Role-targeted resume rewrites', 'ATS keyword scoring against real job descriptions', 'LinkedIn profile optimization', 'Cover letter and portfolio guidance', 'Multiple versions for different target roles'],
    outcomes: ['Higher ATS match scores', 'More interview invitations', 'A clear story for every role'],
    pairs: ['interview-support', 'staffing', 'background-checks'],
  },
  {
    slug: 'interview-support', verb: 'Prep', name: 'Interview Support', icon: 'messages-square', video: 'talent-network',
    short: 'Mock interviews, live coaching, and on-call preparation for engineering, product, and executive loops.',
    tags: ['Mock', 'Live', 'Feedback'],
    headline: 'Walk into every loop prepared.',
    deliverables: ['Mock interviews with structured feedback', 'Technical, product and executive loop preparation', 'Live coaching before high-stakes rounds', 'Panel prep for hiring teams', 'Structured evaluation scorecards'],
    outcomes: ['More confident candidates', 'Better signal for hiring managers', 'Faster, fairer decisions'],
    pairs: ['resume-building', 'staffing', 'co-recruitment'],
  },
  {
    slug: 'mvp-development', verb: 'Ship', name: 'MVP Development', icon: 'rocket', video: 'hero-reel',
    short: 'Founder MVPs from Figma to real users in weeks. Modern stack, real infrastructure, real analytics from day one.',
    tags: ['Design', 'Dev', 'Deploy'],
    headline: 'From Figma to real users in weeks.',
    deliverables: ['Product scoping and clickable prototypes', 'Full-stack build on React, Next.js, Node and Supabase', 'Auth, payments and analytics from day one', 'Cloud deployment with CI/CD', 'Launch support and iteration sprints'],
    outcomes: ['Real users, real data, fast', 'Infrastructure that scales past launch', 'A codebase you own'],
    pairs: ['saas-platforms', 'websites-crm', 'plug-and-play-modules'],
  },
  {
    slug: 'saas-platforms', verb: 'Scale', name: 'SaaS Platforms', icon: 'layers', video: 'data-city',
    short: 'Multi-tenant SaaS with auth, billing, roles, APIs, and cloud deployment — production-grade from the first release.',
    tags: ['Multi-tenant', 'Billing', 'APIs'],
    headline: 'Production-grade SaaS from the first release.',
    deliverables: ['Multi-tenant architecture with roles and permissions', 'Subscription billing and usage metering', 'Public APIs and webhooks', 'Admin consoles and customer dashboards', 'Kubernetes / Docker deployment on AWS or Azure'],
    outcomes: ['Ready for your first enterprise customer', 'Billing that just works', 'Room to scale'],
    pairs: ['mvp-development', 'plug-and-play-modules', 'ai-development'],
  },
  {
    slug: 'plug-and-play-modules', verb: 'Compose', name: 'Plug-and-Play Modules', icon: 'blocks', video: 'hero-reel',
    short: 'Reusable auth, payments, notifications, CRM, and AI modules that snap into your product without a rewrite.',
    tags: ['Auth', 'Payments', 'AI'],
    headline: 'Snap proven modules into your product.',
    deliverables: ['Authentication and user management', 'Payments and invoicing', 'Notifications: email, SMS and in-app', 'CRM and pipeline components', 'AI assistants and document processing'],
    outcomes: ['Weeks of build time saved', 'Battle-tested components', 'No rewrite required'],
    pairs: ['saas-platforms', 'mvp-development', 'ai-development'],
  },
  {
    slug: 'websites-crm', verb: 'Launch', name: 'Websites + CRM', icon: 'monitor-smartphone', video: 'hero-reel',
    short: 'Corporate and product sites wired directly into your CRM and analytics, engineered to convert — not just to look pretty.',
    tags: ['Marketing', 'CMS', 'CRO'],
    headline: 'Websites engineered to convert.',
    deliverables: ['Corporate, product and landing-page sites', '3D, motion and interactive experiences', 'Forms and chat wired straight into your CRM', 'Analytics, SEO and conversion optimization', 'CMS so your team can edit without developers'],
    outcomes: ['More qualified leads', 'Every form lands in the CRM', 'A site that matches your ambition'],
    pairs: ['crm', 'ai-agents', 'mvp-development'],
  },
  {
    slug: 'co-recruitment', verb: 'Partner', name: 'Co-Recruitment', icon: 'handshake', video: 'talent-network',
    short: 'Shared pipelines and SLA-backed sourcing programs so your recruiting team ships hires faster with our bench behind them.',
    tags: ['Shared', 'SLA', 'Bench'],
    headline: 'Your recruiting team, with our bench behind it.',
    deliverables: ['Shared candidate pipelines and reporting', 'SLA-backed sourcing programs', 'Overflow recruiting for hiring surges', 'Access to partner networks: micro1, Reflik and HireArc', 'Recruiting tools: Snyder Dialer and Auto Appointment'],
    outcomes: ['Faster time-to-hire', 'Capacity on demand', 'Clear SLAs and accountability'],
    pairs: ['staffing', 'background-checks', 'interview-support'],
  },
];

export const partners = [
  {
    slug: 'micro1', name: 'micro1', site: 'https://micro1.ai/',
    // Snyder's micro1 referral link: every micro1 link on the site opens it, and the careers board tags
    // each application with the same referral code so hires are credited to Snyder.
    referralCode: 'd089b29a-0adf-41ac-9e12-80d538a61196',
    url: 'https://refer.micro1.ai/referral/jobs?referralCode=d089b29a-0adf-41ac-9e12-80d538a61196&utm_source=referral&utm_medium=share&utm_campaign=job_referral',
    jobsUrl: 'https://refer.micro1.ai/referral/jobs?referralCode=d089b29a-0adf-41ac-9e12-80d538a61196&utm_source=referral&utm_medium=share&utm_campaign=job_referral', logo: '/partners/micro1.svg',
    kicker: 'AI-powered recruiting',
    headline: 'AI-vetted global talent, matched by Snyder recruiters.',
    summary: "We've partnered with micro1.ai, the AI-powered recruiting platform, to pair AI-vetted global talent with Snyder's hands-on staffing expertise. You get the speed of AI screening and the care of a dedicated recruiting team.",
    points: [
      { icon: 'bot', title: 'AI-led interviews', text: "Candidates are screened by micro1's AI interviewer, so every shortlist arrives pre-vetted on skills and communication." },
      { icon: 'globe', title: 'Global vetted talent', text: 'Access a worldwide pool of pre-assessed engineers and specialists, matched by Snyder recruiters to your team.' },
      { icon: 'timer', title: 'Faster time-to-hire', text: 'AI screening plus human judgment means qualified candidates in days instead of weeks.' },
    ],
  },
  {
    slug: 'reflik', name: 'Reflik', url: '', logo: '/partners/reflik.svg',
    kicker: 'Strategic collaboration',
    headline: 'Reflik × Snyder: sharper hiring signal, end to end.',
    summary: "Snyder Staffing collaborates with Reflik to bring more signal into every hiring decision. Reflik's platform plugs into Snyder's recruiting workflow so clients get better-informed shortlists, with Snyder recruiters guiding every step.",
    points: [
      { icon: 'scan-search', title: 'Deeper candidate insight', text: 'Reflik adds structured insight to each candidate profile before it reaches your hiring managers.' },
      { icon: 'workflow', title: 'Built into our pipeline', text: 'The collaboration runs inside the same Snyder pipeline that feeds your CRM, background checks and payroll.' },
      { icon: 'user-check', title: 'Human judgment on top', text: 'Every recommendation is reviewed by a Snyder recruiter, so you get speed without losing the human touch.' },
    ],
  },
  {
    slug: 'hirearc', name: 'HireArc', url: '', logo: '/partners/hirearc.webp',
    kicker: 'Smarter hiring starts here',
    headline: 'HireArc × Snyder: hiring with a clear arc from search to start.',
    summary: 'Snyder Staffing collaborates with HireArc to give hiring teams a connected path from sourcing to start date. HireArc works alongside the Snyder bench and our co-recruitment programs to move great candidates through faster.',
    points: [
      { icon: 'route', title: 'Connected hiring journey', text: 'From first touch to signed offer, candidates move through one coordinated process.' },
      { icon: 'users-round', title: 'Bigger shared bench', text: 'HireArc and Snyder pipelines combine for co-recruitment programs at enterprise scale.' },
      { icon: 'gauge', title: 'SLA-backed delivery', text: 'Joint programs run on clear SLAs with weekly reporting on every open role.' },
    ],
  },
];

export const products = [
  {
    slug: 'auto-appointment', name: 'Snyder Auto Appointment', url: 'https://snyderautoappointment.snyderstaffing.com/',
    headline: 'AI calling that books real appointments.',
    text: 'A natural-sounding AI agent calls every lead, finds a time that works, books it on your calendar and sends a branded Google Meet or Zoom invite.',
    features: ['Google Calendar, Meet & Zoom', 'Calls recorded & transcribed', 'Live monitor & warm transfer', 'SMS reminders & rescheduling'],
    demo: '/demos/voice/', image: '/images/product-auto-appointment.jpg', icon: 'calendar-check',
  },
  {
    slug: 'dialer', name: 'Snyder Dialer', url: 'https://snyderdialer.snyderstaffing.com/',
    headline: 'High-volume calling for recruiting teams.',
    text: 'A cloud dialer built for recruiters — reach more candidates per hour with smart call lists, click-to-call and full call history.',
    features: ['Power & click-to-call dialing', 'Local caller numbers', 'Call notes & dispositions', 'Team performance reports'],
    demo: '/demos/dialer/', image: '/images/product-dialer.jpg', icon: 'phone-call',
  },
  {
    slug: 'snydercrm', name: 'SnyderCRM', url: 'https://snydercrm.snyderstaffing.com/landing/',
    headline: 'The operating system for ambitious businesses.',
    text: 'Replace HubSpot, Salesforce, Monday.com and Jira with one platform — CRM, pipeline, projects, HR and invoicing for a flat $999/year.',
    features: ['Unified CRM & sales pipeline', 'Built-in project tracking', 'HR & workforce tools', 'Native invoicing & quotes'],
    demo: '/demos/crm/', image: '/images/product-crm.jpg', icon: 'layout-dashboard',
  },
];

export const demos = [
  { slug: 'voice', name: 'Voice Agent Demo', icon: 'audio-lines', product: 'Snyder Auto Appointment', text: 'Hear an AI agent call a new applicant, confirm interest and book the interview — with every calendar action shown live.', image: '/images/demo-voice.jpg' },
  { slug: 'scheduling', name: 'Scheduling Demo', icon: 'calendar-clock', product: 'Snyder Auto Appointment', text: 'Pick a slot, book it and get a real calendar invite file — the same booking flow our AI agent runs on every call.', image: '/images/demo-scheduling.jpg' },
  { slug: 'crm', name: 'CRM Demo', icon: 'layout-dashboard', product: 'SnyderCRM', text: 'Drag deals through a live pipeline, filter contacts and watch revenue analytics update in real time.', image: '/images/demo-crm.jpg' },
  { slug: 'dialer', name: 'Dialer Demo', icon: 'phone-call', product: 'Snyder Dialer', text: 'Run a power-dialing session through a recruiter call list with notes, dispositions and live team stats.', image: '/images/demo-dialer.jpg' },
];

export const pricing = [
  {
    slug: 'websites', name: 'Websites', service: 'websites-crm', icon: 'monitor-smartphone',
    price: '$69', prefix: 'From', period: 'starting price',
    blurb: 'Corporate, product and landing-page sites engineered to convert — wired into your CRM and analytics.',
    features: ['Modern responsive design', '3D, motion and interactive sections', 'Forms wired into your CRM', 'SEO and analytics setup', 'Editable content (CMS)'],
  },
  {
    slug: 'crm', name: 'CRM', service: 'crm', icon: 'layout-dashboard', featured: true,
    price: '$999', prefix: '', period: 'per year',
    blurb: 'SnyderCRM — CRM, sales pipeline, projects, HR and invoicing in one platform, billed annually.',
    features: ['Unified CRM & sales pipeline', 'Built-in project tracking', 'HR & workforce tools', 'Native invoicing & quotes', 'Automations & dashboards'],
  },
  {
    slug: 'ai-agents', name: 'AI Agents', service: 'ai-agents', icon: 'audio-lines',
    price: '$1,999', prefix: '', period: 'one-time',
    blurb: 'A custom AI voice or chat agent that calls leads, books appointments and works inside your stack.',
    features: ['Natural-sounding voice or chat agent', 'Calendar booking with Meet / Zoom invites', 'Call recording & transcripts', 'Live monitor & warm transfer', 'Set up for your workflows'],
  },
];

/** mailto link for a pricing enquiry. */
export const pricingMailto = (p) => `mailto:info@snyderstaffing.com?subject=${encodeURIComponent(`${p.name} enquiry — ${p.prefix ? p.prefix + ' ' : ''}${p.price} ${p.period}`)}&body=${encodeURIComponent(`Hi Snyder Staffing,\n\nI'm interested in ${p.name} (${p.prefix ? p.prefix + ' ' : ''}${p.price}, ${p.period}).\n\nName:\nCompany:\nWhat I need:\n\nThanks!`)}`;

export const process = [
  { n: '01', title: 'Consultation', text: 'We map your goals, gaps, and growth vectors — human and technical.', icon: 'compass' },
  { n: '02', title: 'Sourcing', text: 'Elite talent pipelines + product scoping run in parallel from day one.', icon: 'radar' },
  { n: '03', title: 'Verification', text: 'Rigorous background, education and employment checks worldwide.', icon: 'shield-check' },
  { n: '04', title: 'Interview', text: 'Panel prep, live support, and structured evaluation.', icon: 'messages-square' },
  { n: '05', title: 'Placement', text: 'Seamless onboarding, contracts, and workspace setup.', icon: 'badge-check' },
  { n: '06', title: 'Payroll', text: 'Compliant, on-time, and audit-ready — every cycle.', icon: 'wallet' },
  { n: '07', title: 'Growth', text: 'Ongoing enablement, training, and technology upgrades.', icon: 'trending-up' },
];

export const tech = ['OpenAI', 'React', 'Next.js', 'Node', 'Supabase', 'Azure', 'AWS', 'Docker', 'PostgreSQL', 'LLMs', 'CRM', 'APIs', 'Automation', 'Kubernetes', 'TypeScript'];

export const clients = ['Northwind', 'Acme Corp', 'Helios', 'Vertex AI', 'Meridian', 'Lumen', 'Halcyon', 'Orbit Labs', 'Fabric.io', 'Ferrous', 'Kepler', 'Stratum'];

export const testimonials = [
  { quote: 'Snyder shipped 22 elite engineers in six weeks — the pipeline was surgical.', who: 'VP Talent', org: 'FinTech' },
  { quote: 'Their AI calling agent replaced three vendors. Same month it went live.', who: 'COO', org: 'Insurance' },
  { quote: 'MVP in ten days. Real users, real data, real revenue by day thirty.', who: 'Founder', org: 'SaaS' },
  { quote: 'One partner for staffing, CRM, payroll, automation. Everything just works.', who: 'CEO', org: 'Logistics' },
  { quote: 'Background checks used to take weeks. Now they clear before I finish coffee.', who: 'HR Director', org: 'Retail' },
  { quote: 'Their dashboards are gorgeous — and our sales team actually uses them.', who: 'CRO', org: 'Media' },
];

export const faq = [
  { q: 'Is Snyder a staffing agency or a technology company?', a: 'Both — engineered as one. We deliver elite talent and ship AI, SaaS, CRM, MVPs, and automation under the same roof, so people and systems arrive aligned.' },
  { q: 'How fast can you deliver an MVP?', a: 'Most founder MVPs go from Figma to real users in a few weeks. We scope in the first consultation, agree milestones, and ship on a modern stack with real infrastructure and analytics from day one.' },
  { q: 'Do you support enterprise-scale hiring?', a: 'Yes. Pre-vetted pipelines, co-recruitment programs with SLAs, and our partnerships with micro1, Reflik and HireArc let us staff large programs quickly — with background checks and payroll handled in the same flow.' },
  { q: 'Can I mix services — say, staffing + a custom AI agent?', a: 'Absolutely. Every service is modular and plugs into the same ecosystem: talent feeds the CRM, the CRM feeds payroll, and AI agents work across all of it. Mixing services is the point.' },
  { q: 'Where are you located and who do you serve?', a: 'We work with teams across the United States and around the world, from founders shipping a first product to enterprises staffing global programs. Reach us at info@snyderstaffing.com or +1 (941) 940-9896.' },
];

export const work = [
  { title: '22 engineers in six weeks', sector: 'FinTech', kind: 'Staffing', text: 'A pre-vetted pipeline delivered a full engineering org for a scaling fintech — sourced, verified and onboarded.', video: 'talent-network' },
  { title: 'AI calling agent, live in a month', sector: 'Insurance', kind: 'AI Agents', text: 'An AI voice agent replaced three vendors and now calls every lead, books appointments and hands off warm transfers.', video: 'ai-voice' },
  { title: 'MVP in ten days', sector: 'SaaS', kind: 'MVP Development', text: 'From Figma to real users in ten days — with real revenue by day thirty on production infrastructure.', video: 'hero-reel' },
  { title: 'One partner, whole operation', sector: 'Logistics', kind: 'Staffing + CRM + Payroll', text: 'Staffing, CRM, payroll and automation consolidated under one partner and one live dashboard.', video: 'data-city' },
  { title: 'Checks that clear by coffee', sector: 'Retail', kind: 'Background Checks', text: 'A compliance-first verification flow cut background check turnaround from weeks to hours.', video: 'global-globe' },
  { title: 'Dashboards sales actually uses', sector: 'Media', kind: 'CRM', text: 'Revenue dashboards and pipeline automations built around how the sales team really works.', video: 'data-city' },
];

export const videos = {
  'hero-reel': { src: '/videos/hero-reel.mp4', poster: '/videos/hero-reel.jpg', title: 'From talent to technology' },
  'talent-network': { src: '/videos/talent-network.mp4', poster: '/videos/talent-network.jpg', title: 'The talent network' },
  'ai-voice': { src: '/videos/ai-voice.mp4', poster: '/videos/ai-voice.jpg', title: 'AI voice agents' },
  'global-globe': { src: '/videos/global-globe.mp4', poster: '/videos/global-globe.jpg', title: 'Global reach' },
  'data-city': { src: '/videos/data-city.mp4', poster: '/videos/data-city.jpg', title: 'Live data' },
};

export const nav = [
  { label: 'Services', href: '/services/', mega: 'services' },
  { label: 'Demos', href: '/demos/', mega: 'demos' },
  { label: 'Partners', href: '/partners/', mega: 'partners' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Products', href: '/products/' },
  { label: 'Ecosystem', href: '/ecosystem/' },
  { label: 'Careers', href: '/careers/' },
  { label: 'Work', href: '/work/' },
  { label: 'About', href: '/about/' },
];
