import {
  AiDraftFeedbackResponse,
  AiResearchFeedbackResponse,
  AiSupportedDocType,
  StudentProfile,
} from '../types/elevate';

export class AiServiceError extends Error {
  code: string;
  constructor(message: string, code = 'AI_ERROR') {
    super(message);
    this.code = code;
  }
}

export const DOC_TYPE_MIN_WORDS: Record<AiSupportedDocType, number> = {
  report: 200,
  letter: 80,
  email: 30,
};

export function countReadableWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter((w) => /[a-zA-Z0-9\u00C0-\u024F]/.test(w)).length;
}

export function isReadableDraft(
  text: string,
  minWords = 15,
  minChars = 30
): boolean {
  const trimmed = text.trim();
  if (trimmed.length < minChars) return false;
  return countReadableWords(trimmed) >= minWords;
}

export function buildStudentAiContext(profile: StudentProfile) {
  return {
    university: profile.university,
    school: profile.engineeringSchool,
    specialization: profile.specialization,
    academicLevel: profile.academicLevel,
    currentYear: profile.academicYear,
  };
}

export async function checkAiHealth(): Promise<{ ok: boolean; aiConfigured: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { ok: false, aiConfigured: false };
    return await res.json();
  } catch {
    return { ok: false, aiConfigured: false };
  }
}

export async function reviewStudentDraft(params: {
  docType: AiSupportedDocType;
  draftText: string;
}): Promise<AiDraftFeedbackResponse> {
  const requiredWords = DOC_TYPE_MIN_WORDS[params.docType] ?? 80;
  const currentWords = countReadableWords(params.draftText);
  if (currentWords < requiredWords) {
    throw new AiServiceError(
      `Your ${params.docType} draft currently has ${currentWords} words. Please provide at least ${requiredWords} words before requesting feedback.`,
      'DRAFT_TOO_SHORT'
    );
  }

  const res = await fetch('/api/ai/review-draft', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AiServiceError(
      data.error || 'Unable to review your draft right now. Please try again.',
      data.code || `HTTP_${res.status}`
    );
  }
  return data as AiDraftFeedbackResponse;
}

export async function reviewResearchDraft(params: {
  sectionType: string;
  draftText: string;
  researchQuestion?: string;
  methodologyNotes?: string;
  citationStyle?: 'IEEE' | 'APA';
  specificDifficulty?: string;
}): Promise<AiResearchFeedbackResponse> {
  if (!isReadableDraft(params.draftText, 20, 100)) {
    throw new AiServiceError(
      'Please upload or paste a readable research report draft or section (at least 20 words / 100 characters) before requesting methodology feedback.',
      'DRAFT_REQUIRED'
    );
  }

  const res = await fetch('/api/ai/research-review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new AiServiceError(
      data.error || 'Unable to review your research draft right now. Please try again.',
      data.code || `HTTP_${res.status}`
    );
  }
  return data as AiResearchFeedbackResponse;
}
