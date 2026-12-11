export type ThemeMode = 'light' | 'dark';

export type AppView =
  | 'landing'
  | 'auth'
  | 'onboarding'
  | 'dashboard'
  | 'profile'
  | 'development'
  | 'hard-skills'
  | 'soft-skills'
  | 'leadership'
  | 'management'
  | 'problem-solving'
  | 'writing-lab'
  | 'research'
  | 'communication'
  | 'career-dev'
  | 'opportunities'
  | 'entrepreneurship'
  | 'tracker'
  | 'ai-mentor'
  | 'roadmap'
  | 'achievements'
  | 'settings-account'
  | 'settings-preferences';

export interface StudentProfile {
  uid: string;
  fullName: string;
  email: string;
  country: string;
  university: string;
  engineeringSchool: string;
  specialization: string;
  academicLevel: string;
  academicYear: string;
  graduationYear: string;
  preferredLanguage: string;
  technicalSkills: string[];
  softSkills: string[];
  managerialSkills: string[];
  skillProficiencies: Record<string, number>;
  interests: string[];
  desiredIndustry: string;
  careerGoals: string[];
  skillsToImprove: string[];
  currentObjective: string;
  theme: ThemeMode;
  onboardingCompleted: boolean;
  headline?: string;
  bio?: string;
  location?: string;
  github?: string;
  linkedin?: string;
  website?: string;
}

export type DocumentStatus = 'Draft' | 'In Review' | 'Polished' | 'Final';

export type AcademicDocType =
  | 'Internship Report'
  | 'Final-Year Project Report'
  | 'Technical Report'
  | 'Research Paper'
  | 'Essay'
  | 'Project Documentation'
  | 'Executive Summary'
  | 'Abstract'
  | 'Cover Letter'
  | 'Motivation Letter'
  | 'Professional Email'
  | 'Engineering CV';

export interface AcademicDocument {
  id: string;
  ownerId: string;
  title: string;
  docType: AcademicDocType | string;
  content: string;
  improvedContent?: string;
  status: DocumentStatus;
  wordCount: number;
  checklistCompleted: string[];
  updatedAt: string;
  createdAt: string;
}

export type ApplicationStatus =
  | 'Interested'
  | 'Preparing'
  | 'Applied'
  | 'Under Review'
  | 'Interview'
  | 'Accepted'
  | 'Rejected';

export interface OpportunityApplication {
  id: string;
  ownerId: string;
  company: string;
  position: string;
  applicationType: string;
  deadline: string;
  appliedDate: string;
  requiredDocs: string[];
  notes: string;
  status: ApplicationStatus;
  opportunityId?: string;
  updatedAt: string;
  createdAt: string;
}

export type OpportunityCategory =
  | 'International Internships'
  | 'Student Exchange Programs'
  | 'Erasmus+ Opportunities'
  | 'Scholarships'
  | 'International Competitions'
  | 'Summer Schools'
  | 'Research Internships'
  | 'Graduate Programs';

export interface GlobalOpportunity {
  id: string;
  title: string;
  organization: string;
  country: string;
  region: string;
  field: string;
  category: OpportunityCategory;
  funding: string;
  deadline: string;
  duration: string;
  eligibility: string;
  summary: string;
  requiredDocs: string[];
  officialUrl?: string;
  verificationNote: string;
  isSampleListing: true;
}

export type PortfolioItemKind =
  | 'skill'
  | 'project'
  | 'internship'
  | 'certification'
  | 'achievement'
  | 'language'
  | 'experience';

export interface PortfolioEntry {
  id: string;
  ownerId: string;
  kind: PortfolioItemKind;
  title: string;
  organization: string;
  period: string;
  description: string;
  tags: string[];
  link?: string;
  updatedAt: string;
  createdAt: string;
}

export interface ResearchProject {
  id: string;
  ownerId: string;
  title: string;
  topic: string;
  problemStatement: string;
  researchQuestion: string;
  hypothesis: string;
  methodology: string;
  citationStyle: 'IEEE' | 'APA';
  completedLessons: string[];
  updatedAt: string;
  createdAt: string;
}

export interface BusinessModelCanvasData {
  keyPartners: string;
  keyActivities: string;
  keyResources: string;
  valuePropositions: string;
  customerRelationships: string;
  channels: string;
  customerSegments: string;
  costStructure: string;
  revenueStreams: string;
}

export interface VentureWorkspace {
  id: string;
  ownerId: string;
  ventureName: string;
  problemStatement: string;
  canvas: BusinessModelCanvasData;
  validationChecklist: string[];
  updatedAt: string;
}

export interface DevelopmentProgress {
  completedSkillIds: string[];
  completedStepKeys: string[];
  completedChallengeIds: string[];
  completedRoadmapStages: string[];
  customObjectives: string[];
}

// Strictly limited AI draft-review types (Reports, Letters, Emails ONLY — no CV / LinkedIn / general chat)
export type AiSupportedDocType = 'report' | 'letter' | 'email';

export interface AiImportantCorrection {
  id: string;
  originalExcerpt: string;
  correctedExcerpt: string;
  explanation: string;
}

export interface AiFuturePriority {
  title: string;
  advice: string;
}

export interface AiDraftFeedbackResponse {
  documentType: AiSupportedDocType;
  overallAssessment: string;
  correctedVersion: string;
  importantCorrections: AiImportantCorrection[];
  futurePriorities: AiFuturePriority[];
  structureAndMethodologyFeedback: string[];
  missingInformationNotes: string[];
}

export interface AiResearchFeedbackResponse {
  advisoryDisclaimer: string;
  methodologicalSummary: string;
  researchQuestionClarity: string;
  logicalStructureFeedback: string[];
  methodologicalGaps: string[];
  alignmentCheck: {
    objectivesToMethods: string;
    methodsToConclusions: string;
    evidenceNeeds: string[];
  };
  nextRevisionSteps: string[];
}

export interface ToastNotification {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info' | 'warning';
}

export interface AppNotificationItem {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  read: boolean;
  targetView?: AppView;
}
