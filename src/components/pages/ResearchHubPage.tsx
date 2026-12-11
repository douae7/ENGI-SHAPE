import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  FileDown,
  FileUp,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  RESEARCH_METHODOLOGY_LESSONS,
  SAMPLE_WRITING_DRAFTS,
} from '../../data/sampleData';
import {
  AiServiceError,
  countReadableWords,
  isReadableDraft,
  reviewResearchDraft,
} from '../../services/aiService';
import {
  AiResearchFeedbackResponse,
  ResearchProject,
} from '../../types/elevate';
import { SkeletonBlock } from '../ui/CommonUI';

interface ResearchDraftReviewPanelProps {
  defaultCitationStyle?: 'IEEE' | 'APA';
  defaultResearchQuestion?: string;
  defaultMethodologyNotes?: string;
  initialDraftText?: string;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

const RESEARCH_SECTIONS = [
  'Abstract & Problem Framing',
  'Introduction & Research Question',
  'Literature Review / Related Work',
  'Methodology & Experimental Design',
  'Results & Discussion Draft',
  'Research Proposal Excerpt',
];

export function ResearchDraftReviewPanel({
  defaultCitationStyle = 'IEEE',
  defaultResearchQuestion = '',
  defaultMethodologyNotes = '',
  initialDraftText = '',
  onNotify,
}: ResearchDraftReviewPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [sectionType, setSectionType] = useState(RESEARCH_SECTIONS[0]);
  const [citationStyle, setCitationStyle] = useState<'IEEE' | 'APA'>(
    defaultCitationStyle
  );
  const [researchQuestion, setResearchQuestion] = useState(
    defaultResearchQuestion
  );
  const [methodologyNotes, setMethodologyNotes] = useState(
    defaultMethodologyNotes
  );
  const [specificDifficulty, setSpecificDifficulty] = useState('');
  const [draftText, setDraftText] = useState(initialDraftText);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AiResearchFeedbackResponse | null>(null);

  const wordCount = useMemo(() => countReadableWords(draftText), [draftText]);
  const charCount = draftText.trim().length;
  const draftReady = useMemo(() => isReadableDraft(draftText, 20, 100), [draftText]);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const lower = file.name.toLowerCase();
    const isText =
      lower.endsWith('.txt') ||
      lower.endsWith('.md') ||
      lower.endsWith('.tex') ||
      file.type.startsWith('text/');

    if (!isText) {
      onNotify(
        'Unsupported file type',
        'Upload a readable .txt, .md, or .tex research draft—or paste your draft text directly.',
        'warning'
      );
      return;
    }

    if (file.size === 0) {
      onNotify(
        'Empty file rejected',
        'Please upload or paste a non-empty research draft.',
        'warning'
      );
      return;
    }

    if (file.size > 512000) {
      onNotify('File too large', 'Please upload a text draft under 500 KB.', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        onNotify(
          'No readable text found',
          'Uploaded file had no readable words. Please paste your research draft.',
          'warning'
        );
        return;
      }
      setDraftText(content);
      setResult(null);
      setErrorMsg(null);
      onNotify(
        'Research draft loaded',
        `Loaded "${file.name}" for methodological review.`,
        'success'
      );
    };
    reader.readAsText(file);
  };

  const handleReview = async () => {
    if (!draftReady) {
      setErrorMsg(
        'Please upload or paste your own written research draft or section (at least 20 words and 100 characters). Notes or titles alone do not unlock AI methodology feedback.'
      );
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await reviewResearchDraft({
        sectionType,
        draftText,
        researchQuestion: researchQuestion.trim() || undefined,
        methodologyNotes: methodologyNotes.trim() || undefined,
        citationStyle,
        specificDifficulty: specificDifficulty.trim() || undefined,
      });
      setResult(res);
      onNotify(
        'Methodology feedback ready',
        'Reviewed research question clarity, methodological alignment, and evidence needs.',
        'success'
      );
    } catch (err) {
      setErrorMsg(
        err instanceof AiServiceError
          ? err.message
          : 'Unable to review research draft right now.'
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] flex items-start gap-3">
        <Lock className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0] shrink-0 mt-0.5" />
        <div className="text-xs text-[#243B53] dark:text-[#CBDCEE] space-y-1 leading-relaxed">
          <p className="font-bold text-[#17324D] dark:text-white">
            Methodological Guidance Complementing Academic Supervision
          </p>
          <p>
            Submit your own research report draft or draft section below. This tool evaluates clarity, logical alignment, and unsupported claims—it never invents citations, DOIs, experimental findings, or full papers.
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#5E768D] dark:text-[#98B0C7] mb-1">
              Draft Section Type
            </label>
            <select
              value={sectionType}
              onChange={(e) => setSectionType(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
            >
              {RESEARCH_SECTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5E768D] dark:text-[#98B0C7] mb-1">
              Target Citation Convention
            </label>
            <select
              value={citationStyle}
              onChange={(e) => setCitationStyle(e.target.value as 'IEEE' | 'APA')}
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
            >
              <option value="IEEE">IEEE</option>
              <option value="APA">APA</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5E768D] dark:text-[#98B0C7] mb-1">
              Optional Research Question
            </label>
            <input
              type="text"
              value={researchQuestion}
              onChange={(e) => setResearchQuestion(e.target.value)}
              placeholder="Paste your primary RQ for alignment check"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538] text-[#17324D] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#5E768D] dark:text-[#98B0C7] mb-1">
              Optional Specific Difficulty
            </label>
            <input
              type="text"
              value={specificDifficulty}
              onChange={(e) => setSpecificDifficulty(e.target.value)}
              placeholder="e.g., Baseline comparison unclear"
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538] text-[#17324D] dark:text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-[#5E768D] dark:text-[#98B0C7] mb-1">
            Optional Methodology Context (Baseline / Dataset / Validation Plan)
          </label>
          <input
            type="text"
            value={methodologyNotes}
            onChange={(e) => setMethodologyNotes(e.target.value)}
            placeholder="Brief note about datasets, test benches, or advisor constraints..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538] text-[#17324D] dark:text-white"
          />
        </div>
      </div>

      {/* Draft Input */}
      <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-[#17324D] dark:text-white">
              Your Research Draft or Draft Section (Required)
            </span>
            <span
              className={`text-xs font-mono tabular-nums font-semibold ${
                draftReady
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {wordCount} words · {charCount} chars{' '}
              {draftReady ? '· Draft Ready' : '· Min 20 words / 100 chars required'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.tex,text/plain,text/markdown"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-medium text-[#17324D] dark:text-white hover:border-[#367FB8]"
            >
              <FileUp className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
              Upload .txt / .md
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftText(SAMPLE_WRITING_DRAFTS.research);
                setResult(null);
                setErrorMsg(null);
              }}
              className="px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]"
            >
              Load Sample Excerpt
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftText('');
                setResult(null);
                setErrorMsg(null);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#71869A] hover:text-[#17324D] dark:hover:text-white"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          value={draftText}
          onChange={(e) => {
            setDraftText(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          rows={8}
          placeholder="Paste your research abstract, introduction, literature review paragraph, or methodology draft here..."
          className="w-full p-5 text-sm leading-7 bg-white dark:bg-[#172C42] text-[#17324D] dark:text-[#EAF2FA] focus:outline-none resize-y"
        />

        <div className="px-5 py-3.5 border-t border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/70 dark:bg-[#132538] flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[#5E768D] dark:text-[#98B0C7]">
            {draftReady
              ? 'Draft length met. Request methodological feedback aligned with academic supervision.'
              : 'Paste or upload at least 20 readable words (100 chars) of your own research draft to unlock review.'}
          </p>
          <button
            type="button"
            disabled={!draftReady || loading}
            onClick={handleReview}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-600 dark:disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? 'Reviewing Methodology...' : 'Request Methodology Feedback'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-rose-800 dark:text-rose-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
          {draftReady && (
            <button
              type="button"
              onClick={handleReview}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold shrink-0"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          )}
        </div>
      )}

      {loading && (
        <div className="grid lg:grid-cols-2 gap-6">
          <SkeletonBlock className="h-52" />
          <SkeletonBlock className="h-52" />
        </div>
      )}

      {!loading && result && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200">
            <span className="font-bold">Academic Supervision Notice: </span>
            {result.advisoryDisclaimer}
          </div>

          <div className="grid lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-6 space-y-4">
              <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                  Methodological Assessment
                </h3>
                <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                  {result.methodologicalSummary}
                </p>

                <div className="p-3.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                  <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] mb-1">
                    Research Question Clarity
                  </p>
                  <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                    {result.researchQuestionClarity}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#17324D] dark:text-white mb-1.5">
                    Logical Structure Review
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-[#243B53] dark:text-[#CBDCEE]">
                    {result.logicalStructureFeedback.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
                <p className="text-xs font-bold text-[#17324D] dark:text-white">
                  Methodological Gaps to Address
                </p>
                <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE]">
                  {result.methodologicalGaps.map((gap) => (
                    <li key={gap}>{gap}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3 text-xs">
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                  Alignment Check: Objectives, Methods & Evidence
                </h3>
                <div className="p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                  <p className="font-bold text-[#17324D] dark:text-white mb-1">
                    Objectives to Methods
                  </p>
                  <p className="text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                    {result.alignmentCheck.objectivesToMethods}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                  <p className="font-bold text-[#17324D] dark:text-white mb-1">
                    Methods to Conclusions
                  </p>
                  <p className="text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                    {result.alignmentCheck.methodsToConclusions}
                  </p>
                </div>
                <div>
                  <p className="font-bold text-amber-800 dark:text-amber-400 mb-1">
                    Statements Requiring Verified Evidence or Citations
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[#243B53] dark:text-[#CBDCEE]">
                    {result.alignmentCheck.evidenceNeeds.map((ev) => (
                      <li key={ev}>{ev}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
                <p className="text-xs font-bold text-[#17324D] dark:text-white">
                  Recommended Next Revision Steps
                </p>
                <ol className="list-decimal pl-4 space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE]">
                  {result.nextRevisionSteps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ResearchHubPageProps {
  project: ResearchProject;
  onSaveProject: (updated: ResearchProject) => Promise<void>;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

const SOURCE_CRITERIA = [
  {
    id: 'peer-reviewed',
    label:
      'Published in a peer-reviewed journal, conference (IEEE/ACM/Springer), or verified repository',
  },
  {
    id: 'doi',
    label:
      'Verified official DOI, ISBN, or publisher record directly (not AI-generated citation)',
  },
  {
    id: 'reproducible',
    label:
      'Methodology states sample size, dataset/hardware setup, and error bounds',
  },
  {
    id: 'recent',
    label:
      'Recent enough for current engineering baseline (or foundational seminal paper)',
  },
  {
    id: 'independent',
    label:
      'No undisclosed commercial conflict of interest skewing benchmark claims',
  },
];

const PLANNING_CHECKLIST = [
  'Problem statement separated cleanly from broad societal background',
  'Primary research question uses testable, bounded variables (FINER criteria)',
  'At least 10 peer-reviewed baseline studies grouped thematically in Literature Review',
  'Control/baseline comparison and error metrics defined before data collection',
  'Supervisor reviewed research protocol and data ethics / hardware safety checks',
];

export function ResearchHubPage({
  project,
  onSaveProject,
  onNotify,
}: ResearchHubPageProps) {
  const [tab, setTab] = useState<'lessons' | 'builder' | 'sources' | 'mentor'>(
    'lessons'
  );
  const [selectedLessonId, setSelectedLessonId] = useState(
    RESEARCH_METHODOLOGY_LESSONS[0].id
  );
  const [draft, setDraft] = useState<ResearchProject>(project);
  const [saving, setSaving] = useState(false);

  // Source Evaluator state
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceChecks, setSourceChecks] = useState<string[]>([
    'peer-reviewed',
    'doi',
  ]);
  const [planChecks, setPlanChecks] = useState<string[]>([]);

  const selectedLesson =
    RESEARCH_METHODOLOGY_LESSONS.find((l) => l.id === selectedLessonId) ||
    RESEARCH_METHODOLOGY_LESSONS[0];

  const completedCount = draft.completedLessons?.length || 0;

  const toggleLessonComplete = async (lessonId: string) => {
    const exists = draft.completedLessons.includes(lessonId);
    const updatedList = exists
      ? draft.completedLessons.filter((id) => id !== lessonId)
      : [...draft.completedLessons, lessonId];
    const next = {
      ...draft,
      completedLessons: updatedList,
      updatedAt: new Date().toISOString(),
    };
    setDraft(next);
    await onSaveProject(next);
  };

  const handleSaveBuilder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const next = { ...draft, updatedAt: new Date().toISOString() };
      await onSaveProject(next);
      onNotify(
        'Research plan saved',
        'Your problem statement, research question, hypothesis, and methodology are saved.',
        'success'
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleSourceCriterion = (id: string) => {
    setSourceChecks((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  };

  const togglePlanCheck = (item: string) => {
    setPlanChecks((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
            Research & Scientific Methodology Hub
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Structured research-methodology lessons, literature & citation guides, planning templates, and draft-based methodology review
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/guides/research-methodology-and-citation-guide.pdf"
            download="engishape-research-methodology-guide.pdf"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] whitespace-nowrap"
          >
            <FileDown className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
            Research Guide (PDF)
          </a>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl">
            {[
              { id: 'lessons', label: `Methodology (${completedCount}/12)` },
              { id: 'builder', label: 'Planning Template' },
              { id: 'sources', label: 'Citations & Sources' },
              { id: 'mentor', label: 'AI Methodology Mentor' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-[#367FB8] text-white'
                    : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab 1: 12 Structured Non-AI Lessons + RQ / Literature Guides */}
      {tab === 'lessons' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <aside className="lg:col-span-4 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-3 space-y-1 max-h-[620px] overflow-y-auto">
            {RESEARCH_METHODOLOGY_LESSONS.map((lesson) => {
              const active = lesson.id === selectedLesson.id;
              const done = draft.completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-lg text-left text-xs transition-colors ${
                    active
                      ? 'bg-[#E6F1FA] dark:bg-[#285F91]/40 text-[#17324D] dark:text-white font-semibold'
                      : 'text-[#243B53] dark:text-[#CBDCEE] hover:bg-[#F1F6FC] dark:hover:bg-[#132538]'
                  }`}
                >
                  <span className="truncate">
                    <span className="font-mono tabular-nums mr-1.5 text-[#71869A]">
                      {String(lesson.number).padStart(2, '0')}.
                    </span>
                    {lesson.title}
                  </span>
                  {done && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </aside>

          <section className="lg:col-span-8 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D2E2EF] dark:border-[#26425E]">
              <div>
                <p className="text-xs font-mono tabular-nums font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
                  Module {selectedLesson.number} of 12
                </p>
                <h2 className="font-display text-xl font-bold text-[#17324D] dark:text-white mt-1">
                  {selectedLesson.title}
                </h2>
                <p className="text-sm text-[#5E768D] dark:text-[#98B0C7] mt-1">
                  {selectedLesson.objective}
                </p>
              </div>

              <button
                type="button"
                onClick={() => toggleLessonComplete(selectedLesson.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                  draft.completedLessons.includes(selectedLesson.id)
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                    : 'bg-[#F1F6FC] dark:bg-[#132538] border-[#D2E2EF] dark:border-[#26425E] text-[#17324D] dark:text-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {draft.completedLessons.includes(selectedLesson.id)
                  ? 'Completed'
                  : 'Mark Complete'}
              </button>
            </div>

            <div>
              <h3 className="text-xs font-bold text-[#17324D] dark:text-white mb-2">
                Core Scientific Principles
              </h3>
              <ul className="space-y-2 text-sm text-[#243B53] dark:text-[#CBDCEE] list-disc pl-5 leading-relaxed">
                {selectedLesson.coreConcepts.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
              <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] mb-1">
                Practical Engineering Example
              </p>
              <p className="text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {selectedLesson.engineeringExample}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold text-[#17324D] dark:text-white mb-2">
                Verification Checklist
              </h3>
              <div className="space-y-1.5">
                {selectedLesson.checklist.map((item) => (
                  <div
                    key={item}
                    className="flex items-start gap-2 text-xs text-[#5E768D] dark:text-[#CBDCEE]"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Non-AI Research Planning Template & Checklist */}
      {tab === 'builder' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveBuilder}
            className="lg:col-span-7 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                Research Planning Template
              </h2>
              <select
                value={draft.citationStyle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    citationStyle: e.target.value as 'IEEE' | 'APA',
                  })
                }
                aria-label="Citation style"
                className="px-2.5 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
              >
                <option value="IEEE">IEEE Format</option>
                <option value="APA">APA Format</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                Project Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                1. Research Topic & Scope
              </label>
              <input
                type="text"
                value={draft.topic}
                onChange={(e) => setDraft({ ...draft, topic: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                2. Problem Statement (Current Reality + Consequence + Gap)
              </label>
              <textarea
                rows={3}
                value={draft.problemStatement}
                onChange={(e) =>
                  setDraft({ ...draft, problemStatement: e.target.value })
                }
                className="w-full p-3 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                3. Primary Research Question
              </label>
              <textarea
                rows={2}
                value={draft.researchQuestion}
                onChange={(e) =>
                  setDraft({ ...draft, researchQuestion: e.target.value })
                }
                className="w-full p-3 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                4. Falsifiable Hypothesis & Objectives
              </label>
              <textarea
                rows={2}
                value={draft.hypothesis}
                onChange={(e) =>
                  setDraft({ ...draft, hypothesis: e.target.value })
                }
                className="w-full p-3 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
                5. Experimental / Simulation Methodology & Baselines
              </label>
              <textarea
                rows={3}
                value={draft.methodology}
                onChange={(e) =>
                  setDraft({ ...draft, methodology: e.target.value })
                }
                className="w-full p-3 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#17324D] dark:bg-[#367FB8] text-white text-xs font-semibold hover:opacity-90"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Research Plan'}
              </button>

              <button
                type="button"
                onClick={() => setTab('mentor')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8]"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
                Have a Written Draft? Open AI Methodology Mentor
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                Defining a Strong Research Question (FINER)
              </h3>
              <ul className="space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE] list-disc pl-4 leading-relaxed">
                <li>
                  <span className="font-semibold">Feasible:</span> Datasets, lab gear, and compute fit your semester timeline.
                </li>
                <li>
                  <span className="font-semibold">Interesting & Novel:</span> Extends or challenges a specific limitation in prior studies.
                </li>
                <li>
                  <span className="font-semibold">Ethical & Relevant:</span> Clearly states safety, privacy, and engineering significance.
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                  Planning Readiness Checklist
                </h3>
                <span className="text-xs font-mono tabular-nums text-[#367FB8] dark:text-[#5BA8E0]">
                  {planChecks.length}/{PLANNING_CHECKLIST.length}
                </span>
              </div>
              <div className="space-y-2">
                {PLANNING_CHECKLIST.map((item) => {
                  const checked = planChecks.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => togglePlanCheck(item)}
                      className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-left text-xs"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#367FB8] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#71869A] shrink-0 mt-0.5" />
                      )}
                      <span
                        className={
                          checked
                            ? 'line-through text-[#71869A]'
                            : 'text-[#243B53] dark:text-[#CBDCEE]'
                        }
                      >
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Referencing & Source Credibility Evaluator */}
      {tab === 'sources' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#17324D] dark:text-white">
              Source Credibility Evaluator
            </h2>
            <p className="text-xs text-[#5E768D] dark:text-[#98B0C7]">
              Verify every paper or technical dataset directly against primary publication records before citing it.
            </p>

            <input
              type="text"
              value={sourceTitle}
              onChange={(e) => setSourceTitle(e.target.value)}
              placeholder="Enter paper title or DOI you are evaluating..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
            />

            <div className="space-y-2">
              {SOURCE_CRITERIA.map((c) => {
                const checked = sourceChecks.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleSourceCriterion(c.id)}
                    className="w-full flex items-start gap-2.5 p-3 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-left text-xs hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#367FB8] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-[#71869A] shrink-0 mt-0.5" />
                    )}
                    <span className="text-[#243B53] dark:text-[#CBDCEE]">
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#243B53] dark:text-[#CBDCEE]">
                Verification Verdict
              </span>
              <span className="font-mono tabular-nums font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
                {sourceChecks.length} / {SOURCE_CRITERIA.length} criteria verified —{' '}
                {sourceChecks.length >= 4
                  ? 'Reliable Primary Source'
                  : 'Verify Further Before Citing'}
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#17324D] dark:text-white">
              IEEE, APA & Literature Synthesis Guide
            </h2>
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-1.5">
                <p className="font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                  IEEE Style (Standard Engineering)
                </p>
                <p className="text-[#5E768D] dark:text-[#98B0C7]">
                  In-text: Use bracketed numbers [1], [2] sequentially in order of first citation.
                </p>
                <p className="font-mono text-[11px] text-[#17324D] dark:text-white pt-1">
                  [1] J. K. Author, &ldquo;Title of article,&rdquo; Abbrev. Title of Periodical, vol. x, no. x, pp. xxx–xxx, Month Year.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-1.5">
                <p className="font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                  APA 7th Style (Interdisciplinary / Management)
                </p>
                <p className="text-[#5E768D] dark:text-[#98B0C7]">
                  In-text: Use author surname and year (Author, Year). Sort bibliography alphabetically.
                </p>
                <p className="font-mono text-[11px] text-[#17324D] dark:text-white pt-1">
                  Author, A. A. (Year). Title of article. Journal Name, Volume(Issue), pages. https://doi.org/xxxx
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-1.5">
                <p className="font-bold text-[#17324D] dark:text-white">
                  Thematic Literature Review Rule
                </p>
                <p className="text-[#5E768D] dark:text-[#98B0C7] leading-relaxed">
                  Never organize Related Work as disconnected paper summaries (&ldquo;Author A did X. Author B did Y.&rdquo;). Group prior studies by methodology, trade-offs, and unresolved gaps across verified papers.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Limited Draft-Based AI Methodology Mentor */}
      {tab === 'mentor' && (
        <ResearchDraftReviewPanel
          defaultCitationStyle={draft.citationStyle}
          defaultResearchQuestion={draft.researchQuestion}
          defaultMethodologyNotes={draft.methodology}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
