import { AppView } from '../types/elevate';

export const SUGGESTED_UNIVERSITIES = [
  'Ibn Zohr University (ENSIASD Taroudannt / ENSA Agadir)',
  'Ibn Tofail University (ENSA Kenitra / FST / ENCG)',
  'Mohammed V University (ENSIAS / EMI Rabat)',
  'Hassan II University (ENSEM / ENSAM Casablanca)',
  'Cadi Ayyad University (ENSA / FST Marrakech)',
  'Mohammed First University (ENIAD Berkane / ENSA Oujda)',
  'Moulay Ismail University (ENSAM Meknes)',
  'Abdelmalek Essaadi University (ENSA Tangier / Tetouan)',
  'Sidi Mohamed Ben Abdellah University (ENSA / FST Fez)',
  'Hassan First University (FST / ENCG Settat)',
  'Mohammed VI Polytechnic University (UM6P)',
  'INPT Rabat',
  'INSEA Rabat',
  'EHTP Casablanca',
  'INSA Lyon',
  'Swiss Federal Institute of Technology Lausanne (EPFL)',
  'TU Munich',
  'Polytechnique Montreal',
];

export const SUGGESTED_SCHOOLS = [
  'ENSIASD Taroudannt — National School of AI and Data Sciences',
  'ENSIAS — National School of Computer Science and Systems Analysis',
  'ENSA — National School of Applied Sciences',
  'ENSAM — National School of Arts and Crafts (Engineering)',
  'ENIAD Berkane — National School of AI and Digital Technology',
  'CPGE — Preparatory Classes for Engineering Schools',
  'EST — Higher School of Technology',
  'FST — Faculty of Sciences and Technologies',
  'ENCG — National School of Business and Management',
  'INSEA — National Institute of Statistics and Applied Economics',
  'INPT — National Institute of Posts and Telecommunications',
  'EMI — Mohammadia School of Engineers',
  'ENSEM — National School of Electricity and Mechanics',
  'EHTP — Hassania School of Public Works',
];

export const ACADEMIC_LEVELS = [
  'Preparatory Classes / Foundation',
  'Undergraduate Bachelor (BSc / BEng)',
  'Engineering Cycle (Engineering Degree)',
  "Master's Degree (MSc / MEng)",
  'Doctoral / PhD',
  'Recent Engineering Graduate',
];

export const DESIRED_INDUSTRIES = [
  'Software, Cloud & AI Systems',
  'Aerospace, Defense & Mobility',
  'Energy, Smart Grids & Sustainability',
  'Robotics, Automation & Manufacturing',
  'Telecommunications & Cybersecurity',
  'FinTech & Enterprise Platforms',
  'Civil Infrastructure & Smart Cities',
  'Deep-Tech R&D / Academia',
];

export const TECHNICAL_SKILL_TAGS = [
  'Python',
  'C / C++',
  'TypeScript / Web',
  'Algorithms & Data Structures',
  'SQL & Databases',
  'Machine Learning / AI',
  'Data Science & Statistics',
  'Cybersecurity',
  'Cloud & DevOps',
  'Computer Networks',
  'Embedded Systems & IoT',
  'MATLAB / Simulink',
  'CAD & Systems Engineering',
];

export const SOFT_SKILL_TAGS = [
  'Technical Communication',
  'Team Collaboration',
  'Critical Thinking',
  'Public Speaking',
  'Time Management',
  'Adaptability',
  'Conflict Resolution',
  'Creativity & Ideation',
  'Emotional Intelligence',
  'Decision-Making',
];

export const MANAGERIAL_SKILL_TAGS = [
  'Project Management',
  'Agile & Scrum',
  'Team Coordination',
  'Risk Management',
  'Strategic Thinking',
  'Planning & Organization',
  'Business Analysis',
  'Negotiation',
  'Resource Management',
  'Innovation Management',
];

export interface LessonSectionBlock {
  heading: string;
  explanation: string;
  keyTakeaway: string;
}

export interface ModuleFlashcard {
  id: string;
  front: string;
  back: string;
  example: string;
}

export interface ModuleQuizItem {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SkillModuleItem {
  id: string;
  name: string;
  dimension: 'Hard Skills' | 'Soft Skills' | 'Leadership' | 'Management';
  category: string;
  summary: string;
  importance: string;
  resources: { title: string; format: string; note: string }[];
  learningPath: string[];
  exerciseTitle: string;
  exerciseScenario: string;
  exercisePrompt: string;
  lessonOverview?: string;
  lessonSections?: LessonSectionBlock[];
  universityExample?: {
    title: string;
    situation: string;
    application: string;
  };
  handoutUrl?: string;
  handoutFileName?: string;
  handoutLabel?: string;
  exerciseHint?: string;
  sampleAnswer?: string;
  selfAssessmentChecklist?: string[];
  moduleFlashcards?: ModuleFlashcard[];
  moduleQuiz?: ModuleQuizItem[];
  lessonQuiz?: ModuleQuizItem[];
}

export const HARD_SKILLS_CATALOG: SkillModuleItem[] = [
  {
    id: 'hs-programming',
    name: 'Programming & Clean Architecture',
    dimension: 'Hard Skills',
    category: 'Core Computing',
    summary: 'Write modular, testable, and maintainable software across systems and application runtimes.',
    importance: 'Every modern engineering discipline relies on clean code for simulations, automation, instrumentation, and production tools.',
    resources: [
      { title: 'Clean Code & Modular Design Principles', format: 'Guide', note: 'Focus on single-responsibility functions and explicit error handling' },
      { title: 'Type-Safe Engineering with Python & TypeScript', format: 'Practice', note: 'Use static typing and automated unit assertions' },
    ],
    learningPath: [
      'Master memory, types, and error propagation',
      'Separate pure domain logic from I/O boundaries',
      'Write deterministic unit tests for edge cases',
      'Refactor legacy scripts into reusable modules',
    ],
    exerciseTitle: 'Sensor Telemetry Parser Refactoring',
    exerciseScenario: 'A lab script parses comma-separated temperature readings from serial logs, but crashes whenever a frame drops or a negative spike occurs.',
    exercisePrompt: 'Outline how you would structure a resilient parser module (data types, validation boundary, error recovery, and 3 unit test cases) without losing valid readings.',
  },
  {
    id: 'hs-algorithms',
    name: 'Algorithms & Data Structures',
    dimension: 'Hard Skills',
    category: 'Core Computing',
    summary: 'Analyze time/space complexity and select optimal trees, graphs, heaps, or dynamic programming structures.',
    importance: 'Crucial for high-throughput systems, embedded latency budgets, routing optimization, and technical interviews.',
    resources: [
      { title: 'Complexity Analysis & Graph Traversal Patterns', format: 'Reference', note: 'BFS/DFS, Dijkstra, and topological ordering' },
      { title: 'Benchmarking Data Structures Under Load', format: 'Lab', note: 'Compare hash tables vs balanced trees for range queries' },
    ],
    learningPath: [
      'Quantify Big-O time and memory trade-offs',
      'Model engineering networks as weighted graphs',
      'Apply priority queues and sliding windows',
      'Verify invariants with worst-case inputs',
    ],
    exerciseTitle: 'Real-Time Packet Scheduler Selection',
    exerciseScenario: 'An autonomous rover processes 2,000 telemetry events/second where safety alerts must preempt routine diagnostics within 5 ms.',
    exercisePrompt: 'Explain which data structure(s) you would choose for the event queue, justify the time complexity of insert and pop operations, and note one failure mode.',
  },
  {
    id: 'hs-databases',
    name: 'Databases & Data Modeling',
    dimension: 'Hard Skills',
    category: 'Data & Infrastructure',
    summary: 'Design normalized relational schemas, NoSQL document trees, and indexed queries that scale reliably.',
    importance: 'Prevents data corruption, slow reporting queries, and costly schema migrations in production engineering tools.',
    resources: [
      { title: 'Relational Normalization vs Document Modeling', format: 'Architecture Note', note: 'When to join vs embed' },
      { title: 'Indexing & Query Execution Plans', format: 'Practice', note: 'Composite indexes and cardinality checks' },
    ],
    learningPath: [
      'Model entities, foreign keys, and constraints',
      'Design composite indexes matching access patterns',
      'Enforce transactional atomicity for linked writes',
      'Audit slow queries and bounded pagination',
    ],
    exerciseTitle: 'Laboratory Equipment Checkout Schema',
    exerciseScenario: 'Students borrow oscilloscopes and microcontrollers across 4 labs, and past double-bookings caused hardware conflicts.',
    exercisePrompt: 'Design the core tables or collections, key fields, and constraint logic needed to prevent overlapping reservations atomically.',
  },
  {
    id: 'hs-swe',
    name: 'Software Engineering & Testing',
    dimension: 'Hard Skills',
    category: 'Engineering Delivery',
    summary: 'Apply version control workflows, CI/CD verification, code reviews, and architectural decision records.',
    importance: 'Transforms individual coding ability into dependable team engineering delivery.',
    resources: [
      { title: 'Writing Architecture Decision Records (ADRs)', format: 'Template', note: 'Document context, options, and trade-offs' },
      { title: 'Integration vs End-to-End Test Pyramids', format: 'Guide', note: 'Catch regressions before deployment' },
    ],
    learningPath: [
      'Use feature branches and atomic pull requests',
      'Automate linting and test suites in CI',
      'Document system boundaries and API contracts',
      'Conduct constructive peer code reviews',
    ],
    exerciseTitle: 'Zero-Downtime API Contract Migration',
    exerciseScenario: 'Your team needs to rename a critical field in a telemetry API consumed by two mobile apps and a lab dashboard.',
    exercisePrompt: 'Describe a phased rollout plan (versioning, backward compatibility, deprecation telemetry, and verification tests) to avoid breaking active clients.',
  },
  {
    id: 'hs-ai',
    name: 'Artificial Intelligence & Applied ML',
    dimension: 'Hard Skills',
    category: 'Intelligent Systems',
    summary: 'Build, evaluate, and responsibly deploy machine learning and data-driven engineering workflows.',
    importance: 'Engineers must know how to avoid data leakage, benchmark baselines, and validate model reliability rigorously.',
    resources: [
      { title: 'Preventing Train/Test Data Leakage', format: 'Checklist', note: 'Temporal and group-aware splits' },
      { title: 'Evaluating Models Against Simple Baselines', format: 'Guide', note: 'Confusion matrices, calibration, and slice metrics' },
    ],
    learningPath: [
      'Establish simple deterministic baselines first',
      'Design leakage-free validation splits',
      'Measure precision, recall, calibration, and latency',
      'Build human-in-the-loop verification guardrails',
    ],
    exerciseTitle: 'Predictive Maintenance Model Validation',
    exerciseScenario: 'A student reports 99% accuracy classifying motor faults after randomly shuffling 1-second vibration windows from 3 motors.',
    exercisePrompt: 'Identify why the 99% result is likely misleading (data leakage) and design a scientifically valid evaluation protocol.',
  },
  {
    id: 'hs-data-science',
    name: 'Data Science & Statistical Analysis',
    dimension: 'Hard Skills',
    category: 'Intelligent Systems',
    summary: 'Clean noisy sensor/operational datasets, test hypotheses, and communicate uncertainty transparently.',
    importance: 'Separates genuine engineering signal from random experimental noise.',
    resources: [
      { title: 'Confidence Intervals & Non-Parametric Tests', format: 'Reference', note: 'Mann-Whitney & Wilcoxon applications' },
      { title: 'Outlier Diagnosis in Physical Measurements', format: 'Guide', note: 'Distinguish sensor faults from regime shifts' },
    ],
    learningPath: [
      'Inspect distributions and missingness patterns',
      'Quantify uncertainty alongside point estimates',
      'Select appropriate hypothesis tests',
      'Create clear, honest comparative visualizations',
    ],
    exerciseTitle: 'Solar Panel Output Anomaly Investigation',
    exerciseScenario: 'Mean daily energy output dropped 11% in October, while variance doubled across half of the string inverters.',
    exercisePrompt: 'Outline your step-by-step exploratory diagnosis plan to separate seasonal irradiance drop from hardware shading or inverter faults.',
  },
  {
    id: 'hs-cybersecurity',
    name: 'Cybersecurity & Secure Systems',
    dimension: 'Hard Skills',
    category: 'Security & Infrastructure',
    summary: 'Threat-model entry points, enforce least-privilege access, validate inputs, and protect credentials.',
    importance: 'Security is a foundational engineering requirement across connected devices, cloud APIs, and industrial systems.',
    resources: [
      { title: 'OWASP Top 10 for Engineers', format: 'Checklist', note: 'Injection, broken access control, SSRF' },
      { title: 'Threat Modeling Data Boundaries', format: 'Guide', note: 'Trust zones and secret management' },
    ],
    learningPath: [
      'Map untrusted inputs and trust boundaries',
      'Enforce server-side authorization on every resource',
      'Keep private keys strictly in server environments',
      'Validate schemas and sanitize outputs',
    ],
    exerciseTitle: 'Securing a Student Lab Telemetry Endpoint',
    exerciseScenario: 'An engineering project exposes `/api/device?id=12` returning device logs without authentication or ID validation.',
    exercisePrompt: 'List the primary security risks in this design and explain the concrete controls you would add to lock it down.',
  },
  {
    id: 'hs-cloud',
    name: 'Cloud Computing & Distributed Deployment',
    dimension: 'Hard Skills',
    category: 'Data & Infrastructure',
    summary: 'Architect stateless services, container builds, environment configuration, and observable deployments.',
    importance: 'Enables reliable scaling, cost awareness, and reproducible infrastructure across teams.',
    resources: [
      { title: '12-Factor App Principles for Engineers', format: 'Guide', note: 'Config isolation and statelessness' },
      { title: 'Graceful Retries & Health Checks', format: 'Pattern', note: 'Prevent cascading failures' },
    ],
    learningPath: [
      'Externalize configuration via environment variables',
      'Design stateless request handlers and health probes',
      'Implement timeouts and exponential backoff',
      'Monitor resource quotas and cold-start latency',
    ],
    exerciseTitle: 'Handling Upstream API Outages Gracefully',
    exerciseScenario: 'Your web platform depends on an external service that occasionally times out during peak student submissions.',
    exercisePrompt: 'Design a resilient request flow (timeouts, user feedback, retry strategy, and fallback behavior) that keeps the app stable.',
  },
  {
    id: 'hs-networks',
    name: 'Computer Networks & Protocols',
    dimension: 'Hard Skills',
    category: 'Security & Infrastructure',
    summary: 'Understand TCP/UDP, HTTP/TLS, DNS, MQTT, and industrial buses for reliable telemetry and communication.',
    importance: 'Essential when debugging latency spikes, packet loss, TLS handshakes, or IoT field connectivity.',
    resources: [
      { title: 'TCP vs UDP vs MQTT in Field IoT', format: 'Comparison', note: 'Bandwidth, QoS, and reconnection trade-offs' },
      { title: 'Diagnosing Latency & TLS Handshakes', format: 'Guide', note: 'DNS, RTT, and payload framing' },
    ],
    learningPath: [
      'Trace packet flow across transport and application layers',
      'Choose protocols suited to bandwidth and reliability needs',
      'Configure TLS and certificate verification cleanly',
      'Diagnose drops using structured packet logs',
    ],
    exerciseTitle: 'Agricultural Sensor Network Protocol Choice',
    exerciseScenario: 'Battery-powered soil nodes in rural fields send 64-byte readings every 15 minutes over intermittent cellular links.',
    exercisePrompt: 'Compare HTTP REST polling vs MQTT over lightweight transport for this constraint, and justify your architectural choice.',
  },
  {
    id: 'hs-systems',
    name: 'Systems Engineering & Integration',
    dimension: 'Hard Skills',
    category: 'Core Engineering',
    summary: 'Define requirements, interface control documents, V-model verification, and cross-subsystem trade-offs.',
    importance: 'Connects mechanical, electrical, and software subsystems into one verifiable product.',
    resources: [
      { title: 'Requirements Traceability Matrix (RTM)', format: 'Template', note: 'Link every requirement to a test case' },
      { title: 'Trade-Off Studies & Margin Allocation', format: 'Guide', note: 'Mass, power, and compute budgets' },
    ],
    learningPath: [
      'Write verifiable, quantified system requirements',
      'Define subsystem interface contracts early',
      'Allocate safety and performance margins',
      'Execute integration and hardware-in-the-loop verification',
    ],
    exerciseTitle: 'Drone Payload Power & Weight Budget Conflict',
    exerciseScenario: 'Adding a thermal camera pushes total UAV takeoff mass 12% above target, reducing flight endurance from 28 to 19 minutes.',
    exercisePrompt: 'Outline how you would conduct a structured trade-off study across battery capacity, sensor duty cycle, and mission requirements.',
  },
];

export const SOFT_SKILLS_CATALOG: SkillModuleItem[] = [
  {
    id: 'ss-communication',
    name: 'Technical & Interpersonal Communication',
    dimension: 'Soft Skills',
    category: 'Expression & Clarity',
    summary: 'Translate complex engineering concepts clearly for peers, professors, clients, and non-technical stakeholders.',
    importance: 'Brilliant engineering work fails to gain adoption if stakeholders cannot understand its value or risk.',
    resources: [
      { title: 'BLUF (Bottom Line Up Front) Briefing Method', format: 'Framework', note: 'Lead with decision/impact before details' },
    ],
    learningPath: ['Know your audience baseline', 'Lead with the core takeaway', 'Confirm shared understanding'],
    exerciseTitle: 'Explaining a Delay to a Non-Technical Sponsor',
    exerciseScenario: 'A critical sensor supplier delayed delivery by 10 days, threatening your capstone demo date.',
    exercisePrompt: 'Write the short message you would send to your faculty supervisor and industry sponsor explaining the impact, mitigation options, and concrete ask.',
  },
  {
    id: 'ss-teamwork',
    name: 'Cross-Functional Teamwork',
    dimension: 'Soft Skills',
    category: 'Collaboration',
    summary: 'Coordinate reliably across software, hardware, and design teammates with clear ownership.',
    importance: 'Engineering projects rarely fail from math alone—they fail at unclear handoffs between teammates.',
    resources: [{ title: 'Team Working Agreements & Interface Ownership', format: 'Playbook', note: 'Define clear responsibilities early' }],
    learningPath: ['Clarify interfaces early', 'Share blockers transparently', 'Document handoffs'],
    exerciseTitle: 'Unblocking a Stalled Capstone Integration',
    exerciseScenario: 'Two days before demo, the firmware team and dashboard team blame each other for mismatched JSON formats.',
    exercisePrompt: 'Describe the exact steps you would take in the next 60 minutes to align both sub-teams and stabilize the build without blame.',
  },
  {
    id: 'ss-critical-thinking',
    name: 'Critical Thinking & Assumption Auditing',
    dimension: 'Soft Skills',
    category: 'Cognitive Rigor',
    summary: 'Question hidden assumptions, separate correlation from causation, and evaluate evidence objectively.',
    importance: 'Prevents costly confirmation bias in lab experiments and architecture decisions.',
    resources: [{ title: 'First-Principles & Steel-Manning Checklist', format: 'Framework', note: 'Test strongest counterarguments' }],
    learningPath: ['Surface hidden premises', 'Seek disconfirming data', 'Compare competing hypotheses'],
    exerciseTitle: 'Challenging a Popular Benchmark Claim',
    exerciseScenario: 'A teammate insists on adopting a new framework solely because a blog post claims it is "10x faster".',
    exercisePrompt: 'Formulate 4 critical engineering questions you would ask to verify whether that claim holds under your project constraints.',
  },
  {
    id: 'ss-creativity',
    name: 'Engineering Creativity & Lateral Design',
    dimension: 'Soft Skills',
    category: 'Innovation',
    summary: 'Generate non-obvious solutions under tight cost, power, or schedule constraints.',
    importance: 'Innovation thrives when engineers recombine ideas across domains cleanly.',
    resources: [{ title: 'SCAMPER & Constraint-Driven Ideation', format: 'Method', note: 'Turn constraints into design catalysts' }],
    learningPath: ['Reframe the core constraint', 'Borrow analogies from adjacent fields', 'Prototype rapidly'],
    exerciseTitle: 'Low-Cost Cooling Under Budget Cap',
    exerciseScenario: 'Your power electronics enclosure overheats, but the project budget cannot cover liquid cooling or larger fans.',
    exercisePrompt: 'Propose 3 distinct creative engineering directions (mechanical, electrical duty-cycle, or thermal placement) and evaluate their trade-offs.',
  },
  {
    id: 'ss-adaptability',
    name: 'Adaptability & Resilience Under Change',
    dimension: 'Soft Skills',
    category: 'Self-Mastery',
    summary: 'Stay composed and structured when lab hardware fails, specs pivot, or tools break.',
    importance: 'Real-world R&D and startups continuously evolve requirements.',
    resources: [{ title: 'Reset-Reframe-Execute Loop', format: 'Practice', note: 'Rapidly update plans when constraints shift' }],
    learningPath: ['Separate controllable vs fixed factors', 'Re-scope cleanly', 'Communicate revised timeline'],
    exerciseTitle: 'Lab Hardware Failure 72 Hours Before Jury',
    exerciseScenario: 'Your primary microcontroller board shorts out 3 days before your final project presentation.',
    exercisePrompt: 'Lay out your contingency plan—both technical fallback options and how you would still demonstrate engineering rigor to the jury.',
  },
  {
    id: 'ss-time',
    name: 'Time Management & Deep Focus',
    dimension: 'Soft Skills',
    category: 'Execution',
    summary: 'Protect deep engineering focus blocks while balancing exams, labs, and applications.',
    importance: 'High-value technical writing and debugging require uninterrupted cognitive blocks.',
    resources: [{ title: 'Time-Blocking & Energy Mapping for Engineers', format: 'Guide', note: 'Protect 90-minute focus blocks' }],
    learningPath: ['Audit weekly commitments', 'Batch shallow admin tasks', 'Schedule milestone buffers'],
    exerciseTitle: 'Finals Week + Internship Deadline Crunch',
    exerciseScenario: 'You have 2 engineering exams, 1 lab report, and an Erasmus+ motivation letter all due within 6 days.',
    exercisePrompt: 'Draft a realistic 6-day execution schedule prioritizing high-leverage tasks and sleep/recovery margins.',
  },
  {
    id: 'ss-public-speaking',
    name: 'Public Speaking & Technical Defense',
    dimension: 'Soft Skills',
    category: 'Expression & Clarity',
    summary: 'Deliver compelling thesis defenses, hackathon pitches, and conference talks with calm pacing.',
    importance: 'A strong jury defense showcases clarity of thought under live questioning.',
    resources: [{ title: 'Structuring a 10-Minute Engineering Defense', format: 'Outline', note: 'Problem -> Method -> Proof -> Q&A' }],
    learningPath: ['Hook with the core problem', 'Narrate slides rather than reading them', 'Handle tough Q&A honestly'],
    exerciseTitle: 'Handling an Unanswered Jury Question',
    exerciseScenario: 'During your thesis defense, a professor asks about an edge case you did not test experimentally.',
    exercisePrompt: 'Draft an honest, confident, scientifically rigorous spoken response that acknowledges the boundary without guessing.',
  },
  {
    id: 'ss-eq',
    name: 'Emotional Intelligence & Active Listening',
    dimension: 'Soft Skills',
    category: 'Self-Mastery',
    summary: 'Recognize stress triggers, read team morale, and respond thoughtfully under pressure.',
    importance: 'Builds psychological safety and long-term career sustainability.',
    resources: [{ title: 'Empathy & Regulation in High-Pressure Sprints', format: 'Reflection', note: 'Pause before reacting' }],
    learningPath: ['Notice emotional triggers', 'Check in on teammate workload', 'Practice calm feedback'],
    exerciseTitle: 'Supporting an Overwhelmed Teammate',
    exerciseScenario: 'A normally reliable teammate misses two deadlines and seems visibly stressed before a sprint review.',
    exercisePrompt: 'Describe how you would open a supportive 1-on-1 conversation and rebalance short-term deliverables.',
  },
];

export const LEADERSHIP_CATALOG: SkillModuleItem[] = [
  {
    id: 'ld-influence',
    name: 'Leadership Without Formal Authority',
    dimension: 'Leadership',
    category: 'Team Influence',
    summary: 'Build alignment, earn peer credibility, and unblock university project groups without managerial rank or titles.',
    importance: 'In student labs, robotics clubs, and early engineering jobs, nobody gives you formal power to order teammates around—effective leadership comes from clarity, preparation, and trust.',
    resources: [
      { title: 'Leadership Without Formal Authority — Course Handout', format: 'Course Handout (PDF)', note: 'Full printable lesson summary, university group example, checklist & flashcards' },
      { title: 'One-Way-Door vs Two-Way-Door Decision Matrix', format: 'Framework', note: 'Match how much debate a team needs to how hard a choice is to reverse' },
    ],
    learningPath: [
      'Frame the shared mission and constraints clearly for the whole group',
      'Distinguish one-way-door decisions from two-way-door decisions before debating',
      'Build peer accountability without ordering teammates around',
      'Unblock silent or stalled group members through private curiosity',
    ],
    lessonOverview:
      'In university engineering projects, everyone is usually at the same student level. Nobody can grade teammates or force them to attend meetings. Leading without formal authority means helping the group move forward through shared clarity, calm preparation, and helpful follow-through rather than trying to act like a boss.',
    lessonSections: [
      {
        heading: '1. Why Influence Beats Rank in Student Teams',
        explanation:
          'When one teammate acts bossy ("You must finish by tonight"), others pull back or stop communicating. Instead, peers follow the student who makes teamwork easier: summarizing decisions in writing, spotting missing connections early, and asking what teammates need to succeed.',
        keyTakeaway: 'People cooperate when you reduce confusion and support shared progress—not when you issue commands.',
      },
      {
        heading: '2. Frame the Mission and Constraints First',
        explanation:
          'Many student team arguments happen because members picture different goals. Before debating code or hardware details, write down three facts in plain language: (1) what exact working demo is needed by presentation day, (2) which constraints cannot move (deadline, budget, hardware port), and (3) who owns each shared handoff.',
        keyTakeaway: 'Clear boundaries stop circular arguments before they drain team energy.',
      },
      {
        heading: '3. Teach the Rule: One-Way-Door vs Two-Way-Door Decisions',
        explanation:
          'A one-way-door decision is difficult or expensive to reverse once made, so the whole group must slow down, review evidence, and agree carefully (example: locking the shared JSON sensor packet format across firmware and web teams 3 weeks before demo). A two-way-door decision is easy and cheap to reverse later, so the team can test an idea quickly and adjust if needed (example: picking chart colors or renaming a local helper file).',
        keyTakeaway: 'Save deep team alignment for one-way doors; keep two-way doors fast and low-stress.',
      },
      {
        heading: '4. Create Peer Accountability Without Being Bossy',
        explanation:
          'Instead of chasing people in public group chats, connect tasks to shared milestones ("Our dashboard needs a sample sensor reading by Thursday so Friday integration testing works—what support do you need to test it?"). When a teammate goes quiet, send a respectful 1-on-1 message focused on unblocking rather than blaming.',
        keyTakeaway: 'Link expectations to the shared demo and check in privately when blockers appear.',
      },
    ],
    universityExample: {
      title: 'University Project Group Example: The Stalled Smart-Grid Capstone',
      situation:
        'Midway through a semester Smart-Grid course project, a 5-student group had no assigned team leader. Weekly meetings dragged on for an hour with no decisions, firmware and dashboard students kept changing sensor field names, and two members stopped replying in chat.',
      application:
        'One student stepped up without formal authority by doing three things: (1) messaging the two quiet teammates privately to ask which piece felt unclear, uncovering an environment setup bug; (2) writing a 1-page "Mission & Interface Agreement" listing the 5 fixed JSON sensor keys (a one-way-door contract) while leaving UI styling flexible (a two-way door); and (3) hosting a focused 15-minute pairing session so the team tested one end-to-end reading live.',
    },
    handoutUrl: '/guides/leadership-without-formal-authority-handout.pdf',
    handoutFileName: 'engishape-leadership-without-formal-authority-handout.pdf',
    handoutLabel: 'Open / Download Course Handout (PDF)',
    exerciseTitle: 'Stepping Up in an Unorganized Project Group',
    exerciseScenario:
      'Three weeks before your final engineering presentation, your 5-person university group has missed two weekly check-ins. Meetings run off-topic, teammates keep rewriting each other’s files without agreeing on interfaces, and two members stopped participating actively.',
    exercisePrompt:
      'Using the lesson concepts above (framing mission & constraints, one-way vs two-way door decisions, and peer accountability without rank), write the concrete steps you would take over the next 48 hours to align the team.',
    exerciseHint:
      'Start with two steps: (1) privately check in with the silent members to find out what is blocking them without public blame, and (2) write a short 3-part Mission & Constraints note separating reversible choices (two-way doors) from shared contracts that must freeze (one-way doors).',
    sampleAnswer:
      '1. Private 1-on-1 Check-Ins (Today): Message both quiet teammates directly without blaming ("Hey, want to make sure our integration stays light before finals—which part feels tricky or unclear right now?"). Offer a 15-minute pairing session if an environment or spec blocker stopped them.\n2. Frame Mission & Constraints (Written Summary): Share a short 5-line note in the group chat defining the exact minimum working demo required in 3 weeks, fixed hardware/API constraints, and one clear owner per subsystem.\n3. Separate One-Way vs Two-Way Doors (20-Minute Sync): Agree together on the one-way-door decision that must freeze immediately (the shared data schema/interface between modules) while letting teammates make two-way-door choices (button styling, internal helpers) independently without waiting for group votes.',
    selfAssessmentChecklist: [
      'Checked in privately with silent teammates before raising issues in public',
      'Framed clear mission scope, deadline, and shared interface constraints in writing',
      'Distinguished one-way-door decisions (shared contracts) from two-way-door choices',
      'Used supportive, non-authoritarian phrasing focused on unblocking the demo',
    ],
    moduleFlashcards: [
      {
        id: 'mod-ld-inf-1',
        front: 'What is the difference between a one-way-door decision and a two-way-door decision?',
        back: 'A one-way-door decision is difficult or expensive to reverse, so it needs careful consideration. A two-way-door decision is easier to reverse, so the team can test it and adjust.',
        example: 'One-way door: Locking the shared hardware-to-cloud packet schema across a 5-person capstone group 3 weeks before grading. Two-way door: Testing a new chart layout or renaming a local variable inside your own file.',
      },
      {
        id: 'mod-ld-inf-2',
        front: 'How do you frame the mission and constraints for a confused university project group?',
        back: 'Write down three simple answers in one shared place: what the working demo must achieve by the deadline, which technical limits or interfaces cannot break, and who owns each handoff.',
        example: 'Example: "By May 18 demo: live temperature reading must update every 2s over MQTT using the 4 agreed JSON keys (Owner: Youssef for ESP32, Salma for UI)."',
      },
      {
        id: 'mod-ld-inf-3',
        front: 'Why is private 1-on-1 curiosity better than calling out a teammate in the group chat?',
        back: 'Public criticism triggers defensiveness and silence, while a private question uncovers real technical blockers, unclear specs, or schedule stress you can actually help solve.',
        example: 'Example: Asking "Want to spend 15 mins looking at the sensor library error together?" instead of posting "@Ali why haven’t you pushed anything all week?"',
      },
    ],
    moduleQuiz: [
      {
        id: 'mod-qz-inf-1',
        prompt: 'During a semester project, two teammates want to debate dashboard chart colors for 45 minutes while the shared microcontroller-to-API data format is still undefined. Using lesson principles, how should you guide the group?',
        options: [
          'Let them vote on chart colors for another hour so nobody feels left out.',
          'Point out that chart colors are a reversible two-way-door decision to test later, and focus the next 15 minutes on locking the shared data format (one-way door).',
          'Tell both teammates to stop talking and assign tasks by seniority.',
        ],
        correctIndex: 1,
        explanation:
          'Shared module interfaces are one-way-door decisions that block the entire group if left vague, whereas visual styling is a reversible two-way-door choice that should not stall integration.',
      },
      {
        id: 'mod-qz-inf-2',
        prompt: 'A member of your university project team has missed two meetings and pushed zero commits. You have no formal authority over them. What is the strongest first action?',
        options: [
          'Post a complaint in the group channel tagging the professor immediately.',
          'Ignore their section completely until demo morning.',
          'Send a respectful 1-on-1 message asking what feels unclear or blocking their task, then help break it into a small next step.',
        ],
        correctIndex: 2,
        explanation:
          'Peer leaders create accountability through supportive private check-ins and clear next milestones rather than public shaming or avoidance.',
      },
      {
        id: 'mod-qz-inf-3',
        prompt: 'Which example best illustrates a one-way-door decision in a student engineering team?',
        options: [
          'Changing the font size on the presentation title slide.',
          'Choosing the physical pinout and wire protocol for a custom PCB before sending it to fabrication.',
          'Switching between two equivalent sorting utilities inside one private script.',
        ],
        correctIndex: 1,
        explanation:
          'Once a custom PCB is fabricated with a specific pinout and protocol, reversing it requires costly hardware rework and weeks of delay—making it a true one-way-door decision.',
      },
    ],
  },
  {
    id: 'ld-vision',
    name: 'Frame the Mission and Constraints (Strategic Decision Framing)',
    dimension: 'Leadership',
    category: 'Strategic Direction',
    summary: 'Align teams around clear technical direction, non-negotiable constraints, and reversible vs irreversible choices.',
    importance: 'Prevents endless circular debates while protecting architectural boundaries that are expensive to change late in a project.',
    resources: [
      { title: 'Framing Mission, Constraints & Two-Way vs One-Way Doors', format: 'Course Handout (PDF)', note: 'Step-by-step university project alignment sheet' },
      { title: 'Architecture Decision Record (ADR) Mini-Template', format: 'Template', note: 'Capture context, options, and trade-offs in 10 lines' },
    ],
    learningPath: [
      'Frame the mission outcome and hard constraints clearly',
      'Classify decision reversibility (one-way vs two-way doors)',
      'Record key interface agreements in short written notes',
    ],
    lessonOverview:
      'Framing the mission and constraints is the fastest way to turn a scattered engineering discussion into focused execution. Before teammates propose solutions, everyone must share the exact same picture of what success looks like and what limits cannot be violated.',
    lessonSections: [
      {
        heading: '1. What "Frame the Mission and Constraints" Means',
        explanation:
          'When people jump straight into solutions ("Let’s use Redis!" vs "Let’s rebuild the API!"), debates become personal. Framing means pausing for 5 minutes to state: (A) Mission: what problem must be solved by our deadline, and (B) Constraints: fixed boundaries such as time left, budget, hardware limits, and external dependencies.',
        keyTakeaway: 'Write down the mission and fixed limits first so options are judged against reality, not opinion.',
      },
      {
        heading: '2. Applying One-Way vs Two-Way Doors to Scope Debates',
        explanation:
          'Once constraints are clear, ask: "If we pick Option A and regret it next week, how hard is it to undo?" If reversing costs days of rework across teammates (a one-way-door decision), write a quick pros/cons table together. If it takes 20 minutes to swap later (a two-way-door decision), pick one and keep moving.',
        keyTakeaway: 'Reversibility determines how carefully a team needs to deliberate.',
      },
    ],
    universityExample: {
      title: 'University Project Group Example: Architecture Freeze 3 Weeks Before Jury',
      situation:
        'Three weeks before final system testing, the cloud team wanted to rewrite the entire telemetry database schema for slightly faster analytics, while the firmware team feared breaking working live uploads.',
      application:
        'A student framed the mission and constraints visibly: "Mission: reliable live sensor demo in 21 days. Constraint: zero regressions on working hardware uploads." That showed rewriting the shared ingestion schema was a high-risk one-way-door choice, while optimizing read queries behind an internal view was a safe two-way door.',
    },
    handoutUrl: '/guides/leadership-without-formal-authority-handout.pdf',
    handoutFileName: 'engishape-leadership-without-formal-authority-handout.pdf',
    handoutLabel: 'Download Course Handout (PDF)',
    exerciseTitle: 'Architecture Freeze Before Capstone Integration',
    exerciseScenario:
      'Two sub-teams disagree on refactoring the shared data layer 3 weeks before final capstone system testing.',
    exercisePrompt:
      'Write how you would frame the mission, list the hard project constraints, and classify whether changing the shared data layer right now is a one-way-door or two-way-door decision.',
    exerciseHint:
      'Remind both sub-teams of the 3-week deadline and ask whether internal query improvements can stay behind the existing API contract instead of rewriting shared interfaces.',
    sampleAnswer:
      'Mission Frame: Deliver a stable end-to-end system demo to the jury in 21 days.\nConstraints: Limited debugging hours left across both sub-teams; firmware already streams valid packets.\nDecision Classification: Changing the shared ingestion API contract right now is a high-risk one-way-door decision because every client depends on it. Keep the shared external API frozen, and let the data team run internal performance tweaks behind an adapter (a safe two-way-door improvement).',
    selfAssessmentChecklist: [
      'Explicitly defined mission target and fixed timeline/resource constraints',
      'Classified the refactor risk using one-way vs two-way door reasoning',
      'Protected integration stability while allowing safe localized improvements',
    ],
  },
  {
    id: 'ld-conflict',
    name: 'Conflict Resolution & Difficult Conversations',
    dimension: 'Leadership',
    category: 'People Leadership',
    summary: 'De-escalate technical friction and guide strong personalities back to shared empirical criteria.',
    importance: 'Healthy disagreement improves architectures only when leaders keep critique anchored to evidence rather than ego.',
    resources: [{ title: 'Objective Criteria Feedback Method', format: 'Guide', note: 'Critique artifacts and metrics, never ego' }],
    learningPath: ['Listen to both perspectives fully', 'Anchor debate on shared SLA/goals', 'Propose a time-boxed tie-breaker experiment'],
    lessonOverview:
      'Technical disagreements happen in every strong engineering group. Conflict becomes destructive only when teammates defend pride instead of comparing solutions against concrete engineering requirements.',
    lessonSections: [
      {
        heading: '1. Separate People From Technical Artifacts',
        explanation:
          'Never frame a debate as "Your idea vs my idea." Place both designs side-by-side on a whiteboard against shared project metrics: latency, team familiarity, build hours remaining, and reliability.',
        keyTakeaway: 'When criteria judge the options objectively, nobody loses face.',
      },
      {
        heading: '2. Use a Time-Boxed Tie-Breaker Experiment',
        explanation:
          'If two options still look close after 20 minutes, stop debating hypothetically and run a 2-hour proof-of-concept benchmark with a pre-agreed pass threshold.',
        keyTakeaway: 'Measured test data settles arguments faster than endless meetings.',
      },
    ],
    universityExample: {
      title: 'University Project Group Example: SQL vs NoSQL Deadlock',
      situation:
        'Two senior teammates argued for 4 days over PostgreSQL vs MongoDB for a student campus app, stalling API development completely.',
      application:
        'You structured a 20-minute comparison table scoring consistency needs, relational joins (courses/bookings), and team SQL familiarity. Scoring made the fit transparent and let everyone move forward.',
    },
    handoutUrl: '/guides/leadership-decision-cases.pdf',
    handoutFileName: 'engishape-leadership-casebook.pdf',
    handoutLabel: 'Download Leadership Casebook (PDF)',
    exerciseTitle: 'Resolving SQL vs NoSQL Team Deadlock',
    exerciseScenario: 'Two senior teammates refuse to compromise on storage architecture, stalling API work for 4 days.',
    exercisePrompt: 'Write your 20-minute facilitation agenda to break the deadlock objectively.',
    exerciseHint: 'Include 5 mins listening to each side steel-man the requirements, 10 mins scoring both DBs on concrete project criteria, and 5 mins locking the decision.',
    sampleAnswer:
      '0–5 min: List shared app requirements (relational joins, transactional integrity, remaining build weeks).\n5–12 min: Let each advocate state the strongest benefit AND biggest risk of their choice.\n12–17 min: Score PostgreSQL vs MongoDB 1–5 against those project criteria.\n17–20 min: Commit to the winning option in a brief written ADR and assign the first endpoint.',
    selfAssessmentChecklist: [
      'Gave both sides fair space to explain technical reasoning',
      'Anchored the final decision on measurable project requirements',
      'Included clear written follow-through so work resumes immediately',
    ],
  },
  {
    id: 'ld-ethics',
    name: 'Ethical Engineering & Safety Leadership',
    dimension: 'Leadership',
    category: 'Integrity & Responsibility',
    summary: 'Defend testing standards, honest data reporting, and user safety when facing schedule pressure.',
    importance: 'Public safety and professional trust depend on engineers who refuse silent shortcuts.',
    resources: [{ title: 'Engineering Safety Escalation Protocol', format: 'Case Guide', note: 'Present quantified risk + safe options' }],
    learningPath: ['Quantify failure severity clearly', 'Document untested edge cases honestly', 'Propose fast verification alternatives'],
    lessonOverview:
      'Real leadership sometimes means saying "Not safe yet" even when a client, professor, or sponsor wants fast results. Integrity means explaining exact physical risks calmly and proposing a fast, concrete verification path.',
    lessonSections: [
      {
        heading: '1. Never Say "No" Without Quantified Evidence & a Safe Option',
        explanation:
          'Saying "We just aren’t ready" sounds like an excuse. Instead state the exact failure physics (e.g., thermal derating above 40°C ambient) alongside an immediate action plan (e.g., 24-hour thermal chamber soak test or capped bench demo).',
        keyTakeaway: 'Pair firm safety boundaries with constructive verification timelines.',
      },
    ],
    universityExample: {
      title: 'University Project Group Example: Skipping Battery Thermal Testing',
      situation: 'An industry mentor asked to showcase a lithium-powered prototype outdoors before 40°C temperature soak tests completed.',
      application:
        'The student team presented measured heat curves, declined unverified outdoor operation, and offered an indoor bench demo within verified limits while running overnight thermal logging.',
    },
    handoutUrl: '/guides/leadership-decision-cases.pdf',
    handoutFileName: 'engishape-leadership-casebook.pdf',
    handoutLabel: 'Download Leadership Casebook (PDF)',
    exerciseTitle: 'Refusing to Ship Untested Thermal Margins',
    exerciseScenario: 'A sponsor urges immediate field deployment before 40°C ambient soak testing completes.',
    exercisePrompt: 'Draft your escalation memo protecting safety while proposing a fast validation path.',
    exerciseHint: 'Lead with bottom-line safety risk, specify exact unverified operating bounds, and propose an overnight or controlled bench alternative.',
    sampleAnswer:
      'Subject: Safety Gate Required Before 40°C Field Deployment — Verification Plan\n\nSummary: Current power electronics are verified up to 28°C lab ambient; shipping to >40°C field enclosures without thermal soak validation risks regulator shutdown or battery swelling. Proposal: (1) Demonstrate full functionality in controlled <28°C bench mode tomorrow as scheduled; (2) Complete an overnight 12-hour thermal chamber test with logged thermocouple telemetry before approving unconditional field release.',
    selfAssessmentChecklist: [
      'Quantified the technical/safety risk rather than making vague claims',
      'Refused unsafe release firmly while offering a constructive fast test path',
    ],
  },
  {
    id: 'ld-negotiation',
    name: 'Principled Stakeholder Negotiation',
    dimension: 'Leadership',
    category: 'Stakeholder Alignment',
    summary: 'Negotiate realistic scope, timelines, and resources using mutual-gain options and BATNA.',
    importance: 'Protects engineering quality and prevents burnout under over-ambitious stakeholder requests.',
    resources: [{ title: 'Interest-Based Negotiation & BATNA', format: 'Playbook', note: 'Separate underlying interests from rigid positions' }],
    learningPath: ['Uncover stakeholder priority drivers', 'Prepare capacity evidence', 'Offer tiered delivery options'],
    lessonOverview:
      'Principled negotiation solves scope overload without hostility. Instead of arguing yes/no over a huge wish list, uncover what outcome the sponsor cares most about and offer clean tiered options grounded in real team capacity.',
    lessonSections: [
      {
        heading: '1. Know Your Capacity Evidence & BATNA',
        explanation:
          'Calculate realistic engineering hours left. Knowing your Best Alternative To a Negotiated Agreement (e.g., delivering 2 fully tested core features cleanly) prevents saying "yes" to 5 broken features out of social pressure.',
        keyTakeaway: 'Offer tiered scope packages (v1 Core vs v1.1 Stretch) rather than sacrificing testing.',
      },
    ],
    universityExample: {
      title: 'University Project Group Example: 5 Features in 8 Weeks',
      situation: 'An industry supervisor requested 5 complex dashboard modules during an 8-week part-time student sprint.',
      application:
        'You showed sprint hour estimates and offered Tier A (2 core tested modules ready for live pilot) vs Tier B (analytics export moved to Phase 2). The supervisor gladly prioritized the 2 core workflows.',
    },
    handoutUrl: '/guides/leadership-decision-cases.pdf',
    handoutFileName: 'engishape-leadership-casebook.pdf',
    handoutLabel: 'Download Leadership Casebook (PDF)',
    exerciseTitle: 'Negotiating Realistic Capstone Deliverables',
    exerciseScenario: 'An industry mentor requests 5 production features in 8 weeks while your team has capacity for 2 tested features.',
    exercisePrompt: 'Outline your principled negotiation options preserving quality.',
    exerciseHint: 'Ask which 2 of the 5 capabilities unlock immediate pilot value, show capacity math clearly, and place the remaining 3 in a post-defense roadmap.',
    sampleAnswer:
      '1. Clarify Stakeholder Interest: Ask which 2 workflows must succeed on demo day for real operational value.\n2. Present Capacity Math: Show realistic team hours (~2 tested features within 8 weeks without skipping validation).\n3. Tiered Proposal: Deliver Core Package (2 production-tested features + documentation) by Week 8, and hand off clean design specs for Features 3–5 as Phase 2.',
    selfAssessmentChecklist: [
      'Protected testing quality instead of cramming unfinished features',
      'Offered constructive tiered alternatives aligned to stakeholder priorities',
    ],
  },
  {
    id: 'ld-coaching',
    name: 'Peer Coaching & Team Resilience',
    dimension: 'Leadership',
    category: 'Team Culture',
    summary: 'Run blameless post-mortems, mentor junior teammates, and sustain morale across intense sprints.',
    importance: 'Teams learn fastest when failures are diagnosed systemically rather than hidden out of fear.',
    resources: [{ title: 'Blameless Post-Mortem Template', format: 'Template', note: 'Timeline -> Root Causes -> Guardrails' }],
    learningPath: ['Focus post-mortems on system gaps', 'Pair junior members on real tasks', 'Maintain psychological safety'],
    lessonOverview:
      'When a live demo crashes or a bug slips into production, blaming a teammate makes people hide mistakes next time. A blameless post-mortem examines what process or check failed—and puts technical guardrails in place.',
    lessonSections: [
      {
        heading: '1. How to Run a Blameless 30-Minute Post-Mortem',
        explanation:
          'Walk through a factual timeline without accusing anyone, identify missing safety checks (like no staging check or unclear `.env` instructions), and assign concrete automated guardrails.',
        keyTakeaway: 'Fix the process and tooling, never punish good-faith mistakes.',
      },
    ],
    universityExample: {
      title: 'University Project Group Example: Live Club Demo Crash',
      situation: 'A teammate pushed an untested config change 10 minutes before a robotics club showcase, crashing the dashboard.',
      application:
        'Instead of blaming them, the group ran a 25-minute blameless review and added a protected `demo` git branch plus a 5-minute pre-talk checklist.',
    },
    handoutUrl: '/guides/leadership-decision-cases.pdf',
    handoutFileName: 'engishape-leadership-casebook.pdf',
    handoutLabel: 'Download Leadership Casebook (PDF)',
    exerciseTitle: 'Post-Mortem After a Demo Crash',
    exerciseScenario: 'A bad config push broke your live club demo in front of faculty reviewers because one member skipped staging tests.',
    exercisePrompt: 'Design a blameless 30-minute retrospective agenda and 2 technical guardrails.',
    exerciseHint: 'Divide the 30 minutes into: Safety Reset & Timeline -> Missing Process Gaps -> 2 Technical Guardrails (branch protection / pre-demo freeze).',
    sampleAnswer:
      'Agenda (30 min): 5m Blameless framing & factual timeline; 10m Root causes (why was pushing directly to main right before demo possible?); 10m Agree on 2 guardrails; 5m Owners & close.\nGuardrails: (1) Freeze main 12 hours before demos using a tagged release branch; (2) Require passing smoke tests before merge.',
    selfAssessmentChecklist: [
      'Avoided blaming an individual teammate',
      'Included 2 concrete technical or workflow guardrails to prevent recurrence',
    ],
  },
];

export const MANAGEMENT_CATALOG: SkillModuleItem[] = [
  {
    id: 'mg-pm',
    name: 'Project Management & Work Breakdown (WBS)',
    dimension: 'Management',
    category: 'Project Planning',
    summary: 'Decompose complex builds into WBS packages, critical paths, dependencies, and realistic schedule buffers.',
    importance: 'Bridges engineering ambition with reliable on-time delivery.',
    resources: [{ title: 'Work Breakdown Structure (WBS) & Critical Path', format: 'Guide', note: 'Break tasks into 4–24 hour verifiable packages' }],
    learningPath: ['Define explicit deliverables & DoD', 'Map serial critical-path tasks', 'Protect 15–20% integration buffer'],
    exerciseTitle: 'Controlling Scope Creep Before Freeze',
    exerciseScenario: 'A stakeholder asks to add wireless OTA firmware updates 2 weeks before hardware freeze, putting core stability testing at risk.',
    exercisePrompt: 'Write your structured change-control assessment showing schedule, risk, and phased alternatives.',
  },
  {
    id: 'mg-agile',
    name: 'Agile Execution & Sprint Planning',
    dimension: 'Management',
    category: 'Delivery Cadence',
    summary: 'Manage product backlogs, sprint capacity, Definition of Done, and velocity tracking cleanly.',
    importance: 'Industry standard across modern software, product, and embedded delivery teams.',
    resources: [{ title: 'Sprint Capacity & Definition of Done Checklist', format: 'Checklist', note: 'Tests and docs belong inside Done' }],
    learningPath: ['Size tickets realistically', 'Protect sprint focus from mid-sprint churn', 'Track carry-over root causes'],
    exerciseTitle: 'Fixing 40% Recurring Sprint Carry-Over',
    exerciseScenario: 'Your 5-person team missed 40% of committed sprint points for three consecutive iterations.',
    exercisePrompt: 'Diagnose 3 probable planning failures and specify concrete adjustments for Sprint 4.',
  },
  {
    id: 'mg-coordination',
    name: 'RACI Ownership & Cross-Team Coordination',
    dimension: 'Management',
    category: 'Team Operations',
    summary: 'Eliminate ambiguity across mechanical, electrical, firmware, and software streams using RACI.',
    importance: 'Unclear accountability causes missed deadlines even when every teammate works hard.',
    resources: [{ title: 'RACI Matrix Template for Engineering Teams', format: 'Template', note: 'Exactly one Accountable owner per deliverable' }],
    learningPath: ['Assign single Accountable owners', 'Define interface freeze milestones', 'Run crisp 15-minute standups'],
    exerciseTitle: 'Coordinating Robotics Sub-Teams',
    exerciseScenario: 'Mechanical, embedded, and dashboard sub-teams keep blocking one another on mismatched specs.',
    exercisePrompt: 'Build a RACI snapshot and weekly handoff cadence for core integration deliverables.',
  },
  {
    id: 'mg-risk',
    name: 'Risk Register & FMEA Control',
    dimension: 'Management',
    category: 'Governance & Quality',
    summary: 'Quantify Likelihood x Impact across schedule, supply chain, and technical failure modes.',
    importance: 'Catches single points of failure weeks before prototype demos or field trials.',
    resources: [{ title: 'Engineering Risk Register & Triggers', format: 'Template', note: 'Owner + Prevention + Trigger + Fallback' }],
    learningPath: ['Run pre-mortem brainstorming', 'Score Likelihood x Severity', 'Assign observable fallback triggers'],
    exerciseTitle: 'Field Prototype Deployment Risk Register',
    exerciseScenario: 'You are deploying battery-powered sensor nodes at a remote agricultural partner site.',
    exercisePrompt: 'Draft a 3-row risk register covering hardware, connectivity, and safety.',
  },
  {
    id: 'mg-budget',
    name: 'Resource Allocation & Budget Control',
    dimension: 'Management',
    category: 'Operations & Finance',
    summary: 'Balance engineering hours, cloud quotas, procurement lead times, and BOM costs with contingency reserves.',
    importance: 'A single unbuffered stockout or burned component can halt testing for weeks.',
    resources: [{ title: 'BOM & Contingency Budget Sheet', format: 'Guide', note: 'Hold 15–20% contingency for rework' }],
    learningPath: ['Track committed vs actual spend', 'Audit long-lead parts early', 'Rebalance capacity weekly'],
    exerciseTitle: 'Rebalancing an Over-Budget Prototype',
    exerciseScenario: 'At 50% completion, two damaged motor drivers pushed spend to 75% of total hardware budget.',
    exercisePrompt: 'Explain how you would re-baseline remaining BOM items and preserve core functionality.',
  },
  {
    id: 'mg-innovation',
    name: 'Stage-Gate & Business Value Management',
    dimension: 'Management',
    category: 'Product & ROI',
    summary: 'Evaluate R&D spikes with kill/pivot criteria and quantify engineering work in ROI terms.',
    importance: 'Ensures engineering hours solve verified operational or customer bottlenecks.',
    resources: [{ title: 'Stage-Gate & Engineering ROI Calculator', format: 'Framework', note: 'Payback period & validation gates' }],
    learningPath: ['Test riskiest assumption in a short spike', 'Quantify cost vs operational savings', 'Document kill/go criteria upfront'],
    exerciseTitle: '2-Week Edge Vision R&D Spike',
    exerciseScenario: 'Your manager wants to know whether edge cameras can replace ultrasonic sensors without slowing conveyor throughput.',
    exercisePrompt: 'Define the 2-week spike scope, pass/fail thresholds, and ROI decision rule.',
  },
];

export interface ProblemChallenge {
  id: string;
  category:
    | 'Technical problems'
    | 'Logical reasoning'
    | 'Team management'
    | 'Leadership scenarios'
    | 'Business cases'
    | 'Communication challenges';
  difficulty: 'Foundational' | 'Intermediate' | 'Advanced';
  title: string;
  conceptLesson: {
    title: string;
    explanation: string;
    example: string;
  };
  description: string;
  instructions: string[];
  hints: string[];
  solutionExplanation: string;
  verificationChecklist: string[];
}

export const PROBLEM_SOLVING_CHALLENGES: ProblemChallenge[] = [
  {
    id: 'ps-tech-1',
    category: 'Technical problems',
    difficulty: 'Intermediate',
    title: 'Intermittent Latency Spike in IoT Gateway',
    conceptLesson: {
      title: 'Diagnosing Periodic Stalls & Decoupling Priority Queues',
      explanation:
        'When a system stalls at an exact repeating interval (like every 30 minutes), look for scheduled blocking work (log rotation, flash fsync, garbage collection, TLS renegotiation) rather than random noise. Never let bulk historical data share the same blocking queue as urgent safety alerts.',
      example:
        'University robotics lab example: Logging camera frames straight to a slow SD card paused motor stop commands every 60 seconds until students moved safety alerts to an isolated high-priority buffer.',
    },
    description:
      'An industrial gateway aggregates 40 sensors at 10 Hz over Wi-Fi. Every 30 minutes, message latency jumps from 18 ms to 4,200 ms for ~12 seconds, causing control alerts to arrive stale.',
    instructions: [
      'List 3 plausible root causes across network, memory/GC, or local storage flush.',
      'Propose a diagnostic experiment to isolate the culprit without taking the plant offline.',
      'Suggest one architectural safeguard so safety alerts never wait behind bulk logs.',
    ],
    hints: [
      'Notice the strict 30-minute periodicity (~1800s): periodic timers, cron jobs, flash log rotation/fsync, DHCP lease renewals, or heap compaction often fire on fixed intervals.',
      'Separate urgent control-plane telemetry from best-effort bulk history using priority queues or separate MQTT topics/connections so head-of-line blocking cannot delay alerts.',
    ],
    solutionExplanation:
      'Periodic 4.2-second stalls every 30 minutes strongly point to synchronous blocking tasks such as SQLite/SD-card fsync flushes, TLS session renegotiation, full garbage-collection pauses, or Wi-Fi background channel scans. Diagnose non-invasively by correlating monotonic timestamps across queue depth, heap allocation, and I/O wait telemetry. Architecturally, place safety alerts on a dedicated high-priority ring buffer and dedicated socket/QoS channel with bounded timeouts while rate-limiting bulk telemetry uploads asynchronously.',
    verificationChecklist: [
      'Identified at least one periodic blocking mechanism (storage flush, GC, network scan/lease)',
      'Proposed correlation logging without shutting down production traffic',
      'Decoupled priority safety alerts from bulk telemetry queues',
    ],
  },
  {
    id: 'ps-logic-1',
    category: 'Logical reasoning',
    difficulty: 'Foundational',
    title: 'Sensor Calibration Fault Isolation',
    conceptLesson: {
      title: 'Change History Weighting vs Common-Mode Failures',
      explanation:
        'When redundant instruments disagree, look first at what changed most recently (swapped parts, firmware updates, calibration offsets). At the same time, never assume two matching readings are automatically safe if both share a physical branch or power supply.',
      example:
        'Lab example: Two voltage sensors on the same noisy 5V rail agreed at 4.1V while a battery-backed unit read 5.0V—the rail sagged, fooling naive majority voting.',
    },
    description:
      'Three redundant pressure sensors (A, B, C) monitor a hydraulic manifold. Currently A reads 120 bar, B reads 121 bar, and C reads 94 bar. Yesterday, C was swapped with a spare unit whose firmware multiplier had not been verified.',
    instructions: [
      'Explain your logical deduction steps before concluding which sensor is faulty.',
      'Identify one scenario where majority voting (A & B agree) could still mislead an engineer.',
      'State the verification check you would perform before trusting the manifold.',
    ],
    hints: [
      'Compare historical continuity: A and B remained physically untouched and agree within ±1 bar sensor noise, whereas C changed hardware yesterday with unverified calibration constants.',
      'Consider common-mode failures: what if A and B share the same clogged pressure tap, frozen manifold branch, or faulty 24V reference rail?',
    ],
    solutionExplanation:
      'First apply Bayesian/evidence weighting: A and B track closely within normal tolerance (120 vs 121 bar) while C was recently replaced without calibration verification—making C the primary suspect (e.g., bar-vs-psi scaling or wrong mA/V offset). However, 2-of-3 voting alone can fail under common-mode drift if A and B sit on the same fouled manifold port or share an uncalibrated excitation voltage. Always cross-check against a calibrated mechanical reference gauge at zero and operating pressure and verify firmware scaling registers before clearing the alarm.',
    verificationChecklist: [
      'Noted recent maintenance intervention and calibration multiplier clue on C',
      'Explained a common-mode failure where 2-of-3 voting can be wrong',
      'Specified physical zero-check / reference gauge verification',
    ],
  },
  {
    id: 'ps-team-1',
    category: 'Team management',
    difficulty: 'Intermediate',
    title: 'Silent Bottleneck Before Sprint Demo',
    conceptLesson: {
      title: 'Unblocking Silent Teammates With Curiosity & Vertical Slicing',
      explanation:
        'Students rarely say "I am stuck" in public standups because they fear looking slow. A private 15-minute walk-through removes embarrassment, lets you slice the work into a smaller demo path, and protects the deadline.',
      example:
        'Capstone example: Pairing for 20 minutes uncovered an outdated Node package blocking a teammate for 3 days, letting the team finish the demo flow that afternoon.',
    },
    description:
      'With 48 hours left in a 2-week engineering sprint, you notice one teammate has not pushed code in 5 days and repeatedly says "almost done" during standup.',
    instructions: [
      'Describe how you would approach this teammate privately to uncover the real blocker.',
      'Outline how to de-risk the sprint demo cleanly without shaming them.',
      'Suggest one team process improvement to spot silent blockers earlier.',
    ],
    hints: [
      'Avoid public confrontation in standup—people often hide blockers due to embarrassment or scope confusion. Start 1-on-1 with curiosity ("What part feels trickiest right now?").',
      'For the 48-hour horizon, slice the work into a minimal demonstrable vertical path and pair-program or mock unstable dependencies while improving daily WIP/commit norms afterward.',
    ],
    solutionExplanation:
      'Hold an immediate private 15-minute check-in focused on unblocking rather than blame: ask to walk through the code/branch together to spot whether the issue is a hidden dependency, environment bug, or unclear requirement. Immediately freeze non-essential polish, slice out a working minimum path for the demo, and pair another teammate on integration tests. Long term, adopt smaller 1–2 day tickets, draft PRs by Day 2, and explicit "blocker/help needed" prompts during standups.',
    verificationChecklist: [
      'Chose private supportive 1-on-1 check-in over public blame',
      'Protected demo via scope slicing or pairing',
      'Proposed an upstream process fix (smaller tickets / early draft PRs)',
    ],
  },
  {
    id: 'ps-lead-1',
    category: 'Leadership scenarios',
    difficulty: 'Advanced',
    title: 'Safety Margin vs Client Launch Pressure',
    conceptLesson: {
      title: 'Upholding Verification Boundaries Under Schedule Pressure',
      explanation:
        'Saying no to an unsafe test is easiest when you avoid emotional pushback and instead present (1) the exact physical hazard of the untested condition, and (2) the fastest credible test or bounded demo option.',
      example:
        'Lab example: Proposing an overnight thermal log + cool bench demo satisfies an eager sponsor while keeping hardware within safe limits.',
    },
    description:
      'As student lead for an industry-sponsored prototype, your client asks to ship the pilot unit tomorrow. However, thermal soak testing above 40°C ambient has not been completed yet.',
    instructions: [
      'Articulate the ethical and engineering risks of shipping untested thermal boundaries.',
      'Draft your communication strategy proposing a fast, concrete verification window.',
      'Explain how you align your team around engineering integrity under pressure.',
    ],
    hints: [
      'Never frame safety solely as "we need more time"—quantify specific failure physics (derating, solder fatigue, battery thermal runaway, sensor drift) and offer a bounded test timeline.',
      'Prepare an actionable compromise: e.g., an accelerated 24-hour thermal chamber test or tightly capped operating envelope before unconditional release.',
    ],
    solutionExplanation:
      'Shipping unverified power or battery electronics above 40°C creates tangible hazards (component thermal derating, false shutdowns, or safety incidents) and invalidates engineering credibility. Communicate directly with the sponsor showing the exact failure risks alongside a constructive alternative: run an accelerated thermal soak test tonight with logged thermocouple curves, or deliver a bench demo within verified limits first. Internally, affirm to the team that verification gates protect both users and their professional integrity.',
    verificationChecklist: [
      'Identified concrete technical/safety consequences of skipping thermal soak testing',
      'Proposed a bounded verification window or controlled alternative instead of flat refusal',
      'Reinforced team commitment to verification standards',
    ],
  },
  {
    id: 'ps-biz-1',
    category: 'Business cases',
    difficulty: 'Intermediate',
    title: 'Pricing a Predictive Maintenance Retrofit',
    conceptLesson: {
      title: 'Value-Based Pricing vs Cost-Plus Pricing',
      explanation:
        'Engineering students often price products at Bill of Materials cost + 30%. Industrial buyers evaluate value: how much unplanned downtime or labor cost you save them per month—making a small recurring fee far easier to approve than high upfront CAPEX.',
      example:
        'Startup example: Charging $180/month for a $90 sensor kit that saves $1,800/month in motor downtime delivers a 10x buyer return while funding ongoing software support.',
    },
    description:
      'Your student venture built a $90 BOM vibration sensor node that saves mid-size factories an estimated $1,800/month in avoided downtime. Competitors charge $2,500 upfront with poor UX.',
    instructions: [
      'Propose a pricing model (hardware + recurring software or lease) and justify why it fits plant budgets.',
      'Identify the top 2 adoption objections a plant maintenance manager will raise.',
      'Define one 30-day pilot structure to prove ROI cleanly.',
    ],
    hints: [
      'Value-based pricing works far better than cost-plus ($90 BOM): if avoided downtime is ~$1,800/month, pricing near $150–$250/month per critical asset or $250 setup + $149/month delivers >7x customer ROI with low CAPEX friction.',
      'Plant managers worry primarily about installation downtime, false alarms creating extra maintenance work, and IT/OT network security.',
    ],
    solutionExplanation:
      'A hybrid Hardware-at-Cost + Monthly Analytics Subscription (e.g., $190 setup + $180/month per monitored motor) undercuts competitors’ $2,500 CAPEX barrier while creating healthy recurring gross margins (>75%) and fast CAC payback. Address key plant manager objections upfront: magnetic clip-on installation taking <15 minutes with zero machine stoppage, calibrated alert thresholds to prevent alert fatigue, and isolated cellular/read-only OT gateway telemetry. Structure a 30-day 3-motor paid or milestone-converted pilot tracking baseline vibration drift vs unplanned stoppages.',
    verificationChecklist: [
      'Anchored pricing to customer ROI rather than pure BOM markup',
      'Anticipated operational objections (false positives, install downtime, OT security)',
      'Specified measurable success criteria for a 30-day pilot',
    ],
  },
  {
    id: 'ps-comm-1',
    category: 'Communication challenges',
    difficulty: 'Foundational',
    title: 'Translating Technical Debt to an Executive Jury',
    conceptLesson: {
      title: 'Translating Engineering Risk Into Stakeholder Outcomes',
      explanation:
        'Non-technical reviewers do not fund "clean code" or "refactoring"—they fund reliability, lost-data prevention, and faster safe delivery later. Always convert internal bug names into user-facing consequences and measurable health targets.',
      example:
        'Pitch example: Instead of "fixing async mutex locks," say "preventing simultaneous form saves from silently dropping student submissions during demo week."',
    },
    description:
      'Your software architecture needs 2 weeks of refactoring to eliminate race conditions before adding new features, but non-technical judges only see "zero new screens".',
    instructions: [
      'Reframe "refactoring race conditions" into operational reliability and user trust terms.',
      'Give a 3-sentence pitch explaining why this investment accelerates future features.',
      'State one measurable reliability metric you will report after the 2 weeks.',
    ],
    hints: [
      'Avoid internal jargon ("race conditions", "mutexes", "clean code"); translate to lost transactions, corrupted student records, or stalled demos.',
      'Measurable reliability metrics include crash-free session rate, p95 response latency, or automated integration test coverage preventing regressions.',
    ],
    solutionExplanation:
      'Executives fund risk reduction and velocity, not abstract code tidiness. Reframe the problem as eliminating intermittent data-loss conflicts when two users update records simultaneously. Pitch in three crisp sentences: (1) Right now, simultaneous saves can silently overwrite data, creating reliability risk during live demos. (2) Spending two weeks locking down core transaction safety prevents emergency bug fixes from derailing upcoming milestones. (3) Afterward, we can ship new modules twice as fast on a stable foundation—and verify success by driving concurrent conflict errors to zero under load testing.',
    verificationChecklist: [
      'Translated jargon into tangible customer/business impact',
      'Included concise 3-sentence strategic pitch',
      'Defined a concrete post-refactor verification metric',
    ],
  },
];

export interface RoadmapStageDef {
  id: string;
  stageNumber: number;
  title: string;
  description: string;
  suggestedView: AppView;
  suggestedActionLabel: string;
}

export const ROADMAP_STAGES: RoadmapStageDef[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    title: 'Assess Your Current Skills',
    description: 'Audit your baseline technical, human, leadership, and management proficiencies honestly.',
    suggestedView: 'profile',
    suggestedActionLabel: 'Review My Skill Baseline',
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    title: 'Identify Priority Weaknesses',
    description: 'Spot the biggest gap holding back your engineering readiness or internship competitiveness.',
    suggestedView: 'development',
    suggestedActionLabel: 'Explore Development Gaps',
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    title: 'Define Concrete Objectives',
    description: 'Set measurable 2-to-4 week learning targets aligned to your major, year, and career goals.',
    suggestedView: 'roadmap',
    suggestedActionLabel: 'Customize Weekly Targets',
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    title: 'Complete Courses, Flashcards & Quizzes',
    description: 'Work through structured skill modules, flashcards, self-check quizzes, and research methodology lessons.',
    suggestedView: 'hard-skills',
    suggestedActionLabel: 'Open Hard Skills Lessons',
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    title: 'Apply Skills in Practical Labs & Writing Drafts',
    description: 'Solve structured case challenges and submit your own report/email/letter drafts for targeted AI feedback.',
    suggestedView: 'problem-solving',
    suggestedActionLabel: 'Open Problem Solving Lab',
  },
  {
    id: 'stage-6',
    stageNumber: 6,
    title: 'Evaluate Progress & Prepare Opportunities',
    description: 'Benchmark growth, review CV/interview checklists, and track internships, exchanges, and scholarships.',
    suggestedView: 'opportunities',
    suggestedActionLabel: 'Explore Global Opportunities',
  },
];

export const MODULE_LESSON_QUIZZES: Record<string, ModuleQuizItem[]> = {
  // Leadership
  'ld-influence': [
    {
      id: 'lq-ld-inf-1',
      prompt: 'In a university project group where nobody has formal authority, why do peers usually follow one student’s lead?',
      options: [
        'Because that student acts like a boss and assigns strict evening deadlines',
        'Because that student reduces confusion, writes down shared decisions, and asks what teammates need to progress',
        'Because that student completes every teammate’s tasks alone before meetings',
        'Because that student reports missing commits to the professor on day one',
      ],
      correctIndex: 1,
      explanation: 'Influence without rank comes from making teamwork easier—clarifying decisions, spotting dependencies early, and supporting shared progress rather than issuing commands.',
    },
    {
      id: 'lq-ld-inf-2',
      prompt: 'According to the lesson, what three facts should you write down first when framing the mission and constraints?',
      options: [
        'Every teammate’s GPA, preferred IDE, and personal hobbies',
        'The exact working demo needed by presentation day, unmovable constraints, and who owns each shared handoff',
        'A 20-page architecture specification before anyone starts prototyping',
      ],
      correctIndex: 1,
      explanation: 'Writing down the working demo goal, fixed limits (deadline/budget/interfaces), and handoff owners stops circular arguments before they drain team energy.',
    },
    {
      id: 'lq-ld-inf-3',
      prompt: 'Which choice in a student engineering project is a TWO-WAY-DOOR decision that the team can test and adjust quickly?',
      options: [
        'Freezing the shared JSON sensor packet schema between firmware and web teams',
        'Selecting the physical pinout for a custom PCB before sending it to fabrication',
        'Picking dashboard chart colors or renaming an internal helper file',
      ],
      correctIndex: 2,
      explanation: 'A two-way-door decision is easy and cheap to reverse later, so teams should test and adjust it quickly instead of holding long group debates.',
    },
    {
      id: 'lq-ld-inf-4',
      prompt: 'When a teammate goes quiet in the group chat, what does the lesson recommend doing first?',
      options: [
        'Send a respectful 1-on-1 message focused on uncovering blockers rather than blaming them publicly',
        'Tag them in the main group channel asking why they have not pushed anything all week',
        'Remove their name from the project slide deck without telling them',
      ],
      correctIndex: 0,
      explanation: 'Private 1-on-1 curiosity uncovers real technical blockers or unclear instructions without triggering public defensiveness.',
    },
  ],
  'ld-vision': [
    {
      id: 'lq-ld-vis-1',
      prompt: 'Why should a team frame the mission and constraints BEFORE debating technical tools (e.g., Redis vs SQL)?',
      options: [
        'So every option can be judged objectively against the deadline, budget, and hardware limits instead of personal preference',
        'So only the loudest teammate gets to propose a technical solution',
        'To avoid writing any engineering requirements until demo day',
      ],
      correctIndex: 0,
      explanation: 'Framing the target outcome and fixed limits turns personal solution debates into objective comparisons against project reality.',
    },
    {
      id: 'lq-ld-vis-2',
      prompt: 'In the Smart-Grid / capstone example, why was rewriting the shared telemetry ingestion schema 3 weeks before jury considered risky?',
      options: [
        'Because it was a reversible two-way-door styling tweak',
        'Because changing a shared schema every client depends on is a high-risk one-way-door decision late in the schedule',
        'Because database schemas never affect firmware or dashboard teams',
      ],
      correctIndex: 1,
      explanation: 'Changes that require rework across multiple sub-teams close to the deadline are expensive to reverse—making them one-way-door decisions that need strict protection.',
    },
    {
      id: 'lq-ld-vis-3',
      prompt: 'What key question helps you classify whether a proposed scope change is a one-way door or a two-way door?',
      options: [
        '"Who suggested this idea first?"',
        '"If we try Option A and regret it next week, how hard and costly is it to undo across the team?"',
        '"How trendy is this framework on social media?"',
      ],
      correctIndex: 1,
      explanation: 'Reversibility determines deliberation depth: expensive-to-undo choices need careful alignment, while easily reversible choices can be tested fast.',
    },
  ],
  'ld-conflict': [
    {
      id: 'lq-ld-con-1',
      prompt: 'What is the main principle for keeping technical disagreements constructive in a team?',
      options: [
        'Critique both designs against shared project metrics rather than turning it into "your idea vs my idea"',
        'Always adopt the design suggested by the oldest teammate',
        'Avoid discussing disagreements and let each sub-team build incompatible modules',
      ],
      correctIndex: 0,
      explanation: 'Comparing artifacts side-by-side against shared criteria (latency, familiarity, hours left) removes ego so nobody loses face.',
    },
    {
      id: 'lq-ld-con-2',
      prompt: 'If two technical designs still look evenly matched after 20 minutes of discussion, what does the lesson advise?',
      options: [
        'Keep debating in chat for three more days until one person gives up',
        'Run a short, time-boxed proof-of-concept benchmark with a pre-agreed pass rule',
        'Flip a coin without testing either approach',
      ],
      correctIndex: 1,
      explanation: 'Measured test data from a short experiment settles close engineering trade-offs faster and more fairly than endless meetings.',
    },
    {
      id: 'lq-ld-con-3',
      prompt: 'In the SQL vs NoSQL capstone deadlock example, what broke the stalemate in 20 minutes?',
      options: [
        'Scoring both databases against concrete project criteria like relational joins, consistency, and team familiarity',
        'Using both PostgreSQL and MongoDB simultaneously for the same table',
        'Canceling API development for a week',
      ],
      correctIndex: 0,
      explanation: 'A weighted comparison against real application needs makes the strongest fit transparent to everyone.',
    },
  ],
  'ld-ethics': [
    {
      id: 'lq-ld-eth-1',
      prompt: 'When refusing an unsafe release under schedule pressure, why is saying "We just are not ready" ineffective?',
      options: [
        'Because stakeholders hear an excuse unless you state the quantified risk and propose a fast verification path',
        'Because engineers should never decline a sponsor request regardless of safety',
        'Because safety limits do not apply to student prototypes',
      ],
      correctIndex: 0,
      explanation: 'Pairing exact physical failure boundaries (e.g., untested >40°C thermal drift) with a concrete test plan upholds safety while staying constructive.',
    },
    {
      id: 'lq-ld-eth-2',
      prompt: 'In the battery thermal testing example, how did the student team respond responsibly to the mentor’s request?',
      options: [
        'They ran the unit outdoors at 40°C anyway and hoped nothing overheated',
        'They showed measured heat curves, kept the live demo inside verified indoor limits, and scheduled overnight thermal logging',
        'They faked a thermal chamber certificate',
      ],
      correctIndex: 1,
      explanation: 'Honest leaders demonstrate what is verified within safe bounds while executing the missing verification step immediately.',
    },
    {
      id: 'lq-ld-eth-3',
      prompt: 'Which habit protects engineering integrity when deadlines tighten?',
      options: [
        'Hiding untested edge cases so the presentation looks cleaner',
        'Documenting tested operating boundaries honestly and flagging safety gates early',
        'Deleting warning logs before the demo',
      ],
      correctIndex: 1,
      explanation: 'Transparent boundary reporting preserves user safety and long-term professional trust.',
    },
  ],
  'ld-negotiation': [
    {
      id: 'lq-ld-neg-1',
      prompt: 'What does knowing your BATNA (Best Alternative To a Negotiated Agreement) give you in a scope negotiation?',
      options: [
        'A rigid refusal to listen to any stakeholder needs',
        'A clear fallback baseline grounded in real team capacity so you do not promise 5 broken features under pressure',
        'Permission to skip automated testing to move faster',
      ],
      correctIndex: 1,
      explanation: 'Knowing your realistic capacity baseline lets you negotiate calmly and offer sustainable tiered options.',
    },
    {
      id: 'lq-ld-neg-2',
      prompt: 'When an industry mentor asks for 5 complex features in an 8-week sprint where capacity covers 2, what is the best strategy?',
      options: [
        'Say yes to all 5 and deliver untested code for every module',
        'Show capacity hours and offer Tier A (2 core tested modules for pilot) vs Phase 2 stretch specs',
        'Stop communicating with the mentor until Week 8',
      ],
      correctIndex: 1,
      explanation: 'Tiered scope packages uncover what the stakeholder values most while protecting test quality.',
    },
    {
      id: 'lq-ld-neg-3',
      prompt: 'What should you clarify BEFORE proposing a reduced or phased delivery package?',
      options: [
        'Which 1–2 workflows unlock the highest immediate operational value on demo day',
        'Which teammate is willing to pull the most all-nighters',
        'How to hide incomplete features during presentation',
      ],
      correctIndex: 0,
      explanation: 'Interest-based negotiation aligns reduced scope around the stakeholder’s core underlying priority.',
    },
  ],
  'ld-coaching': [
    {
      id: 'lq-ld-coa-1',
      prompt: 'What is the primary goal of a blameless post-mortem after a demo crash?',
      options: [
        'Finding which student to punish in front of the group',
        'Identifying missing workflow guardrails (like staging checks or branch rules) so the failure cannot repeat',
        'Pretending the crash never happened',
      ],
      correctIndex: 1,
      explanation: 'Blameless reviews assume good intent and fix systemic process gaps rather than making teammates afraid to speak up.',
    },
    {
      id: 'lq-ld-coa-2',
      prompt: 'In the club demo crash example, what concrete technical guardrail prevented a repeat config mistake?',
      options: [
        'Banning the teammate from pushing code for the rest of the semester',
        'Adding a protected demo git branch and a 5-minute pre-talk smoke checklist',
        'Removing version control completely',
      ],
      correctIndex: 1,
      explanation: 'Process guardrails (branch protection + pre-demo checklist) catch human slips automatically before live demos.',
    },
    {
      id: 'lq-ld-coa-3',
      prompt: 'Why does blaming an individual hurt engineering team resilience?',
      options: [
        'Because teammates start hiding bugs and skipping early feedback out of fear',
        'Because individual blame magically fixes CI pipelines',
        'Because post-mortems should take 5 hours instead of 30 minutes',
      ],
      correctIndex: 0,
      explanation: 'Psychological safety keeps error signals visible early when they are still cheap to fix.',
    },
  ],

  // Hard Skills
  'hs-programming': [
    {
      id: 'lq-hs-prog-1',
      prompt: 'Why should pure domain logic be separated from I/O boundaries (like file or serial reads)?',
      options: [
        'So core calculations and parsing can be unit-tested deterministically without needing live hardware connected',
        'So functions become longer and harder to read',
        'To avoid using data types in Python or TypeScript',
      ],
      correctIndex: 0,
      explanation: 'Separating pure logic from I/O lets you verify edge cases rapidly with deterministic unit tests.',
    },
    {
      id: 'lq-hs-prog-2',
      prompt: 'When a sensor parser encounters a single malformed CSV frame, what is the cleanest handling strategy?',
      options: [
        'Crash the entire telemetry process immediately',
        'Log/quarantine the malformed line explicitly while continuing to process valid readings',
        'Replace the bad line with zero silently without logging',
      ],
      correctIndex: 1,
      explanation: 'Explicit validation boundaries protect valid telemetry streams while preserving visibility into sensor faults.',
    },
    {
      id: 'lq-hs-prog-3',
      prompt: 'What characterizes a single-responsibility function?',
      options: [
        'It handles networking, parsing, database writes, and UI formatting in one block',
        'It performs one clear task with explicit inputs, outputs, and error handling',
        'It avoids all type annotations',
      ],
      correctIndex: 1,
      explanation: 'Focused, single-responsibility functions are easier to test, reuse, and debug.',
    },
  ],
  'hs-algorithms': [
    {
      id: 'lq-hs-alg-1',
      prompt: 'Which data structure handles 2,000 events/sec while letting high-severity safety alerts preempt routine logs in O(log n)?',
      options: [
        'An unsorted dynamic array scanned linearly on every read',
        'A priority queue (binary heap) ordered by alert severity and arrival timestamp',
        'A single-lane FIFO queue with no severity check',
      ],
      correctIndex: 1,
      explanation: 'A priority queue inserts and extracts the highest-priority item in O(log n), meeting strict preemption latency budgets.',
    },
    {
      id: 'lq-hs-alg-2',
      prompt: 'When is an ordered balanced tree better suited than a hash table?',
      options: [
        'When you need sorted iteration or range queries between two values',
        'When you only check exact key equality with zero ordering',
        'When O(n^2) lookup speed is preferred',
      ],
      correctIndex: 0,
      explanation: 'Hash maps give O(1) average exact lookups but cannot traverse keys in sorted ranges like balanced trees.',
    },
    {
      id: 'lq-hs-alg-3',
      prompt: 'Why should engineers test algorithms against worst-case inputs, not just average cases?',
      options: [
        'Real-time latency budgets and burst traffic can trigger worst-case behavior and miss safety deadlines',
        'Worst-case analysis eliminates the need to measure memory',
        'Big-O applies only to sorting strings',
      ],
      correctIndex: 0,
      explanation: 'Verifying worst-case bounds protects embedded and high-throughput systems under spike loads.',
    },
  ],
  'hs-databases': [
    {
      id: 'lq-hs-db-1',
      prompt: 'How do you reliably prevent two students from double-booking the same lab oscilloscope at the exact same millisecond?',
      options: [
        'Check availability in browser JavaScript right before submitting the form',
        'Enforce uniqueness/exclusion constraints inside an atomic database transaction',
        'Store bookings in an unindexed CSV text file',
      ],
      correctIndex: 1,
      explanation: 'Client-side checks suffer race conditions; only atomic database transactions/constraints guarantee zero overlapping writes.',
    },
    {
      id: 'lq-hs-db-2',
      prompt: 'What determines the best column order in a composite SQL index?',
      options: [
        'Alphabetical order of the column names',
        'The actual filter and range query access patterns (equality columns before range columns)',
        'Putting long text notes first',
      ],
      correctIndex: 1,
      explanation: 'Composite indexes accelerate queries when leading columns match equality filters followed by range predicates.',
    },
    {
      id: 'lq-hs-db-3',
      prompt: 'Why should list endpoints enforce bounded pagination?',
      options: [
        'To prevent unbounded table scans and memory spikes as records grow over time',
        'To hide recent database entries from users',
        'To disable foreign key constraints',
      ],
      correctIndex: 0,
      explanation: 'Bounded pagination keeps query latency and payload sizes predictable at scale.',
    },
  ],
  'hs-swe': [
    {
      id: 'lq-hs-swe-1',
      prompt: 'What is the safest way to rename a critical JSON field in an API consumed by active mobile apps?',
      options: [
        'Rename it overnight and force everyone to debug broken apps',
        'Use phased expand-and-contract migration: support both field names, monitor traffic, then deprecate the old key',
        'Delete automated integration tests during migration',
      ],
      correctIndex: 1,
      explanation: 'Phased backward-compatible rollouts let existing clients upgrade smoothly with zero downtime.',
    },
    {
      id: 'lq-hs-swe-2',
      prompt: 'What belongs inside an Architecture Decision Record (ADR)?',
      options: [
        'Context, options considered, chosen trade-offs, and consequences',
        'Only the final library installation command',
        'Individual developer salary notes',
      ],
      correctIndex: 0,
      explanation: 'ADRs preserve why an engineering choice was made so future teammates avoid repeating solved debates.',
    },
    {
      id: 'lq-hs-swe-3',
      prompt: 'Why does the test pyramid emphasize fast unit/integration tests alongside fewer end-to-end checks?',
      options: [
        'Because fast automated checks catch regressions early in CI without slow, flaky feedback loops',
        'Because end-to-end tests cannot test user flows',
        'To avoid running linters in CI',
      ],
      correctIndex: 0,
      explanation: 'A balanced test suite gives rapid defect isolation while end-to-end tests verify key system paths.',
    },
  ],
  'hs-ai': [
    {
      id: 'lq-hs-ai-1',
      prompt: 'A student randomly shuffles 1-second overlapping vibration windows from 3 motors and gets 99% accuracy. Why is this misleading?',
      options: [
        'Adjacent windows from the same motor appear in both train and test sets (temporal/unit leakage)',
        'Vibration sensors cannot produce numeric training data',
        '99% accuracy is always too low for maintenance models',
      ],
      correctIndex: 0,
      explanation: 'Splitting without grouping by motor/time lets the model memorize machine-specific noise instead of generalizing.',
    },
    {
      id: 'lq-hs-ai-2',
      prompt: 'Why should you build a simple deterministic baseline BEFORE training a complex neural network?',
      options: [
        'To verify data pipelines cleanly and confirm whether ML complexity actually beats simple rules',
        'Because neural networks cannot run on datasets under 1 million rows',
        'To skip measuring precision and recall',
      ],
      correctIndex: 0,
      explanation: 'Simple baselines establish an honest benchmark and quickly reveal label or pipeline bugs.',
    },
    {
      id: 'lq-hs-ai-3',
      prompt: 'When evaluating a fault classifier on rare equipment failures (2% positive rate), why is raw accuracy insufficient?',
      options: [
        'A trivial model predicting "no fault" always gets 98% accuracy while missing 100% of real failures',
        'Precision and recall take too long to compute',
        'Accuracy works only on unsupervised clustering',
      ],
      correctIndex: 0,
      explanation: 'Precision, recall, and confusion matrices reveal performance on rare safety-critical classes.',
    },
  ],
  'hs-data-science': [
    {
      id: 'lq-hs-ds-1',
      prompt: 'Solar output drops 11% while variance doubles across half of your inverters. What should you check first?',
      options: [
        'Slice measurements by inverter ID, irradiance sensor, and timestamp to separate hardware faults from cloudy weather',
        'Delete the high-variance rows immediately',
        'Assume every inverter failed identically without checking irradiance',
      ],
      correctIndex: 0,
      explanation: 'Disaggregating by unit and environmental covariates isolates localized faults from global regime shifts.',
    },
    {
      id: 'lq-hs-ds-2',
      prompt: 'Why report confidence intervals or spread alongside a mean measurement?',
      options: [
        'Two datasets can share the exact same mean while having vastly different reliability and tail risk',
        'Because averages are mathematically undefined for sensor data',
        'To hide outliers from engineering reviewers',
      ],
      correctIndex: 0,
      explanation: 'Uncertainty bounds communicate measurement precision honestly for engineering decisions.',
    },
    {
      id: 'lq-hs-ds-3',
      prompt: 'Before choosing a parametric hypothesis test (like a t-test), what should you inspect first?',
      options: [
        'Distributions, skewness, outliers, and missingness patterns in the dataset',
        'Only the final p-value color in the chart',
        'Whether column names are uppercase',
      ],
      correctIndex: 0,
      explanation: 'Checking distribution assumptions prevents applying invalid tests to skewed or corrupted physical measurements.',
    },
  ],
  'hs-cybersecurity': [
    {
      id: 'lq-hs-sec-1',
      prompt: 'What vulnerability occurs when `/api/device?id=12` returns another student’s device logs without checking ownership?',
      options: [
        'Broken Access Control / IDOR (Insecure Direct Object Reference)',
        'CSS layout overflow',
        'Floating-point rounding error',
      ],
      correctIndex: 0,
      explanation: 'Every protected resource endpoint must verify both caller authentication and per-record authorization on the server.',
    },
    {
      id: 'lq-hs-sec-2',
      prompt: 'Where must private API keys and database secrets always live?',
      options: [
        'Strictly inside server-side environment variables, never hardcoded in frontend client bundles',
        'Inside a public React component state variable',
        'Committed inside README.md for easy onboarding',
      ],
      correctIndex: 0,
      explanation: 'Anything shipped to browser JavaScript can be read by any user inspecting network or bundle files.',
    },
    {
      id: 'lq-hs-sec-3',
      prompt: 'Why is server-side input schema validation required even when HTML forms already have client validation?',
      options: [
        'Attackers can bypass browser forms and send arbitrary HTTP payloads directly to backend endpoints',
        'HTML forms cannot validate email formats',
        'Server validation replaces HTTPS encryption',
      ],
      correctIndex: 0,
      explanation: 'Client validation improves UX, while server validation protects trust boundaries.',
    },
  ],
  'hs-cloud': [
    {
      id: 'lq-hs-cld-1',
      prompt: 'Why should production web services be designed as stateless request handlers?',
      options: [
        'So instances can restart, scale horizontally, and survive container replacements without losing session state',
        'So databases do not need backups',
        'So timeouts never trigger on slow requests',
      ],
      correctIndex: 0,
      explanation: 'Externalizing state lets cloud platforms scale or restart stateless worker nodes cleanly.',
    },
    {
      id: 'lq-hs-cld-2',
      prompt: 'When an upstream external API slows down or fails, what protects your app from cascading hang-ups?',
      options: [
        'Explicit request timeouts, bounded retries with backoff, and preserving user input locally on error',
        'Infinite synchronous retries with no timeout',
        'Clearing the user’s form whenever an error occurs',
      ],
      correctIndex: 0,
      explanation: 'Timeouts and graceful error handling keep worker threads responsive and prevent losing student work.',
    },
    {
      id: 'lq-hs-cld-3',
      prompt: 'According to 12-Factor principles, how should environment-specific config (dev vs prod URLs) be handled?',
      options: [
        'Injected via environment variables rather than editing source code per deployment',
        'Hardcoded with `if (localhost)` branches inside UI components',
        'Emailed manually as zip files',
      ],
      correctIndex: 0,
      explanation: 'Clean environment separation allows the exact same build artifact to run safely across staging and production.',
    },
  ],
  'hs-networks': [
    {
      id: 'lq-hs-net-1',
      prompt: 'Why is MQTT often preferred over full HTTP REST polling for battery-powered rural soil sensors?',
      options: [
        'Lightweight 2-byte framing and persistent sessions minimize battery-draining handshake overhead',
        'MQTT requires no network hardware',
        'HTTP cannot transmit numeric temperature readings',
      ],
      correctIndex: 0,
      explanation: 'Small headers and configurable QoS preserve battery life over intermittent cellular links.',
    },
    {
      id: 'lq-hs-net-2',
      prompt: 'When debugging slow API responses over TLS, which layer-by-layer sequence isolates the bottleneck cleanly?',
      options: [
        'Measure DNS lookup, TCP connect RTT, TLS handshake, and server processing time separately',
        'Rewrite the frontend color theme first',
        'Disable TLS certificate verification permanently',
      ],
      correctIndex: 0,
      explanation: 'Breaking down handshake vs application latency pinpoints whether drops occur in transport, DNS, or backend logic.',
    },
    {
      id: 'lq-hs-net-3',
      prompt: 'What happens if field sensor nodes discard readings whenever cellular signal drops briefly?',
      options: [
        'Critical telemetry gaps appear; local store-and-forward buffering prevents data loss until reconnection',
        'Battery life drops to zero immediately',
        'TCP packets automatically rewrite themselves into DNS records',
      ],
      correctIndex: 0,
      explanation: 'Buffering readings locally until acknowledgment preserves data continuity across intermittent links.',
    },
  ],
  'hs-systems': [
    {
      id: 'lq-hs-sys-1',
      prompt: 'What is the purpose of a Requirements Traceability Matrix (RTM)?',
      options: [
        'Linking every quantified system requirement to the verification test case that proves it passes',
        'Listing only the team’s software dependencies',
        'Tracking attendance at weekly team lunches',
      ],
      correctIndex: 0,
      explanation: 'An RTM ensures no safety or performance requirement is forgotten during integration testing.',
    },
    {
      id: 'lq-hs-sys-2',
      prompt: 'When adding a thermal camera pushes drone takeoff weight 12% over budget, what is the right systems engineering step?',
      options: [
        'Conduct a quantified trade-off study across battery mass, sensor duty cycle, and endurance thresholds with stakeholders',
        'Ignore the 19-minute endurance drop and skip flight testing',
        'Remove propeller safety guards without calculating lift',
      ],
      correctIndex: 0,
      explanation: 'Structured margin and trade-off analysis balances competing physical budgets transparently.',
    },
    {
      id: 'lq-hs-sys-3',
      prompt: 'Why define subsystem Interface Control Documents (ICDs) early in a multi-discipline project?',
      options: [
        'So mechanical, electrical, and software sub-teams can build in parallel without integration mismatches',
        'To prevent sub-teams from talking before final demo week',
        'To eliminate hardware-in-the-loop testing',
      ],
      correctIndex: 0,
      explanation: 'Clear physical and data interface contracts keep parallel engineering streams compatible.',
    },
  ],

  // Soft Skills
  'ss-communication': [
    {
      id: 'lq-ss-com-1',
      prompt: 'What does the BLUF (Bottom Line Up Front) method recommend for emails to busy engineering supervisors?',
      options: [
        'State the key decision, impact, or delay in the opening two sentences before giving background history',
        'Bury the deadline risk inside paragraph four so the reader reads slowly',
        'Avoid mentioning concrete options or asks',
      ],
      correctIndex: 0,
      explanation: 'Leading with the bottom line respects busy readers and speeds up alignment on solutions.',
    },
    {
      id: 'lq-ss-com-2',
      prompt: 'When alerting a sponsor about a 10-day sensor delivery delay, what makes the message constructive?',
      options: [
        'Quantifying impact on the demo date alongside two concrete backup options and a clear request',
        'Waiting until the morning of the demo to mention the delay',
        'Sending only raw tracking screenshots with no explanation',
      ],
      correctIndex: 0,
      explanation: 'Surfacing risk early with actionable mitigation options builds trust.',
    },
    {
      id: 'lq-ss-com-3',
      prompt: 'Why should technical explanations adapt to the audience’s baseline?',
      options: [
        'Non-technical decision makers care about reliability, cost, and user outcomes rather than internal syntax',
        'Because engineers should hide architecture flaws from clients',
        'To make slides contain more acronyms',
      ],
      correctIndex: 0,
      explanation: 'Translating technical mechanics into stakeholder impact ensures your work gains adoption.',
    },
  ],
  'ss-teamwork': [
    {
      id: 'lq-ss-tm-1',
      prompt: 'Why do university engineering projects most frequently stall right before demo week?',
      options: [
        'Unclear handoffs and unverified interface assumptions between sub-teams',
        'Lack of fancy CSS animations',
        'Writing down shared task ownership too early',
      ],
      correctIndex: 0,
      explanation: 'Projects rarely fail from math alone—they stall when interfaces between teammates are left vague.',
    },
    {
      id: 'lq-ss-tm-2',
      prompt: 'When firmware and dashboard teammates blame each other for broken JSON parsing 48 hours before demo, what helps first?',
      options: [
        'Put both teammates together for 20 minutes to lock one shared sample JSON contract and test it end-to-end',
        'Hold a debate over who broke the old branch last Tuesday',
        'Rewrite both codebases separately',
      ],
      correctIndex: 0,
      explanation: 'Fixing a concrete shared test fixture stabilizes integration rapidly without blame.',
    },
    {
      id: 'lq-ss-tm-3',
      prompt: 'How do team working agreements improve cross-functional collaboration?',
      options: [
        'They clarify response expectations, PR review norms, and interface owners before crunch week',
        'They replace version control with shared folders',
        'They require everyone to work identical midnight hours',
      ],
      correctIndex: 0,
      explanation: 'Explicit norms reduce friction and misunderstandings when deadlines tighten.',
    },
  ],
  'ss-critical-thinking': [
    {
      id: 'lq-ss-ct-1',
      prompt: 'What does "steel-manning" a teammate’s proposal mean?',
      options: [
        'Articulating the strongest, fairest version of their design before comparing trade-offs',
        'Mocking the weakest edge case in their slide deck',
        'Agreeing automatically without checking constraints',
      ],
      correctIndex: 0,
      explanation: 'Testing the strongest version of competing ideas prevents confirmation bias.',
    },
    {
      id: 'lq-ss-ct-2',
      prompt: 'A teammate wants to adopt a new framework because a blog claims it is "10x faster." What should you verify first?',
      options: [
        'Whether the benchmark workload, hardware parity, and tail latency match your actual project constraints',
        'How many stars the GitHub repo gained this morning',
        'Whether the blog author used dark mode',
      ],
      correctIndex: 0,
      explanation: 'Synthetic benchmarks rarely translate directly to different real-world workloads or team learning costs.',
    },
    {
      id: 'lq-ss-ct-3',
      prompt: 'Why seek disconfirming evidence during lab experiments?',
      options: [
        'To catch hidden assumptions and separate real engineering signal from coincidence before deployment',
        'To slow down every lab report unnecessarily',
        'To prove correlation always equals causation',
      ],
      correctIndex: 0,
      explanation: 'Actively testing ways your hypothesis could fail builds reliable designs.',
    },
  ],
  'ss-creativity': [
    {
      id: 'lq-ss-cr-1',
      prompt: 'How can tight budget or power constraints actually help engineering ideation?',
      options: [
        'Constraints focus brainstorming toward clever mechanical, duty-cycle, or architectural trade-offs instead of expensive parts',
        'Constraints make creative problem solving impossible',
        'Constraints mean skipping thermal or load analysis',
      ],
      correctIndex: 0,
      explanation: 'Constraint-driven ideation (like SCAMPER) often yields simpler, more reliable designs than throwing money at hardware.',
    },
    {
      id: 'lq-ss-cr-2',
      prompt: 'If a power enclosure overheats and budget bans liquid cooling, which option shows cross-domain lateral thinking?',
      options: [
        'Combining thermal conduction paths to the chassis, airflow louvers, and smarter firmware duty-cycling',
        'Turning off temperature sensors so warnings disappear',
        'Buying an overpriced liquid loop anyway',
      ],
      correctIndex: 0,
      explanation: 'Evaluating mechanical, thermal, and firmware levers together solves constraints cleanly within budget.',
    },
    {
      id: 'lq-ss-cr-3',
      prompt: 'Why prototype non-obvious ideas rapidly before committing full effort?',
      options: [
        'Cheap bench experiments reveal real physical feasibility fast',
        'So you never have to write final documentation',
        'Because theoretical calculations are never helpful',
      ],
      correctIndex: 0,
      explanation: 'Quick tests validate creative ideas against physical constraints early.',
    },
  ],
  'ss-adaptability': [
    {
      id: 'lq-ss-ad-1',
      prompt: 'In the Reset-Reframe-Execute loop, what is the first step when primary lab hardware shorts out 72 hours before a jury?',
      options: [
        'Separate what is fixed (jury date) from what is controllable (spare dev board, logged sensor replay, subsystem demo)',
        'Panic and cancel the final project defense',
        'Order a part with 3-week shipping and do nothing else',
      ],
      correctIndex: 0,
      explanation: 'Focusing calmly on controllable fallback paths preserves your ability to demonstrate core engineering rigor.',
    },
    {
      id: 'lq-ss-ad-2',
      prompt: 'Even if a spare microcontroller is unavailable for live hardware actuation, how can you still prove engineering rigor to a jury?',
      options: [
        'Run hardware-in-the-loop logged telemetry replays, verified unit/control tests, and documented schematic diagnostics',
        'Pretend a pre-recorded promotional animation is live hardware',
        'Leave the slides blank',
      ],
      correctIndex: 0,
      explanation: 'Transparent fallback demos backed by real logged data prove genuine technical mastery.',
    },
    {
      id: 'lq-ss-ad-3',
      prompt: 'Why communicate revised plans promptly when constraints shift?',
      options: [
        'Early transparency lets advisors and teammates adjust expectations and support your fallback plan',
        'Because hiding setbacks makes them fix themselves',
        'Only to fill meeting time',
      ],
      correctIndex: 0,
      explanation: 'Clear, timely updates turn surprises into collaborative adjustments.',
    },
  ],
  'ss-time': [
    {
      id: 'lq-ss-tm2-1',
      prompt: 'Why do engineering debugging and technical writing benefit from uninterrupted 90-minute focus blocks?',
      options: [
        'Complex mental models take time to load; constant chat switching destroys debugging depth',
        'Because engineers should never talk to teammates',
        'Because 90-minute blocks eliminate the need to sleep',
      ],
      correctIndex: 0,
      explanation: 'Protecting deep work blocks lets you solve hard problems faster while batching quick messages separately.',
    },
    {
      id: 'lq-ss-tm2-2',
      prompt: 'During a crunch week with two exams, a lab report, and a motivation letter due, what protects quality best?',
      options: [
        'Auditing deadlines early, prioritizing high-leverage blocks, and keeping realistic sleep/buffer margins',
        'Trying to pull three consecutive all-nighters before every deadline',
        'Working on whichever email arrived most recently',
      ],
      correctIndex: 0,
      explanation: 'Structured time-blocking with recovery buffers prevents careless mistakes and burnout.',
    },
    {
      id: 'lq-ss-tm2-3',
      prompt: 'What should you do with shallow administrative tasks (formatting PDFs, short replies)?',
      options: [
        'Batch them into a dedicated low-energy window rather than interrupting deep focus blocks',
        'Do them every 5 minutes between lines of code',
        'Ignore them until the submission portal closes',
      ],
      correctIndex: 0,
      explanation: 'Task batching preserves peak cognitive energy for demanding engineering work.',
    },
  ],
  'ss-public-speaking': [
    {
      id: 'lq-ss-ps-1',
      prompt: 'What is the cleanest 4-part structure for a 10-minute engineering project defense?',
      options: [
        'Problem -> Method -> Proof / Results -> Q&A',
        'Code line-by-line -> History of C -> Random charts -> End abruptly',
        'Read every sentence verbatim off crowded slides',
      ],
      correctIndex: 0,
      explanation: 'A clear Problem -> Method -> Proof arc keeps technical juries focused on your engineering contribution.',
    },
    {
      id: 'lq-ss-ps-2',
      prompt: 'During thesis Q&A, a professor asks about an edge case you never tested. How should you answer?',
      options: [
        'State honestly that it was outside tested bounds and describe the exact experiment needed to verify it next',
        'Invent an impressive-sounding accuracy number on the spot',
        'Tell the professor that edge cases do not matter',
      ],
      correctIndex: 0,
      explanation: 'Scientific honesty paired with clear validation reasoning earns far more respect from juries than guessing.',
    },
    {
      id: 'lq-ss-ps-3',
      prompt: 'Why narrate slides instead of reading dense paragraphs on screen?',
      options: [
        'Visual diagrams + crisp spoken takeaways prevent listeners from tuning out while reading walls of text',
        'So you do not need to prepare figures or measurements',
        'Because projectors cannot display bullet points',
      ],
      correctIndex: 0,
      explanation: 'Your voice carries the story while clean visuals reinforce key evidence.',
    },
  ],
  'ss-eq': [
    {
      id: 'lq-ss-eq-1',
      prompt: 'When a normally reliable teammate misses two deadlines and looks overwhelmed before review, what builds psychological safety?',
      options: [
        'Opening a calm 1-on-1 check-in to listen, understand workload triggers, and rebalance immediate deliverables',
        'Announcing their missed deadlines in front of the whole class',
        'Sending three angry messages in all caps',
      ],
      correctIndex: 0,
      explanation: 'Empathy and workload rebalancing restore trust and keep sprint quality intact.',
    },
    {
      id: 'lq-ss-eq-2',
      prompt: 'Why pause before reacting to harsh or abrupt feedback during high-pressure sprints?',
      options: [
        'Pausing separates emotional defensiveness from useful technical signal so you respond constructively',
        'So you can hold a grudge quietly',
        'Because ignoring code reviews is faster',
      ],
      correctIndex: 0,
      explanation: 'Self-regulation keeps collaboration professional and solution-oriented.',
    },
    {
      id: 'lq-ss-eq-3',
      prompt: 'How does active listening prevent rework in student engineering teams?',
      options: [
        'Confirming what teammates actually meant before coding avoids building the wrong assumption',
        'It replaces written API specifications completely',
        'It ensures meetings run twice as long with no notes',
      ],
      correctIndex: 0,
      explanation: 'Restating key expectations ensures shared alignment before implementation starts.',
    },
  ],

  // Management
  'mg-pm': [
    {
      id: 'lq-mg-pm-1',
      prompt: 'What size should tasks in a practical Work Breakdown Structure (WBS) generally target?',
      options: [
        '4–24 hour verifiable work packages with a clear Definition of Done',
        'Vague 8-week buckets like "Build entire backend"',
        '5-minute micro-tasks like "Open laptop"',
      ],
      correctIndex: 0,
      explanation: 'Right-sized packages make progress measurable and catch slips days—not weeks—before deadlines.',
    },
    {
      id: 'lq-mg-pm-2',
      prompt: 'Why reserve a 15–20% integration schedule buffer before final project delivery?',
      options: [
        'Because combining hardware, firmware, and software almost always uncovers unforeseen interface bugs',
        'So teammates can stop working three weeks early',
        'To hide critical path dependencies',
      ],
      correctIndex: 0,
      explanation: 'Integration buffers protect verification quality without cutting corners at the end.',
    },
    {
      id: 'lq-mg-pm-3',
      prompt: 'When a stakeholder requests wireless OTA updates 2 weeks before hardware freeze, what should a PM do first?',
      options: [
        'Assess critical-path impact and present transparent options (defer OTA to v1.1 or extend the freeze date)',
        'Agree silently and skip testing',
        'Delete existing project documentation',
      ],
      correctIndex: 0,
      explanation: 'Structured change control makes time/scope/quality trade-offs explicit before committing.',
    },
  ],
  'mg-agile': [
    {
      id: 'lq-mg-ag-1',
      prompt: 'What belongs inside a team’s Definition of Done (DoD) for an engineering sprint ticket?',
      options: [
        'Code written, reviewed, tested, and documented—not just "compiles on my laptop"',
        'Just pushing an untested branch to GitHub',
        'Waiting until the end of the semester to run tests',
      ],
      correctIndex: 0,
      explanation: 'Including testing and docs inside DoD prevents hidden technical debt from piling up silently.',
    },
    {
      id: 'lq-mg-ag-2',
      prompt: 'If a team misses 40% of sprint points for three sprints in a row, what is a likely root cause?',
      options: [
        'Oversized tickets, uncounted review/testing effort, or mid-sprint scope additions',
        'Having too clear a backlog',
        'Keeping daily standups under 15 minutes',
      ],
      correctIndex: 0,
      explanation: 'Chronic carry-over signals unrealistic sizing or mid-sprint churn that needs explicit capacity calibration.',
    },
    {
      id: 'lq-mg-ag-3',
      prompt: 'Why protect sprint scope from casual mid-sprint additions?',
      options: [
        'Constant churn breaks focus and stops current tickets from reaching verified completion',
        'Because customer feedback can never enter the next sprint',
        'To keep velocity charts artificially inflated',
      ],
      correctIndex: 0,
      explanation: 'Routing new requests into the next sprint backlog preserves predictable delivery.',
    },
  ],
  'mg-coordination': [
    {
      id: 'lq-mg-co-1',
      prompt: 'In a RACI matrix, how many Accountable (A) owners should each deliverable row have?',
      options: [
        'Exactly ONE Accountable owner so final sign-off is never ambiguous',
        'Everyone in the group so nobody feels left out',
        'Zero—only Consulted members are needed',
      ],
      correctIndex: 0,
      explanation: 'Single-point accountability prevents dropped handoffs where everyone assumed someone else checked.',
    },
    {
      id: 'lq-mg-co-2',
      prompt: 'How do interface freeze checkpoints help mechanical, firmware, and software sub-teams?',
      options: [
        'Teams lock connector pins, message schemas, and mounting dimensions early so everyone builds in parallel cleanly',
        'They stop sub-teams from testing prototypes until Week 14',
        'They eliminate the need for standups',
      ],
      correctIndex: 0,
      explanation: 'Frozen interface contracts unblock independent progress across disciplines.',
    },
    {
      id: 'lq-mg-co-3',
      prompt: 'What makes a 15-minute standup genuinely effective?',
      options: [
        'Focusing briefly on progress toward handoffs and immediate blockers rather than deep live debugging',
        'Turning it into a 90-minute status lecture',
        'Skipping blocker discussions completely',
      ],
      correctIndex: 0,
      explanation: 'Crisp standups surface blockers quickly so targeted sub-groups can solve them right after.',
    },
  ],
  'mg-risk': [
    {
      id: 'lq-mg-rk-1',
      prompt: 'What four core elements belong in an actionable Risk Register row?',
      options: [
        'Risk description, Likelihood x Impact score, prevention + observable trigger, and assigned owner + fallback plan',
        'Only a vague worry like "Something might fail"',
        'Past exam grades of the team',
      ],
      correctIndex: 0,
      explanation: 'Observable triggers and pre-assigned fallback owners turn risks into fast, calm execution.',
    },
    {
      id: 'lq-mg-rk-2',
      prompt: 'When does a "pre-mortem" exercise add the most value?',
      options: [
        'Before deployment or fabrication, imagining the demo failed and spotting single points of failure early',
        'Six months after the course ends',
        'Only after hardware burns out',
      ],
      correctIndex: 0,
      explanation: 'Pre-mortems catch supply-chain, power, or connectivity bottlenecks while fixes are still cheap.',
    },
    {
      id: 'lq-mg-rk-3',
      prompt: 'Why pair every high-severity risk with an observable trigger?',
      options: [
        'So the team knows the exact moment to switch to the fallback plan instead of waiting until it is too late',
        'So nobody ever has to review the risk register again',
        'To replace physical sensor calibration',
      ],
      correctIndex: 0,
      explanation: 'Objective triggers (e.g., "No tracking number by Day 10") force timely contingency action.',
    },
  ],
  'mg-budget': [
    {
      id: 'lq-mg-bd-1',
      prompt: 'Why hold a 15–20% Bill of Materials (BOM) contingency reserve in hardware prototypes?',
      options: [
        'To absorb burned drivers, shipping delays, or calibration spares without stalling integration testing',
        'To buy unnecessary decorative accessories at the end',
        'To hide actual spending from project advisors',
      ],
      correctIndex: 0,
      explanation: 'Hardware iteration almost always involves spare replacements or connector rework.',
    },
    {
      id: 'lq-mg-bd-2',
      prompt: 'If two damaged motor drivers consume 75% of hardware funds at 50% completion, what should you fix alongside re-budgeting?',
      options: [
        'Diagnose the electrical root cause (e.g., add current limiting/flyback protection) before plugging in replacements',
        'Keep ordering identical replacements without checking the circuit',
        'Skip the motor subsystem completely',
      ],
      correctIndex: 0,
      explanation: 'Stopping repeat hardware failures protects both the remaining budget and the test schedule.',
    },
    {
      id: 'lq-mg-bd-3',
      prompt: 'Why audit long-lead procurement components during Week 1–2?',
      options: [
        'A 3-week shipping delay on one sensor can block the entire critical path if ordered late',
        'Long-lead parts always arrive faster without tracking',
        'To avoid estimating weekly team hours',
      ],
      correctIndex: 0,
      explanation: 'Ordering bottleneck components early keeps hardware and firmware timelines synchronized.',
    },
  ],
  'mg-innovation': [
    {
      id: 'lq-mg-in-1',
      prompt: 'What is the main purpose of a time-boxed R&D spike (e.g., 2 weeks)?',
      options: [
        'Test the riskiest technical assumption quickly against pre-defined pass/fail criteria before full investment',
        'Build the entire production UI without checking feasibility',
        'Avoid setting any measurable kill/go thresholds',
      ],
      correctIndex: 0,
      explanation: 'Short validation spikes prevent months of wasted work on an unviable technology.',
    },
    {
      id: 'lq-mg-in-2',
      prompt: 'Before replacing ultrasonic sensors with edge cameras on a factory line, what stage-gate thresholds should be defined upfront?',
      options: [
        'Minimum detection accuracy, max frame latency to preserve throughput, and target BOM/ROI payback',
        'Only how good the camera looks in photos',
        'Decide pass/fail randomly after the 2 weeks end',
      ],
      correctIndex: 0,
      explanation: 'Explicit go/kill thresholds keep R&D objective and tied to operational ROI.',
    },
    {
      id: 'lq-mg-in-3',
      prompt: 'Why express technical improvements in business/ROI terms (e.g., payback period or downtime saved)?',
      options: [
        'It links engineering effort directly to operational value so stakeholders can prioritize funding clearly',
        'Because engineering metrics like latency do not matter at all',
        'To replace integration testing',
      ],
      correctIndex: 0,
      explanation: 'Connecting technical performance to measurable ROI aligns engineering teams with sponsor goals.',
    },
  ],
};

export interface ResolvedModuleTeaching {
  lessonOverview: string;
  lessonSections: LessonSectionBlock[];
  universityExample: {
    title: string;
    situation: string;
    application: string;
  };
  exerciseHint: string;
  sampleAnswer: string;
  selfAssessmentChecklist: string[];
  lessonQuiz: ModuleQuizItem[];
}

export function resolveModuleTeaching(
  skill: SkillModuleItem,
  rubricPoints: string[]
): ResolvedModuleTeaching {
  const defaultSections: LessonSectionBlock[] = [
    {
      heading: `1. Core Concept: ${skill.name}`,
      explanation: `${skill.summary} ${skill.importance}`,
      keyTakeaway: skill.learningPath[0] || 'Understand the core constraints before jumping into implementation.',
    },
    ...skill.resources.map((res, idx) => ({
      heading: `${idx + 2}. ${res.title} (${res.format})`,
      explanation: res.note,
      keyTakeaway: skill.learningPath[idx + 1] || 'Apply this principle consistently when validating engineering work.',
    })),
  ];

  const defaultSample =
    skill.sampleAnswer ||
    [
      `Structured Approach for "${skill.exerciseTitle}":`,
      ...rubricPoints.map((pt, i) => `${i + 1}. ${pt}`),
      `Key validation check: Verify the proposed changes directly solve the scenario constraints (${skill.learningPath[skill.learningPath.length - 1] || 'confirm measurable edge cases'}).`,
    ].join('\n');

  const fallbackQuiz: ModuleQuizItem[] = [
    {
      id: `lq-${skill.id}-1`,
      prompt: `What is the main priority taught in "${skill.name}"?`,
      options: [
        skill.learningPath[0] || skill.summary,
        'Skip planning constraints and improvise right before final delivery',
        'Keep technical assumptions undocumented from teammates',
      ],
      correctIndex: 0,
      explanation: `The lesson emphasizes starting with ${skill.learningPath[0]?.toLowerCase() || 'clear engineering fundamentals'}.`,
    },
    {
      id: `lq-${skill.id}-2`,
      prompt: `Which practice best strengthens execution in ${skill.category}?`,
      options: [
        'Relying solely on guesswork without verification',
        skill.learningPath[1] || skill.resources[0]?.note || skill.importance,
        'Ignoring edge cases until after deployment',
      ],
      correctIndex: 1,
      explanation: skill.resources[0]?.note || skill.importance,
    },
  ];

  return {
    lessonOverview: skill.lessonOverview || `${skill.summary} ${skill.importance}`,
    lessonSections: skill.lessonSections && skill.lessonSections.length > 0 ? skill.lessonSections : defaultSections,
    universityExample: skill.universityExample || {
      title: `University Engineering Context: ${skill.category}`,
      situation: skill.exerciseScenario,
      application: `Before writing code or making changes, apply the steps taught above: ${skill.learningPath.slice(0, 3).join(' -> ')}.`,
    },
    exerciseHint:
      skill.exerciseHint ||
      `Connect your answer directly to the lesson takeaways above. Focus on: ${rubricPoints[0] || skill.learningPath[0] || 'defining clear constraints and verification checks.'}`,
    sampleAnswer: defaultSample,
    selfAssessmentChecklist:
      skill.selfAssessmentChecklist && skill.selfAssessmentChecklist.length > 0
        ? skill.selfAssessmentChecklist
        : rubricPoints,
    lessonQuiz:
      skill.lessonQuiz && skill.lessonQuiz.length > 0
        ? skill.lessonQuiz
        : MODULE_LESSON_QUIZZES[skill.id] || skill.moduleQuiz || fallbackQuiz,
  };
}
