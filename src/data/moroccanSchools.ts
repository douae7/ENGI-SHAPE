export interface MoroccanSchoolCatalogItem {
  id: string;
  shortName: string;
  fullName: string;
  university: string;
  cities: string;
  category: 'AI & Digital' | 'Engineering Cycle' | 'Preparatory & Tech' | 'Business & Management';
  filieres: string[];
  professorTip: string;
}

export const MOROCCAN_SCHOOLS_CATALOG: MoroccanSchoolCatalogItem[] = [
  {
    id: 'ensiasd',
    shortName: 'ENSIASD Taroudannt',
    fullName:
      'ENSIASD — National School of Artificial Intelligence and Data Sciences',
    university: 'Ibn Zohr University (Taroudannt)',
    cities: 'Taroudannt',
    category: 'AI & Digital',
    filieres: [
      'Information Systems Management & Governance (MGSI)',
      'Data Science & Artificial Intelligence (Data & AI)',
      'Software Engineering (GL)',
      'IT Security & Digital Trust (IT Security)',
    ],
    professorTip:
      'At ENSIASD Taroudannt, pair your MGSI, Data & AI, Software Engineering, or IT Security coursework with reproducible GitHub architectures and capstone engineering reports.',
  },
  {
    id: 'ensias',
    shortName: 'ENSIAS Rabat',
    fullName: 'ENSIAS — National School of Computer Science and Systems Analysis',
    university: 'Mohammed V University of Rabat',
    cities: 'Rabat',
    category: 'AI & Digital',
    filieres: [
      'Software Engineering (GL)',
      'Artificial Intelligence & Data Science (IADS)',
      'Information Systems Security (ISS)',
      'Business Intelligence & Analytics (BIA)',
      'Smart Supply Chain & Logistics (SSCL)',
      'Embedded & Mobile Systems Engineering (IoT / e-MBI)',
      'Cloud & IoT Engineering',
    ],
    professorTip:
      'For ENSIAS students, combine deep software and AI systems mastery with Agile leadership and crisp architectural communication for competitive international internships.',
  },
  {
    id: 'eniad',
    shortName: 'ENIAD Berkane',
    fullName: 'ENIAD — National School of Artificial Intelligence and Digital Technology',
    university: 'Mohammed First University (Oujda / Berkane)',
    cities: 'Berkane',
    category: 'AI & Digital',
    filieres: [
      'Artificial Intelligence & Data Science',
      'Software Engineering & Digital Development',
      'Cybersecurity & Cloud Infrastructure',
      'IoT & Embedded Systems',
      'Decision Support & Information Systems',
    ],
    professorTip:
      'At ENIAD Berkane, build end-to-end digital and AI prototypes backed by strong mathematical rigor and clear validation metrics.',
  },
  {
    id: 'ensa',
    shortName: 'ENSA Morocco',
    fullName: 'ENSA — National Schools of Applied Sciences',
    university: 'ENSA Morocco Network (Kenitra, Marrakech, Agadir, Tangier, Fez, Oujda, Tetouan, Safi...)',
    cities: 'Kenitra · Marrakech · Agadir · Tangier · Fez · Oujda · Tetouan · El Jadida · Khouribga',
    category: 'Engineering Cycle',
    filieres: [
      'Computer Engineering',
      'Data Engineering & Artificial Intelligence',
      'Cybersecurity & Cloud Computing',
      'Industrial Engineering & Logistics',
      'Electrical Engineering & Renewable Energy',
      'Mechatronics & Robotics',
      'Telecommunications Systems & Networks',
      'Mechanical & Automated Systems Engineering',
      'Civil Engineering',
    ],
    professorTip:
      'ENSA engineers thrive when strong analytical foundations meet practical project management, risk analysis, and confident defense of technical trade-offs.',
  },
  {
    id: 'ensam',
    shortName: 'ENSAM Morocco',
    fullName: 'ENSAM — National School of Arts and Crafts (Engineering)',
    university: 'ENSAM Network (Meknes, Casablanca, Rabat)',
    cities: 'Meknes · Casablanca · Rabat',
    category: 'Engineering Cycle',
    filieres: [
      'Mechanical & Manufacturing Engineering',
      'Electromechanical & Industrial Systems Engineering',
      'Industrial Engineering & Artificial Intelligence',
      'Mechatronics & Robotics',
      'Energy Engineering & Renewable Power',
      'Civil Engineering & Sustainable Construction',
    ],
    professorTip:
      'As an Arts & Crafts engineer, unite hands-on industrial design and mechatronics with modern data telemetry and cross-functional team leadership.',
  },
  {
    id: 'insea',
    shortName: 'INSEA / INPT / EMI',
    fullName: 'Rabat Engineering & Quantitative Schools (INSEA, INPT, EMI, ENSMR)',
    university: 'Rabat Engineering & Quantitative Institutions',
    cities: 'Rabat',
    category: 'Engineering Cycle',
    filieres: [
      'Data & Software Engineering (DSE — INSEA)',
      'Data Science & Statistics (INSEA)',
      'Actuarial Science & Finance (INSEA)',
      'Operations Research & Decision Science (INSEA)',
      'IT Consulting, Cloud & Cybersecurity (INPT)',
      'Computer / Industrial / Civil / Electrical Engineering (EMI)',
    ],
    professorTip:
      'Leverage your strong quantitative and systems rigor by pairing modeling accuracy with clear executive storytelling for industry stakeholders.',
  },
  {
    id: 'cpge',
    shortName: 'CPGE Morocco',
    fullName: 'CPGE — Preparatory Classes for Engineering Schools',
    university: 'CPGE Centers (MP, PSI, TSI, ECS/ECT)',
    cities: 'National Network',
    category: 'Preparatory & Tech',
    filieres: [
      'MPSI / MP (Mathematics & Physics)',
      'PCSI / PSI (Physics & Engineering Sciences)',
      'TSI (Technology & Industrial Sciences)',
      'ECS / ECT (Economics & Management Track)',
    ],
    professorTip:
      'During CPGE, structure your problem-solving method, master TIPE scientific research methodology, and prepare early for national entrance exams (CNC) and engineering tracks.',
  },
  {
    id: 'est',
    shortName: 'EST Morocco',
    fullName: 'EST — Higher Schools of Technology (DUT / Professional BSc)',
    university: 'EST Morocco Network (Casablanca, Sale, Agadir, Fez, Meknes, Oujda, Safi...)',
    cities: 'National Network',
    category: 'Preparatory & Tech',
    filieres: [
      'Computer Engineering (CS)',
      'Networks & Telecommunications',
      'Electrical Engineering & Industrial Computing',
      'Thermal & Energy Engineering',
      'Industrial Engineering & Maintenance',
      'Management & Finance Techniques',
    ],
    professorTip:
      'Turn your hands-on EST labs and technical internships into documented engineering artifacts to stand out for degree transfers and industry roles.',
  },
  {
    id: 'fst',
    shortName: 'FST Morocco',
    fullName: 'FST — Faculties of Sciences and Technologies',
    university: 'FST Network (Settat, Mohammedia, Tangier, Fez, Marrakech, Beni Mellal, Errachidia)',
    cities: 'National Network',
    category: 'Preparatory & Tech',
    filieres: [
      'MIP (Mathematics, Computer Science, Physics)',
      'MIPC (Mathematics, Computer Science, Physics, Chemistry)',
      'Software Engineering & Information Systems (Engineering / MSc)',
      'Data Science & Big Data',
      'Electrical Engineering & Automated Systems',
      'Process & Materials Engineering',
      'BCG (Biology, Chemistry, Geology)',
    ],
    professorTip:
      'At FST, connect your foundational science and engineering degree rigor with structured academic writing and applied research methodology.',
  },
  {
    id: 'encg',
    shortName: 'ENCG Morocco',
    fullName: 'ENCG — National Schools of Business and Management',
    university: 'ENCG Morocco Network (Settat, Casablanca, Agadir, Tangier, Marrakech, Kenitra, Oujda...)',
    cities: 'National Network',
    category: 'Business & Management',
    filieres: [
      'Information Systems & Management',
      'Logistics & Supply Chain Management',
      'Audit & Management Control',
      'Financial & Accounting Management',
      'Marketing & Commercial Strategy',
      'International Business',
    ],
    professorTip:
      'ENCG students gain a decisive edge by blending strategic management, data-driven decision-making, and cross-disciplinary fluency with technical teams.',
  },
];

export const ALL_MOROCCAN_FILIERES: string[] = Array.from(
  new Set(MOROCCAN_SCHOOLS_CATALOG.flatMap((s) => s.filieres))
);
