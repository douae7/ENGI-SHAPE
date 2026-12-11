export interface PdfGuideResource {
  id: string;
  title: string;
  subtitle: string;
  fileUrl: string;
  fileName: string;
  pagesLabel: string;
  topics: string[];
}

export interface StudyArticleResource {
  id: string;
  title: string;
  sourceLabel: string;
  isExternal: boolean;
  externalUrl?: string;
  readTime: string;
  summary: string;
  keyTakeaways?: string[];
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  example: string;
  topic: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DimensionStudyPack {
  dimensionKey: 'hard' | 'soft' | 'leadership' | 'management';
  pdfGuide: PdfGuideResource;
  articles: StudyArticleResource[];
  flashcards: FlashcardItem[];
  quiz: QuizQuestion[];
  caseStudies: {
    id: string;
    title: string;
    context: string;
    decisionPrompt: string;
    modelTakeaways: string[];
  }[];
  exerciseRubrics: Record<string, string[]>;
}

export const DIMENSION_STUDY_PACKS: Record<'hard' | 'soft' | 'leadership' | 'management', DimensionStudyPack> = {
  hard: {
    dimensionKey: 'hard',
    pdfGuide: {
      id: 'pdf-hard-skills',
      title: 'Hard Skills Technical Study Guide',
      subtitle: 'Complexity bounds, indexed schemas, leakage-free ML validation & OWASP engineering checklists',
      fileUrl: '/guides/hard-skills-engineering-guide.pdf',
      fileName: 'engishape-hard-skills-guide.pdf',
      pagesLabel: 'PDF Study Pack',
      topics: ['Big-O Selection', 'SQL Indexing & ADRs', 'ML Split Hygiene', 'API Security'],
    },
    articles: [
      {
        id: 'art-hard-1',
        title: 'Preventing Train/Test Data Leakage in Time-Series & Sensor Pipelines',
        sourceLabel: 'Built-in Engineering Note (Sample Curriculum)',
        isExternal: false,
        readTime: '5 min read',
        summary: 'Why random row shuffling inflates validation scores on motor vibration and industrial telemetry—and how group/temporal splits preserve honest generalization.',
        keyTakeaways: [
          'Always split datasets by physical unit, patient, or timestamp window BEFORE scaling or imputing missing values.',
          'Compare every ML model against a trivial persistence or linear baseline first.',
          'Track both p95 inference latency and precision/recall across operating regimes.',
        ],
      },
      {
        id: 'art-hard-2',
        title: 'OWASP Top 10 Web & API Security Risks (Official Reference)',
        sourceLabel: 'OWASP Foundation · Official External Docs',
        isExternal: true,
        externalUrl: 'https://owasp.org/www-project-top-ten/',
        readTime: 'External Reference',
        summary: 'Authoritative security baselines covering Broken Access Control, Injection, Cryptographic Failures, and Server-Side Request Forgery.',
      },
      {
        id: 'art-hard-3',
        title: 'PostgreSQL Query Performance & Indexing Fundamentals (Official Docs)',
        sourceLabel: 'PostgreSQL Documentation · Official External Docs',
        isExternal: true,
        externalUrl: 'https://www.postgresql.org/docs/current/indexes.html',
        readTime: 'External Reference',
        summary: 'Official reference on B-tree indexes, composite column order, and inspecting execution plans with EXPLAIN.',
      },
    ],
    flashcards: [
      {
        id: 'fc-hard-1',
        topic: 'Algorithms',
        front: 'When should you pick a balanced BST (O(log n)) over a Hash Map (O(1) avg)?',
        back: 'Pick a balanced BST / ordered map when you need sorted iteration, predecessor/successor lookups, or range queries.',
        example: 'Example: Querying all sensor logs recorded between 14:00 and 14:15 uses an ordered tree range scan cleanly, whereas a hash map only checks exact timestamps.',
      },
      {
        id: 'fc-hard-2',
        topic: 'Applied ML',
        front: 'What happens if you fit StandardScaler across the full dataset before splitting train/test?',
        back: 'Test-set mean and variance leak into training features, causing optimistically biased accuracy estimates that degrade in deployment.',
        example: 'Example: If a held-out motor has unusually high vibration amplitude, scaling before splitting shifts every training sample and hides how poorly the model generalizes.',
      },
      {
        id: 'fc-hard-3',
        topic: 'Security',
        front: 'Why is client-side role checking insufficient for authorization?',
        back: 'Browser code can be inspected or bypassed via direct HTTP requests; authorization and input validation must always run server-side.',
        example: 'Example: Hiding an "Admin Delete" button in React does not stop someone from sending POST /api/delete directly unless the Express route checks session role.',
      },
      {
        id: 'fc-hard-4',
        topic: 'Networks & IoT',
        front: 'Why does MQTT often outperform HTTP REST polling on intermittent cellular sensor nodes?',
        back: 'MQTT keeps tiny framing overhead (2+ bytes header), persistent pub/sub sessions, and configurable QoS levels without repeating full HTTP/TLS handshakes.',
        example: 'Example: A solar-powered field weather node sending 64-byte packets every 15 minutes saves battery by publishing small MQTT payloads instead of opening heavy HTTP requests.',
      },
      {
        id: 'fc-hard-5',
        topic: 'Systems',
        front: 'What is the purpose of an Architecture Decision Record (ADR)?',
        back: 'To preserve the Context, Options Considered, Chosen Trade-Offs, and Consequences of major technical choices so future engineers understand why.',
        example: 'Example: Writing ADR-003 explaining why the robotics team chose CAN bus over UART prevents new students from reopening the same wiring debate six weeks later.',
      },
    ],
    quiz: [
      {
        id: 'qz-hard-1',
        prompt: 'An autonomous telemetry queue receives 2,000 routine logs/sec and rare emergency alerts that must be dispatched first within 5 ms. Which structure fits best?',
        options: [
          'Unbounded FIFO array scanned linearly on dequeue',
          'Priority queue (binary heap) keyed by severity + arrival time',
          'Doubly linked list sorted only once per minute',
        ],
        correctIndex: 1,
        explanation: 'A binary min/max-heap provides O(log n) insertion and O(log n) extraction of the highest-priority safety alert while preserving fast throughput.',
      },
      {
        id: 'qz-hard-2',
        prompt: 'A team reports 99.1% accuracy predicting bearing wear after randomly shuffling 1-second overlapping vibration windows from 3 motors across train and test sets. What is the main flaw?',
        options: [
          'Random Forests cannot classify numeric sensor data',
          'Temporal & unit leakage allows near-identical adjacent windows in both train and test',
          'Vibration signals require 100-layer transformers before evaluation',
        ],
        correctIndex: 1,
        explanation: 'Overlapping or adjacent windows from the same motor let the model memorize machine-specific signatures instead of generalizing to unseen motors.',
      },
      {
        id: 'qz-hard-3',
        prompt: 'Which practice directly stops IDOR (Insecure Direct Object Reference) on `/api/device?id=12`?',
        options: [
          'Using base64 encoding on the numeric ID in the browser',
          'Verifying server-side session identity AND checking ownership/permission for device 12 before returning rows',
          'Hiding the API URL inside a minified TypeScript bundle',
        ],
        correctIndex: 1,
        explanation: 'Only server-side authentication paired with per-record authorization guarantees an unauthorized caller cannot read another user’s device.',
      },
    ],
    caseStudies: [
      {
        id: 'cs-hard-1',
        title: 'Designing Atomic Lab Equipment Reservations',
        context: 'Students across 4 university labs experienced double-booked oscilloscopes because two clients checked availability before either committed a row.',
        decisionPrompt: 'How do you eliminate race conditions cleanly at the database layer?',
        modelTakeaways: [
          'Wrap availability check and booking insertion inside a single serializable transaction or PostgreSQL exclusion constraint (`EXCLUDE USING gist` on tsrange).',
          'Add composite indexes on `(equipment_id, start_at, end_at)` for fast conflict queries.',
          'Return HTTP 409 Conflict cleanly when an overlap occurs so the UI updates transparently.',
        ],
      },
    ],
    exerciseRubrics: {
      'hs-programming': [
        'Uses typed schema/validation at parser boundary rather than trusting raw CSV strings.',
        'Separates malformed frame quarantine/logging from valid telemetry processing so good readings are never dropped.',
        'Covers 3 concrete unit tests: malformed line, negative spike/out-of-range reading, and dropped field.',
      ],
      'hs-algorithms': [
        'Selects a priority queue / multi-lane heap for alert preemption with O(log n) push/pop justification.',
        'Notes starvation prevention or bounded queue backpressure under burst traffic.',
      ],
      'hs-databases': [
        'Models equipment, users, and bookings with explicit foreign keys and time ranges.',
        'Prevents overlaps via database transaction isolation or exclusion constraints rather than client checks.',
      ],
      'hs-swe': [
        'Follows expand-and-contract API migration: dual-write/dual-read old & new field names first.',
        'Monitors deprecated field usage metrics and adds contract tests before removing legacy key.',
      ],
      'hs-ai': [
        'Identifies group/temporal leakage between adjacent windows of the same 3 motors.',
        'Proposes motor-level holdout or unseen-day evaluation paired with precision/recall metrics.',
      ],
      'hs-data-science': [
        'Slices data by inverter ID, time of day, and irradiance sensor to isolate faulty inverters from weather.',
        'Checks dispersion (IQR/variance) alongside mean output before drawing conclusions.',
      ],
      'hs-cybersecurity': [
        'Identifies unauthenticated access, IDOR (`id=12`), and lack of rate limiting / input validation.',
        'Adds server-side auth middleware, ownership checks, schema validation, and least-privilege logging.',
      ],
      'hs-cloud': [
        'Enforces explicit request timeouts, bounded retries with jitter, and circuit breaker/graceful degradation.',
        'Preserves user work locally so temporary upstream errors never wipe client state.',
      ],
      'hs-networks': [
        'Compares TCP/HTTP overhead vs lightweight MQTT/CoAP over intermittent cellular links.',
        'Addresses battery sleep wake-cycles, local store-and-forward buffering, and TLS session resumption.',
      ],
      'hs-systems': [
        'Quantifies mass, power budget, and endurance margins across camera duty cycle vs battery weight.',
        'Evaluates requirement trade-offs (e.g., 19 min vs 28 min mission threshold) with stakeholders.',
      ],
    },
  },
  soft: {
    dimensionKey: 'soft',
    pdfGuide: {
      id: 'pdf-soft-skills',
      title: 'Engineering Soft Skills & Workplace Playbook',
      subtitle: 'BLUF briefing templates, constructive code reviews, defense Q&A phrasing & focus blocks',
      fileUrl: '/guides/soft-skills-workplace-playbook.pdf',
      fileName: 'engishape-soft-skills-playbook.pdf',
      pagesLabel: 'PDF Playbook',
      topics: ['BLUF Communication', 'Code Review Tone', 'Thesis Defense Q&A', 'Conflict De-escalation'],
    },
    articles: [
      {
        id: 'art-soft-1',
        title: 'Using BLUF (Bottom Line Up Front) in Engineering Briefings',
        sourceLabel: 'Built-in Communication Note (Sample Curriculum)',
        isExternal: false,
        readTime: '4 min read',
        summary: 'How placing the core decision, delay risk, or verified metric in the opening 2 sentences transforms supervisor and sponsor alignment.',
        keyTakeaways: [
          'Sentence 1: State what happened or what decision is needed right now.',
          'Sentence 2: Quantify timeline/quality impact.',
          'Follow immediately with 2 concrete options and your recommendation.',
        ],
      },
      {
        id: 'art-soft-2',
        title: 'Engineering Code Review Best Practices (Google Eng Practices)',
        sourceLabel: 'Google Engineering Practices · Official External Docs',
        isExternal: true,
        externalUrl: 'https://google.github.io/eng-practices/review/reviewer/',
        readTime: 'External Reference',
        summary: 'Industry guide on respectful, objective technical critique focused on system maintainability rather than personal preference.',
      },
    ],
    flashcards: [
      {
        id: 'fc-soft-1',
        topic: 'Communication',
        front: 'What does BLUF stand for in technical briefings?',
        back: 'Bottom Line Up Front — lead with the headline takeaway, impact, or decision needed before walking through supporting details.',
        example: 'Example: Start an email with "Sensor shipment slipped 5 days; Option A keeps Friday demo on track using our bench backup" rather than three paragraphs of shipping logs.',
      },
      {
        id: 'fc-soft-2',
        topic: 'Defense Q&A',
        front: 'How should you respond when a jury asks about an untested edge case?',
        back: 'Acknowledge the untested scope honestly without guessing, explain why current conditions did not cover it, and outline the exact test needed to validate it.',
        example: 'Example: "We validated steady operation indoors up to 28°C; high-humidity drift above 40°C is untested and is our immediate next chamber test before field trials."',
      },
      {
        id: 'fc-soft-3',
        topic: 'Teamwork',
        front: 'Why use [Blocking] vs [Nit] prefixes during peer code reviews?',
        back: 'It separates critical correctness or security fixes from minor style suggestions, keeping teammates unblocked and collaboration constructive.',
        example: 'Example: Tagging "[Nit] Rename x to voltageMv for clarity" lets a teammate merge urgent fixes after adjusting a variable name without feeling attacked.',
      },
      {
        id: 'fc-soft-4',
        topic: 'Critical Thinking',
        front: 'What is "steel-manning" a competing engineering design?',
        back: 'Articulating the strongest, clearest version of a teammate’s alternative before comparing trade-offs against your own proposal.',
        example: 'Example: "Maria’s SQLite design avoids network latency and simplifies deployment; let us compare that advantage against concurrent lab write needs."',
      },
    ],
    quiz: [
      {
        id: 'qz-soft-1',
        prompt: 'A supplier delays hardware delivery by 10 days right before your capstone demo. What is the best opening line to your industry sponsor?',
        options: [
          'Begin with 3 paragraphs explaining shipping customs history before mentioning the demo date.',
          'State clearly upfront: "Sensor delivery shifted by 10 days; here are two concrete options to keep our June 12 demo on track."',
          'Wait until 2 days before the demo in case the parcel magically clears early.',
        ],
        correctIndex: 1,
        explanation: 'Surfacing schedule risk early using BLUF paired with mitigation options builds stakeholder trust and preserves decision time.',
      },
      {
        id: 'qz-soft-2',
        prompt: 'Which code review comment reflects high emotional intelligence and technical clarity?',
        options: [
          '"Why would anyone write a nested loop here? Fix this."',
          '"[Blocking] Under 5,000 events this nested lookup becomes O(n^2) and may breach our 10ms budget—could we pre-index by deviceId?"',
          '"LGTM" without reading the file.',
        ],
        correctIndex: 1,
        explanation: 'Critiquing the artifact with quantified impact and a constructive suggestion respects the author while upholding performance.',
      },
    ],
    caseStudies: [
      {
        id: 'cs-soft-1',
        title: 'Firmware vs Dashboard Integration Blame Game',
        context: 'Two sub-teams stopped talking 48 hours before demo because JSON packet keys changed without notice.',
        decisionPrompt: 'How do you reset collaboration in 60 minutes without finger-pointing?',
        modelTakeaways: [
          'Put both sub-teams in front of one shared schema contract (`interface.json`) rather than Slack debates.',
          'Freeze one small end-to-end sample payload first so both sides validate against identical fixtures.',
          'Add a lightweight schema-check commit hook after the demo.',
        ],
      },
    ],
    exerciseRubrics: {
      'ss-communication': [
        'Leads with clear bottom-line timeline impact rather than burying bad news.',
        'Presents concrete mitigation options (e.g., hardware-in-the-loop simulator or backup sensor) and specific ask.',
      ],
      'ss-teamwork': [
        'Focuses on aligning around a shared JSON interface contract rather than assigning blame.',
        'Breaks deadlock via 1 joint debugging session and verified test payload.',
      ],
      'ss-critical-thinking': [
        'Questions benchmark workload realism, hardware parity, tail latency (p95/p99), and migration/maintenance cost.',
      ],
      'ss-creativity': [
        'Offers 3 distinct physical/electrical/firmware avenues (thermal conduction path, duty-cycle modulation, airflow geometry).',
      ],
      'ss-adaptability': [
        'Covers immediate hardware fallback (spare dev kit / logged replay) while still demonstrating validated software/control engineering to the jury.',
      ],
      'ss-time': [
        'Protects uninterrupted study blocks, breaks deliverables across the 6 days, and avoids all-nighter burnout.',
      ],
      'ss-public-speaking': [
        'States boundaries transparently without fabricating results and outlines concrete next validation steps.',
      ],
      'ss-eq': [
        'Opens privately with empathy, uncovers workload bottleneck, and rebalances short-term tasks fairly.',
      ],
    },
  },
  leadership: {
    dimensionKey: 'leadership',
    pdfGuide: {
      id: 'pdf-leadership',
      title: 'Engineering Leadership & Decision Casebook',
      subtitle: 'Reversible vs irreversible decisions, influence without rank, ethics escalation & post-mortems',
      fileUrl: '/guides/leadership-decision-cases.pdf',
      fileName: 'engishape-leadership-casebook.pdf',
      pagesLabel: 'PDF Casebook',
      topics: ['Two-Way vs One-Way Doors', 'Ethical Escalation', 'Conflict Facilitation', 'Blameless Post-Mortems'],
    },
    articles: [
      {
        id: 'art-lead-1',
        title: 'Making High-Stakes Technical Decisions Without Authority',
        sourceLabel: 'Built-in Leadership Brief (Sample Curriculum)',
        isExternal: false,
        readTime: '5 min read',
        summary: 'How student leads unify teammates through clear constraints, short written trade-off docs, and fair tie-breaking protocols.',
        keyTakeaways: [
          'Replace circular verbal debates with a 1-page comparison table of options vs shared criteria.',
          'Distinguish reversible experiments (ship fast) from irreversible lock-ins (review thoroughly).',
          'Never leave ethical or safety thresholds ambiguous.',
        ],
      },
    ],
    flashcards: [
      {
        id: 'fc-lead-1',
        topic: 'Decision Framing',
        front: 'What is the difference between a one-way-door decision and a two-way-door decision?',
        back: 'A one-way-door decision is difficult or expensive to reverse, so it needs careful consideration. A two-way-door decision is easier to reverse, so the team can test it and adjust.',
        example: 'One-way door: Locking the shared hardware-to-cloud JSON telemetry schema 3 weeks before your capstone defense. Two-way door: Trying a new chart color palette or internal helper function layout.',
      },
      {
        id: 'fc-lead-2',
        topic: 'Leadership Without Authority',
        front: 'How can a student lead a university project group effectively without having an official manager title?',
        back: 'Earn peer trust by clarifying shared goals, making task dependencies visible, checking in privately on blockers, and offering concrete solutions instead of giving orders.',
        example: 'Example: Sharing a 1-page interface agreement and asking "What do you need from us so firmware and dashboard sync by Thursday?" instead of demanding "Finish your code by Friday."',
      },
      {
        id: 'fc-lead-3',
        topic: 'Negotiation',
        front: 'What does BATNA mean in principled stakeholder negotiation?',
        back: 'Best Alternative To a Negotiated Agreement — knowing your realistic fallback option so you negotiate calmly from capacity evidence rather than pressure.',
        example: 'Example: Knowing you can deliver 2 thoroughly tested features as a solid baseline helps you decline cramming 5 untested features for a sponsor.',
      },
      {
        id: 'fc-lead-4',
        topic: 'Team Culture',
        front: 'What makes a post-mortem genuinely "blameless"?',
        back: 'Assuming teammates acted in good faith with the information available, and fixing missing checklists, staging environments, or docs rather than blaming a person.',
        example: 'Example: After a demo crash, adding an automated pre-demo staging checklist instead of blaming the student who pushed the last config change.',
      },
    ],
    quiz: [
      {
        id: 'qz-lead-1',
        prompt: 'Two teammates have argued for 4 days over SQL vs NoSQL with no progress. As project lead, what breaks the deadlock fairly?',
        options: [
          'Flip a coin or side with whichever teammate talks loudest.',
          'Hold a 20-minute matrix review scoring both options against concrete project constraints (consistency, query patterns, team familiarity) and pick the highest-fit option.',
          'Ask every member to use whichever database they prefer in separate modules.',
        ],
        correctIndex: 1,
        explanation: 'Anchoring disagreements to shared technical requirements removes ego and produces transparent, documented engineering decisions.',
      },
      {
        id: 'qz-lead-2',
        prompt: 'A sponsor asks to deploy a battery prototype tomorrow even though thermal testing above 40°C has not run. What is the right leadership response?',
        options: [
          'Ship silently and hope ambient temperatures stay cool.',
          'Explain the safety/reliability hazard concisely, refuse unverified release above tested limits, and propose a fast 24-hour thermal verification option.',
          'Accuse the sponsor of caring nothing about engineering.',
        ],
        correctIndex: 1,
        explanation: 'Technical leaders uphold safety margins transparently while offering constructive, fast verification paths.',
      },
    ],
    caseStudies: [
      {
        id: 'cs-lead-1',
        title: 'Resolving Architectural Deadlock Before Capstone Freeze',
        context: 'Firmware and cloud teammates disagree on changing telemetry schemas 3 weeks before jury defense.',
        decisionPrompt: 'How do you preserve integration stability without stifling legitimate performance fixes?',
        modelTakeaways: [
          'Quantify exact hours needed to adapt clients before defense day.',
          'Freeze the external wire contract immediately while allowing strictly internal buffer refactoring behind an adapter.',
        ],
      },
    ],
    exerciseRubrics: {
      'ld-vision': [
        'Distinguishes reversible refactoring from risky interface churn before integration freeze.',
        'Establishes clear quantitative criteria and ADR documentation.',
      ],
      'ld-influence': [
        'Restores clarity through shared agenda, explicit task ownership, and respectful 1-on-1 engagement.',
      ],
      'ld-conflict': [
        'Centers debate on objective workload/consistency metrics rather than personal opinions.',
      ],
      'ld-ethics': [
        'Clearly documents thermal failure hazards and proposes a bounded test protocol instead of unverified deployment.',
      ],
      'ld-negotiation': [
        'Proposes realistic tiered feature delivery protecting test quality over cramming 5 half-baked features.',
      ],
      'ld-coaching': [
        'Designs a blameless timeline analysis followed by automated pre-demo CI/staging checks.',
      ],
    },
  },
  management: {
    dimensionKey: 'management',
    pdfGuide: {
      id: 'pdf-management',
      title: 'Engineering Project Management Field Guide',
      subtitle: 'WBS decomposition, Critical Path Method, RACI matrices, Risk Registers & BOM budgeting',
      fileUrl: '/guides/project-management-wbs-raci-guide.pdf',
      fileName: 'engishape-project-management-guide.pdf',
      pagesLabel: 'PDF Field Guide',
      topics: ['WBS & Critical Path', 'RACI Accountability', 'Risk Register (L x I)', 'BOM & ROI Planning'],
    },
    articles: [
      {
        id: 'art-mg-1',
        title: 'WBS, RACI & Risk Buffers for Multi-Month Engineering Projects',
        sourceLabel: 'Built-in Management Note (Sample Curriculum)',
        isExternal: false,
        readTime: '6 min read',
        summary: 'Practical templates for breaking semester capstones into verifiable 4–24 hour tasks and catching procurement bottlenecks early.',
        keyTakeaways: [
          'Every task in a Work Breakdown Structure needs an explicit Definition of Done (DoD).',
          'Assign exactly ONE Accountable (A) owner per row of a RACI matrix.',
          'Always reserve 15–20% schedule & hardware budget contingency for integration surprises.',
        ],
      },
    ],
    flashcards: [
      {
        id: 'fc-mg-1',
        topic: 'RACI',
        front: 'How many Accountable (A) owners should any single deliverable have in a RACI matrix?',
        back: 'Exactly ONE. Multiple "Accountable" owners dilute final sign-off and lead to dropped handoffs.',
        example: 'Example: For "Capstone Demo Integration," one student is Accountable (A) for final sign-off while firmware and UI leads are Responsible (R) for their sub-tasks.',
      },
      {
        id: 'fc-mg-2',
        topic: 'Critical Path',
        front: 'Why must engineering managers monitor Critical Path tasks closely?',
        back: 'Any slip on a Critical Path task directly delays the final project milestone because zero schedule slack exists on that dependency chain.',
        example: 'Example: A 3-week custom PCB fabrication delay pushes back final hardware assembly unless firmware teams parallelize testing using dev boards.',
      },
      {
        id: 'fc-mg-3',
        topic: 'Risk Control',
        front: 'What four fields belong in an actionable Risk Register row?',
        back: 'Risk Description, Likelihood x Impact Score, Preventive Action + Observable Trigger, and Assigned Owner + Fallback Plan.',
        example: 'Example: "Sensor shipment delay | High x High | Trigger: No tracking by Day 10 -> Fallback: Switch to borrowed lab MPU-6050 unit (Owner: Sara)."',
      },
    ],
    quiz: [
      {
        id: 'qz-mg-1',
        prompt: 'A stakeholder asks for wireless OTA updates 2 weeks before hardware freeze without adjusting the deadline. What should the project manager do first?',
        options: [
          'Accept silently and ask students to skip integration tests.',
          'Assess impact on the critical path/testing budget and present options: defer OTA to v1.1 after freeze, or extend the freeze date.',
          'Remove safety documentation to make room.',
        ],
        correctIndex: 1,
        explanation: 'Effective project management surfaces scope/time/quality trade-offs transparently via structured change control.',
      },
      {
        id: 'qz-mg-2',
        prompt: 'At 50% milestone completion, two burned drivers consumed 75% of hardware funds. Which control step restores project viability?',
        options: [
          'Keep buying premium parts until the budget runs out at 80% completion.',
          'Audit remaining BOM needs, defer nice-to-have accessories, add current-limiting bench protection, and lock a 15% reserve.',
          'Stop testing hardware completely.',
        ],
        correctIndex: 1,
        explanation: 'Re-baselining remaining spend while fixing the hardware protection root cause protects core deliverable completion.',
      },
    ],
    caseStudies: [
      {
        id: 'cs-mg-1',
        title: 'Decoupling 3-Week PCB Lead Time From Firmware Sprints',
        context: 'Waiting for fabricated PCBs stalls firmware developers for 30% of the semester unless simulated.',
        decisionPrompt: 'How do you keep firmware and hardware teams productive in parallel?',
        modelTakeaways: [
          'Place PCB schematic freeze and ordering on Week 2 Critical Path.',
          'Unblock firmware engineers immediately using off-the-shelf eval boards + pin-compatible Hardware Abstraction Layers (HAL).',
        ],
      },
    ],
    exerciseRubrics: {
      'mg-pm': [
        'Quantifies impact of OTA scope creep on testing window and proposes clear phased deferral vs timeline shift.',
      ],
      'mg-agile': [
        'Diagnoses oversized tickets, unclear Definition of Done, or mid-sprint scope creep with actionable adjustments.',
      ],
      'mg-coordination': [
        'Assigns single Accountable owners per sub-team deliverable and defines explicit interface freeze checkpoints.',
      ],
      'mg-risk': [
        'Covers 3 distinct risks scored by Likelihood x Impact with preventive controls and observable fallback triggers.',
      ],
      'mg-budget': [
        'Separates critical BOM items from deferrable items and addresses protecting replacement drivers from repeat damage.',
      ],
      'mg-innovation': [
        'Defines explicit 2-week test criteria (accuracy, latency, cost) and clear go/kill decision rule.',
      ],
    },
  },
};

export interface CareerResourceItem {
  id: string;
  type: 'Course' | 'Article' | 'Checklist' | 'Guide';
  title: string;
  durationOrFormat: string;
  summary: string;
  takeaways: string[];
  pdfUrl?: string;
}

export const CAREER_COURSES_AND_ARTICLES: CareerResourceItem[] = [
  {
    id: 'car-course-1',
    type: 'Course',
    title: 'Engineering Internship & PFE Search Strategy (4-Week Plan)',
    durationOrFormat: '4 Structured Modules',
    summary: 'Target ideal engineering teams, document GitHub/portfolio proof, track outreach cleanly, and convert interviews into offers.',
    takeaways: [
      'Week 1: Audit target companies, labs, and technical projects matching your specialization.',
      'Week 2: Assemble 1-page ATS-clean CV and project READMEs with measured benchmarks.',
      'Week 3: Send personalized inquiry emails to hiring engineers and faculty labs (never mass copy-paste).',
      'Week 4: Rehearse 5 STAR behavioral stories and 2 deep architecture walkthroughs.',
    ],
  },
  {
    id: 'car-guide-cv',
    type: 'Guide',
    title: 'Engineering CV & Portfolio Blueprint (Templates & Rules Only)',
    durationOrFormat: 'PDF Guide Available',
    summary: 'Clean 1-page structure, strong Action + Context + Result bullets, and portfolio sanity checks without AI auto-writing.',
    takeaways: [
      'Keep layout single-column, crisp, and scannable in under 20 seconds.',
      'Quantify real outcomes (latency, efficiency, reliability, scope) you actually built and can defend live.',
      'Never include decorative percentage bars for skills or unverified buzzwords.',
    ],
    pdfUrl: '/guides/engineering-cv-structure-guide.pdf',
  },
  {
    id: 'car-article-linkedin',
    type: 'Article',
    title: 'Optimizing LinkedIn for Engineering Recruiters & Labs',
    durationOrFormat: '5 min read · Built-in Guide',
    summary: 'Turn your headline, About section, and Featured projects into an authentic engineering showcase.',
    takeaways: [
      'Headline formula: [Year & Major] at [School] | [2 Core Domains] | Seeking [Internship/Role & Date].',
      'Pin 2–3 real engineering artifacts in Featured (GitHub repos, architecture diagrams, demo videos, technical PDF reports).',
      'Connect thoughtfully with alumni from ENSIASD, ENSIAS, ENSA, ENSAM, and target labs with a concise 2-line note.',
    ],
  },
  {
    id: 'car-guide-interview',
    type: 'Guide',
    title: 'Technical & STAR Behavioral Interview Playbook',
    durationOrFormat: 'Structured Question Bank',
    summary: 'Prepare crisp answers for debugging walk-throughs, architecture trade-offs, and conflict/teamwork behavioral prompts.',
    takeaways: [
      'Think aloud during technical questions: clarify constraints -> brute-force baseline -> optimize bottlenecks -> verify edge cases.',
      'Use STAR (Situation, Task, Action, Result) keeping 60% of speaking time on YOUR concrete engineering actions and verified results.',
      'Prepare 3 thoughtful questions for interviewers about team testing standards, mentorship, and roadmap challenges.',
    ],
  },
];

export const CAREER_APPLICATION_CHECKLIST = [
  'CV tailored to 1 page highlighting relevant technical projects and tools',
  'GitHub or engineering portfolio links tested in an incognito browser window',
  'All CV metrics verified against actual project measurements (defensible in live Q&A)',
  'Motivation / Cover Letter reviewed via Academic Writing Lab Draft Mentor (if using AI review)',
  'Academic transcripts and enrollment certificate exported as clean PDFs',
  '1–2 faculty or internship supervisors notified >= 3 weeks before reference deadlines',
  '5 STAR stories and 1 deep technical project defense rehearsed aloud',
];

export const INTERVIEW_PREP_QA = [
  {
    id: 'iq-1',
    category: 'Technical Deep Dive',
    question: 'Walk me through the hardest bug or system failure you fixed on a project.',
    howToAnswer:
      'State the symptom cleanly, explain how you isolated variables systematically (logs, oscilloscope, minimal repro), describe the root cause and fix, and note the safeguard you added afterward.',
  },
  {
    id: 'iq-2',
    category: 'Architecture Trade-Offs',
    question: 'Tell me about a time you chose between two technical designs under deadline pressure.',
    howToAnswer:
      'Contrast both options objectively across latency, cost, maintainability, and delivery time—prove you made a reasoned engineering trade-off rather than picking blindly.',
  },
  {
    id: 'iq-3',
    category: 'Teamwork & Conflict (STAR)',
    question: 'Describe a disagreement with a teammate and how you resolved it.',
    howToAnswer:
      'Focus on aligning around project requirements rather than ego. Explain how you listened first, compared both approaches against shared criteria, and stabilized the collaboration.',
  },
  {
    id: 'iq-4',
    category: 'Limits & Integrity',
    question: 'What is one limitation or weakness in your graduation / capstone project?',
    howToAnswer:
      'Own a real boundary honestly (e.g., tested only indoors or under static load) and immediately describe how you would validate the missing condition in the next iteration.',
  },
];

export interface WritingAreaATemplate {
  id: string;
  category: 'Reports' | 'Professional Emails' | 'Cover & Motivation Letters' | 'CVs';
  title: string;
  aiMentoringAllowed: boolean;
  summary: string;
  structureSteps: string[];
  annotatedExample: string;
  checklist: string[];
  pdfUrl: string;
  pdfLabel: string;
}

export const WRITING_AREA_A_TEMPLATES: WritingAreaATemplate[] = [
  {
    id: 'wa-report',
    category: 'Reports',
    title: 'Academic, PFE & Technical Engineering Report Guide',
    aiMentoringAllowed: true,
    summary:
      'Structured anatomy for Internship Reports, Final-Year PFE Theses, and Technical Lab Reports (Abstract -> Context -> State of the Art -> Design -> Experimental Validation -> Conclusion).',
    structureSteps: [
      'Abstract (150–250 words): Context + Problem Gap + Method + Principal Measured Result.',
      'Introduction: Scope boundaries, concrete engineering objectives, and report roadmap.',
      'Methodology & Architecture: Reproducible parameters, component choices, and baseline trade-offs.',
      'Results & Discussion: Numbered figures/tables with SI units, error bars, and honest limitations.',
    ],
    annotatedExample:
      '[WEAK]: "The model worked really well and helped the company save money."\n[STRONG + ANNOTATED]: "Across a 14-day holdout test on two induction motors, the quantized 1D-CNN achieved 94.2% F1-score with 8.4 ms average inference latency (improving baseline thresholding by 19%)." -> Note: Replace vague adjectives with test horizon, dataset scope, and measured metrics.',
    checklist: [
      'Problem statement is clearly separated from general background',
      'Every figure/table is numbered and explicitly referenced in prose',
      'Measurements include SI units and uncertainty bounds',
      'Conclusion aligns directly with initial objectives without overclaiming',
    ],
    pdfUrl: '/guides/academic-report-writing-template.pdf',
    pdfLabel: 'Download Report Structure Template (PDF)',
  },
  {
    id: 'wa-email',
    category: 'Professional Emails',
    title: 'Internship, Research Inquiry & Follow-Up Emails',
    aiMentoringAllowed: true,
    summary:
      'Concise, respectful email structures for contacting engineering recruiters, lab directors, and academic supervisors without sounding generic.',
    structureSteps: [
      'Specific Subject Line: Role/Topic + Your Year & Major + Availability Window.',
      'Opening Context (1–2 lines): Reference genuine alignment with the lab paper or engineering product.',
      'Evidence Hook (2–3 lines): Highlight one concrete project outcome matching their work.',
      'Clean Close: Low-friction 15-minute call request + attached CV/transcript.',
    ],
    annotatedExample:
      '[WEAK]: "Hi Prof, I like robotics, do you have any internship for me? Check my CV."\n[STRONG + ANNOTATED]: "Dear Prof. Alami, As a 4th-year Embedded Systems student at ENSIAS, I read your recent paper on UWB indoor localization... In my recent capstone, I implemented an EKF fusion node with <8 cm drift." -> Note: Shows specific preparation and concise evidence.',
    checklist: [
      'Subject line states exact purpose and timing clearly',
      'Body fits comfortably under 160 words without filler flattery',
      'Attachments mentioned in text are actually attached before sending',
    ],
    pdfUrl: '/guides/professional-email-and-letters-templates.pdf',
    pdfLabel: 'Download Emails & Letters Pack (PDF)',
  },
  {
    id: 'wa-letter',
    category: 'Cover & Motivation Letters',
    title: 'Cover Letters & Scholarship Motivation Letters',
    aiMentoringAllowed: true,
    summary:
      '4-paragraph narrative arc connecting your engineering fundamentals, measurable project evidence, host lab/company fit, and post-program goals.',
    structureSteps: [
      'Paragraph 1 — Motivation & Focus: Target role/scholarship and core engineering trajectory.',
      'Paragraph 2 — Evidence of Rigor: One detailed project or internship story with real outcomes.',
      'Paragraph 3 — Host Fit: Specific labs, courses, or industrial challenges you want to tackle there.',
      'Paragraph 4 — Commitment & Close: Readiness timeline and courteous sign-off.',
    ],
    annotatedExample:
      '[WEAK]: "I am very passionate and hardworking so your famous university is my dream."\n[STRONG + ANNOTATED]: "While validating a 3-axis solar tracker during my junior lab, I encountered ADC quantization noise at low irradiance—motivating me to pursue your Master track in Adaptive Control Systems." -> Note: Anchors motivation in specific engineering experience.',
    checklist: [
      'Every claim of passion or skill is backed by a concrete project example',
      'Zero leftover [Company] or [University] template placeholders',
      'Length strictly fits 1 single page (~320–420 words)',
    ],
    pdfUrl: '/guides/professional-email-and-letters-templates.pdf',
    pdfLabel: 'Download Emails & Letters Pack (PDF)',
  },
  {
    id: 'wa-cv',
    category: 'CVs',
    title: 'Engineering CV Structure, Formatting & Self-Audit Guide',
    aiMentoringAllowed: false,
    summary:
      'Templates and educational guidelines ONLY (AI CV creation/editing is intentionally disabled so your CV strictly reflects authentic, student-verified experience).',
    structureSteps: [
      'Header: Full Name, City/Country, Email, Phone, GitHub, LinkedIn.',
      'Education: School/University, Filière/Specialization, Expected Graduation Year, Relevant Coursework.',
      'Technical Skills: Grouped honestly (Languages, Frameworks/Tools, Hardware/CAD, Languages).',
      'Experience & Key Engineering Projects: 2–3 Action + Context + Measurable Result bullets each.',
    ],
    annotatedExample:
      '[WEAK]: "Responsible for building a backend portal for student grades."\n[STRONG + ANNOTATED]: "Engineered REST API endpoints in TypeScript and PostgreSQL with composite indexing, reducing dashboard query latency from 420 ms to 95 ms across 1,200 test records." -> Note: Quantified engineering outcome.',
    checklist: [
      'Single-column, clean typography with zero skill percentage bars',
      'Zero fabricated metrics or tools you cannot explain in an interview',
      'GitHub/portfolio URLs verified active and properly documented',
    ],
    pdfUrl: '/guides/engineering-cv-structure-guide.pdf',
    pdfLabel: 'Download Engineering CV Guide (PDF)',
  },
];

export const ENTREPRENEURSHIP_LESSONS = [
  {
    id: 'ent-l1',
    title: '1. Evidence-First Problem Discovery (Before Writing Code)',
    duration: '10 min lesson',
    summary: 'How to run non-leading customer interviews that reveal expensive industrial bottlenecks instead of polite compliments.',
    bullets: [
      'Ask about the last time the user faced the problem, what workaround they used, and how many hours/dirhams it cost.',
      'Never pitch your prototype during the first 15 minutes of discovery—listen for concrete past behavior.',
      'Look for frequent, urgent pains where customers already spend time or budget on a clumsy workaround.',
    ],
  },
  {
    id: 'ent-l2',
    title: '2. Aligning Value Propositions With Customer Segments',
    duration: '12 min lesson',
    summary: 'Connecting technical metrics (ms latency, accuracy %, kWh saved) to real operational buyers and budgets.',
    bullets: [
      'Distinguish the Technical User (e.g., maintenance engineer) from the Economic Buyer (e.g., plant operations director).',
      'Translate product features into quantified value: downtime avoided, hours reclaimed, or scrap reduced.',
      'Focus early pilots on one sharp segment rather than "all factories or students".',
    ],
  },
  {
    id: 'ent-l3',
    title: '3. Engineering Startup Unit Economics & Pilot Design',
    duration: '12 min lesson',
    summary: 'Sanity-checking hardware BOM margins, cloud costs, CAC payback, and 30-day pilot conversion criteria.',
    bullets: [
      'Unit Contribution Margin = Price per Unit - Variable BOM, Installation, Cloud & Support Cost.',
      'Break-Even Units = Monthly Fixed Overhead / Unit Contribution Margin.',
      'Agree on concrete 30-day pilot success metrics before deploying hardware on a partner site.',
    ],
  },
];

export const ENTREPRENEURSHIP_FLASHCARDS: FlashcardItem[] = [
  {
    id: 'fc-ent-1',
    topic: 'Discovery',
    front: 'Why is asking "Would you buy my sensor app?" a bad interview question?',
    back: 'Future hypothetical questions elicit polite "yes" answers. Ask instead about concrete past behavior and actual costs.',
    example: 'Example: Ask "Walk me through the last time a conveyor motor stopped unexpectedly — how many hours did repairs take and how did you log it?"',
  },
  {
    id: 'fc-ent-2',
    topic: 'Economics',
    front: 'What happens if Variable Cost per unit exceeds Unit Price?',
    back: 'Unit contribution margin is negative — every additional customer loses money faster regardless of total sales volume.',
    example: 'Example: Selling a sensor kit for $90/month when cellular SIM, cloud storage, and support cost $110/month loses $20 per new customer.',
  },
  {
    id: 'fc-ent-3',
    topic: 'Validation',
    front: 'What is a "Concierge" or "Wizard-of-Oz" MVP?',
    back: 'Delivering the core customer value manually behind a lightweight workflow to verify real demand before spending months automating complex software.',
    example: 'Example: Emailing weekly PDF vibration anomaly reports generated manually by your engineering team before building a full multi-tenant SaaS portal.',
  },
];

export const ENTREPRENEURSHIP_QUIZ: QuizQuestion[] = [
  {
    id: 'qz-ent-1',
    prompt: 'Your hardware startup has $4,500 monthly fixed costs, sells monitoring kits at $280/month, and incurs $100/month in cellular/support variable costs. How many active customers reach break-even?',
    options: ['16 customers', '25 customers', '45 customers'],
    correctIndex: 1,
    explanation: 'Contribution margin = $280 - $100 = $180/month. Break-even = $4,500 / $180 = 25 customers.',
  },
  {
    id: 'qz-ent-2',
    prompt: 'During 8 customer discovery interviews, plant engineers politely praise your idea, yet zero currently track motor downtime or spend budget on maintenance tools. What does this signal?',
    options: [
      'Strong urgency to raise pre-seed funding immediately',
      'Weak problem urgency—you may be solving a "nice-to-have" rather than a painful funded bottleneck',
      'A need for a more colorful mobile logo',
    ],
    correctIndex: 1,
    explanation: 'Lack of existing workarounds or budget spend indicates low urgency; pivot toward segments already incurring visible downtime costs.',
  },
];

export const ENTREPRENEURSHIP_CASE_STUDIES = [
  {
    id: 'ent-case-1',
    title: 'Smart Irrigation Valve Startup Pivot (AgriTech Hardware -> Scheduling SaaS)',
    context:
      'An engineering student team designed a custom solar-powered solenoid controller, but hardware certification, custom enclosures, and field repairs consumed 8 months with only 2 small farm pilots.',
    diagnosis:
      'High upfront hardware BOM and rural field service trips destroyed unit margins, while farms already owned standard timers.',
    keyLesson:
      'Interviewing cooperative managers showed the true paid bottleneck was water allocation scheduling across shared wells—leading the team to integrate with existing controllers via lightweight telemetry.',
  },
  {
    id: 'ent-case-2',
    title: 'Cold-Chain Telemetry for Regional Pharma Logistics',
    context:
      'By interviewing 14 pharmacy distributors, founders discovered regulatory audit compliance (automated PDF temperature logs) drove faster purchasing than generic "AI analytics".',
    diagnosis:
      'Anchoring the Business Model Canvas around compliance fines unlocked clear ROI and paid 60-day pilots.',
    keyLesson:
      'Pair deep technical sensing with the exact operational workflow or compliance artifact the economic buyer already values.',
  },
];
