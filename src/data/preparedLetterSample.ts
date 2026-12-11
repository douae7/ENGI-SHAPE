import { AiDraftFeedbackResponse } from '../types/elevate';

export const PREPARED_LETTER_ORIGINAL = `Dear Hiring Manager,

I am writing to express my interest for a summer internship in your company. I am a first-year engineering student in Management and Information Systems Governance.

During my studies, I have develop skills in Python, data analysis and teamwork. I am particularly interested by projects that combine technology and business. Working on university projects have helped me organize tasks, solve problems and communicate with other students.

I would like to join your team to apply my knowledge in a professional environment and learning from experienced colleagues. I am motivated, curious and ready to contribute to your projects.

Thank you for considering my application. I am available to provide further informations and discuss my motivation in an interview.

Yours sincerely,
Hiba Majdoubi`;

export const PREPARED_LETTER_CORRECTED = `Dear Hiring Manager,

I am writing to express my interest in a summer internship at your company. I am a first-year engineering student in Management and Information Systems Governance.

During my studies, I have developed skills in Python, data analysis and teamwork. I am particularly interested in projects that combine technology and business. Working on university projects has helped me organize tasks, solve problems and communicate with other students.

I would like to join your team to apply my knowledge in a professional environment and learn from experienced colleagues. I am motivated, curious and ready to contribute to your projects.

Thank you for considering my application. I am available to provide further information and discuss my motivation in an interview.

Yours faithfully,
Hiba Majdoubi`;

export const PREPARED_LETTER_CLOSING_NOTE =
  "In formal British English, ‘Yours faithfully’ conventionally follows an unnamed greeting such as ‘Dear Hiring Manager.’";

export const PREPARED_LETTER_FEEDBACK: AiDraftFeedbackResponse = {
  documentType: 'letter',
  overallAssessment:
    'Your purpose is clear and your letter follows a logical structure. Review verb forms, prepositions and formal writing conventions.',
  correctedVersion: PREPARED_LETTER_CORRECTED,
  importantCorrections: [
    {
      id: 'sample-corr-1',
      originalExcerpt: '“interest for” / “interested by”',
      correctedExcerpt: '“interest in” / “interested in”',
      explanation: 'Use in to express interest in an opportunity or subject.',
    },
    {
      id: 'sample-corr-2',
      originalExcerpt: '“I have develop”',
      correctedExcerpt: '“I have developed”',
      explanation: 'The present perfect uses have + past participle.',
    },
    {
      id: 'sample-corr-3',
      originalExcerpt: '“Working on university projects have”',
      correctedExcerpt: '“…has”',
      explanation: 'The subject is the activity working, which takes a singular verb.',
    },
    {
      id: 'sample-corr-4',
      originalExcerpt: '“to apply … and learning”',
      correctedExcerpt: '“to apply … and learn”',
      explanation: 'Keep the two coordinated verbs in the same grammatical form.',
    },
    {
      id: 'sample-corr-5',
      originalExcerpt: '“further informations”',
      correctedExcerpt: '“further information”',
      explanation: 'Information is uncountable in English.',
    },
  ],
  futurePriorities: [],
  structureAndMethodologyFeedback: [],
  missingInformationNotes: [],
};

export function normalizeLetterTextForMatch(text: string): string {
  return text
    .replace(/[\u200B-\u200D\uFEFF\u00AD]/g, '')
    .replace(/[\u2010-\u2015\u2212]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .trim()
    .replace(/^(?:original letter\s*(?:[-:]\s*paste or upload this)?\s*:?\s*)/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const NORMALIZED_PREPARED_LETTER = normalizeLetterTextForMatch(PREPARED_LETTER_ORIGINAL);

export function isPreparedSampleLetterMatch(text: string): boolean {
  return normalizeLetterTextForMatch(text) === NORMALIZED_PREPARED_LETTER;
}
