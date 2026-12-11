import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Columns,
  Copy,
  Edit3,
  FileText,
  FileUp,
  HelpCircle,
  Lock,
  Mail,
  PenTool,
  RefreshCw,
  RotateCcw,
  Save,
  Sparkles,
} from 'lucide-react';
import { SAMPLE_WRITING_DRAFTS } from '../../data/sampleData';
import {
  PREPARED_LETTER_CLOSING_NOTE,
  PREPARED_LETTER_FEEDBACK,
  PREPARED_LETTER_ORIGINAL,
  isPreparedSampleLetterMatch,
} from '../../data/preparedLetterSample';
import {
  AiServiceError,
  DOC_TYPE_MIN_WORDS,
  countReadableWords,
  reviewStudentDraft,
} from '../../services/aiService';
import {
  AiDraftFeedbackResponse,
  AiSupportedDocType,
} from '../../types/elevate';
import { SkeletonBlock } from '../ui/CommonUI';

interface DraftReviewMentorProps {
  initialDraftText?: string;
  initialDocType?: AiSupportedDocType;
  lockedDocType?: AiSupportedDocType;
  embedded?: boolean;
  onDocTypeChange?: (docType: AiSupportedDocType) => void;
  onSaveAsDocument: (
    title: string,
    docType: string,
    content: string,
    revised: string
  ) => Promise<void>;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

interface StructureSectionDef {
  heading: string;
  description: string;
  placeholder: string;
}

const DOC_STRUCTURES: Record<
  AiSupportedDocType,
  {
    label: string;
    title: string;
    minWords: number;
    saveType: string;
    icon: React.ComponentType<{ className?: string }>;
    sections: StructureSectionDef[];
  }
> = {
  report: {
    label: 'Report',
    title: 'Report Writing Structure',
    minWords: DOC_TYPE_MIN_WORDS.report,
    saveType: 'Technical Report',
    icon: FileText,
    sections: [
      {
        heading: 'Title',
        description: 'Clear, specific topic and engineering scope.',
        placeholder: '[Title: Predictive Maintenance Prototype for Substation Transformers]',
      },
      {
        heading: 'Introduction',
        description: 'Context, problem background, and why it matters.',
        placeholder: '[Introduce the engineering setting and why this problem needed solving...]',
      },
      {
        heading: 'Objectives',
        description: 'Concrete, measurable goals your project aimed to meet.',
        placeholder: '[List 2-3 specific goals, e.g., build a prototype that detects faults early...]',
      },
      {
        heading: 'Methodology',
        description: 'Tools, datasets, hardware, or experimental steps used.',
        placeholder: '[Explain what data, tools, or test setup you used and why...]',
      },
      {
        heading: 'Main Sections',
        description: 'Core architecture, calculations, implementation, and parameters.',
        placeholder: '[Describe your system modules, design choices, and verification steps...]',
      },
      {
        heading: 'Results or Discussion',
        description: 'Measured findings, comparisons, and honest limitations.',
        placeholder: '[Report observed test numbers, edge cases, and what still needs work...]',
      },
      {
        heading: 'Conclusion',
        description: 'Summary against your initial objectives and next steps.',
        placeholder: '[Summarize key outcomes and propose 1-2 realistic next steps...]',
      },
      {
        heading: 'References',
        description: 'Verified papers, standards, or manuals cited in the report.',
        placeholder: '[[1] Author, "Title," Venue, Year.]',
      },
    ],
  },
  letter: {
    label: 'Letter',
    title: 'Letter Writing Structure',
    minWords: DOC_TYPE_MIN_WORDS.letter,
    saveType: 'Motivation Letter',
    icon: PenTool,
    sections: [
      {
        heading: 'Sender Details',
        description: 'Your name, engineering program/university, email, and city.',
        placeholder: '[Your Full Name | Engineering Student, University | Email | City]',
      },
      {
        heading: 'Date',
        description: 'Current date of the application.',
        placeholder: '[Date: December 10, 2026]',
      },
      {
        heading: 'Recipient',
        description: 'Name or committee receiving the letter.',
        placeholder: '[Recipient: Admissions Committee / Hiring Manager, Organization]',
      },
      {
        heading: 'Subject',
        description: 'Target role, scholarship, or Master program.',
        placeholder: '[Subject: Application for Smart Systems Engineering Program]',
      },
      {
        heading: 'Greeting',
        description: 'Respectful formal opening.',
        placeholder: '[Dear Admissions Committee / Dear Dr. LastName,]',
      },
      {
        heading: 'Opening Paragraph',
        description: 'Who you are, what you are applying for, and your engineering focus.',
        placeholder: '[State the program or role, your university year/major, and your main interest...]',
      },
      {
        heading: 'Main Paragraphs',
        description: '1–2 real project/lab examples + why this program or team fits you.',
        placeholder: '[Describe one concrete project or internship outcome and connect it to the host program...]',
      },
      {
        heading: 'Closing',
        description: 'Polite readiness and thank-you line.',
        placeholder: '[Thank you for considering my application. I would welcome the chance to contribute...]',
      },
      {
        heading: 'Signature',
        description: 'Formal sign-off and your full name.',
        placeholder: '[Sincerely,\nYour Full Name]',
      },
    ],
  },
  email: {
    label: 'Email',
    title: 'Email Writing Structure',
    minWords: DOC_TYPE_MIN_WORDS.email,
    saveType: 'Professional Email',
    icon: Mail,
    sections: [
      {
        heading: 'Subject',
        description: 'Specific purpose, your major/year, and timeframe.',
        placeholder: '[Subject: Robotics Lab Internship Inquiry — 4th-Year Engineering Student]',
      },
      {
        heading: 'Greeting',
        description: 'Polite salutation using the recipient’s title/name.',
        placeholder: '[Dear Professor LastName,]',
      },
      {
        heading: 'Purpose',
        description: 'Direct 1–2 sentence statement of why you are writing.',
        placeholder: '[State your current year/major and the specific internship or question...]',
      },
      {
        heading: 'Supporting Details or Request',
        description: '1 concrete piece of relevant experience + clear low-friction request.',
        placeholder: '[Mention one relevant project/skill and request a short 15-minute meeting...]',
      },
      {
        heading: 'Closing',
        description: 'Courteous sign-off thanking the reader for their time.',
        placeholder: '[Thank you for your time and consideration.]',
      },
      {
        heading: 'Signature',
        description: 'Your full name, university, and contact/portfolio link.',
        placeholder: '[Best regards,\nYour Full Name | University]',
      },
    ],
  },
};

export function AiWritingAssistantPage({
  initialDraftText = '',
  initialDocType = 'report',
  lockedDocType,
  embedded = false,
  onDocTypeChange,
  onSaveAsDocument,
  onNotify,
}: DraftReviewMentorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const draftTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const feedbackSectionRef = useRef<HTMLDivElement | null>(null);

  const [docType, setDocType] = useState<AiSupportedDocType>(
    lockedDocType || initialDocType
  );
  const [draftText, setDraftText] = useState(initialDraftText);
  const [showStructure, setShowStructure] = useState(true);
  const [showOriginalCompare, setShowOriginalCompare] = useState(false);

  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AiDraftFeedbackResponse | null>(null);
  const [isPreparedSample, setIsPreparedSample] = useState(false);
  const [copiedStructure, setCopiedStructure] = useState(false);
  const [copiedCorrected, setCopiedCorrected] = useState(false);
  const [savingRevision, setSavingRevision] = useState(false);

  const activeType = lockedDocType || docType;
  const activeSpec = DOC_STRUCTURES[activeType];

  useEffect(() => {
    setFeedback(null);
    setIsPreparedSample(false);
    setErrorMsg(null);
    setShowOriginalCompare(false);
  }, [activeType]);

  useEffect(() => {
    if (initialDraftText) {
      setDraftText(initialDraftText);
    }
  }, [initialDraftText]);

  const wordCount = useMemo(() => countReadableWords(draftText), [draftText]);
  const wordsRemaining = Math.max(0, activeSpec.minWords - wordCount);
  const draftReady = wordCount >= activeSpec.minWords;
  const matchesPreparedSample = useMemo(
    () => isPreparedSampleLetterMatch(draftText),
    [draftText]
  );

  const blankOutlineText = useMemo(() => {
    return activeSpec.sections
      .map((s) => `${s.heading.toUpperCase()}\n${s.placeholder}`)
      .join('\n\n');
  }, [activeSpec]);

  const handleCopyBlankStructure = async () => {
    await navigator.clipboard.writeText(blankOutlineText);
    setCopiedStructure(true);
    setTimeout(() => setCopiedStructure(false), 2000);
    onNotify(
      'Blank structure copied',
      `Copied the ${activeSpec.label.toLowerCase()} outline placeholders to your clipboard.`,
      'success'
    );
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const lower = file.name.toLowerCase();
    const isPlainText = lower.endsWith('.txt') || file.type === 'text/plain';

    if (!isPlainText) {
      onNotify(
        'Only .txt files supported',
        'Upload a plain .txt file—or copy and paste text from Word or PDF directly into "Paste your draft here".',
        'warning'
      );
      return;
    }

    if (file.size === 0) {
      onNotify(
        'Empty file rejected',
        'The uploaded .txt file is empty. A filename alone does not count as a draft.',
        'warning'
      );
      return;
    }

    if (file.size > 512000) {
      onNotify('File too large', 'Please upload a .txt draft under 500 KB.', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (countReadableWords(content) === 0) {
        onNotify(
          'No readable text found',
          'That file contains no readable words. Please paste your draft text directly.',
          'warning'
        );
        return;
      }
      setDraftText(content);
      setFeedback(null);
      setIsPreparedSample(false);
      setErrorMsg(null);
      onNotify(
        'Draft text loaded',
        `Extracted ${countReadableWords(content)} words from "${file.name}".`,
        'success'
      );
    };
    reader.readAsText(file);
  };

  const handleRequestFeedback = async () => {
    if (!draftReady) {
      setIsPreparedSample(false);
      setErrorMsg(
        `Your ${activeSpec.label.toLowerCase()} draft currently has ${wordCount} words. Please enter at least ${activeSpec.minWords} words (${wordsRemaining} more words needed).`
      );
      return;
    }

    if (activeType === 'letter' && isPreparedSampleLetterMatch(draftText)) {
      setErrorMsg(null);
      setAnalyzing(false);
      setIsPreparedSample(true);
      setFeedback(PREPARED_LETTER_FEEDBACK);
      setShowOriginalCompare(true);
      onNotify(
        'Prepared sample feedback',
        'Displaying the prepared sample correction and explanations below.',
        'info'
      );
      setTimeout(() => {
        feedbackSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }

    setIsPreparedSample(false);
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const data = await reviewStudentDraft({
        docType: activeType,
        draftText,
      });
      setFeedback(data);
      onNotify(
        'Feedback and corrected version ready',
        'Review the assessment, corrected text, and explanations below.',
        'success'
      );
      setTimeout(() => {
        feedbackSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      const msg =
        activeType === 'letter'
          ? 'Review is currently unavailable for this letter. Your draft has been preserved. Custom drafts require the live AI connection.'
          : err instanceof AiServiceError
            ? err.message
            : 'Could not reach the AI review service. Your draft is safe—please try again.';
      setErrorMsg(msg);
      setFeedback(null);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCopyCorrected = async () => {
    if (!feedback?.correctedVersion) return;
    await navigator.clipboard.writeText(feedback.correctedVersion);
    setCopiedCorrected(true);
    setTimeout(() => setCopiedCorrected(false), 2000);
    onNotify(
      'Corrected version copied',
      'Copied the corrected draft to your clipboard.',
      'success'
    );
  };

  const handleEditMyDraft = () => {
    draftTextareaRef.current?.focus();
    draftTextareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSaveToWritingLab = async () => {
    if (!feedback) return;
    setSavingRevision(true);
    try {
      await onSaveAsDocument(
        isPreparedSample
          ? `${activeSpec.label} — Prepared Sample Review`
          : `${activeSpec.label} — AI Mentor Review`,
        activeSpec.saveType,
        draftText,
        feedback.correctedVersion
      );
    } finally {
      setSavingRevision(false);
    }
  };

  const loadSampleDraftForDemo = () => {
    const sample =
      activeType === 'letter'
        ? PREPARED_LETTER_ORIGINAL
        : SAMPLE_WRITING_DRAFTS[activeType] || SAMPLE_WRITING_DRAFTS.report;
    setDraftText(sample);
    setFeedback(null);
    setIsPreparedSample(false);
    setErrorMsg(null);
    onNotify(
      `Sample ${activeSpec.label.toLowerCase()} loaded`,
      `Loaded a ${countReadableWords(sample)}-word sample ${activeSpec.label.toLowerCase()} for review.`,
      'info'
    );
  };

  return (
    <div className="space-y-6">
      {!embedded && (
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#367FB8] dark:text-[#5BA8E0]" />
            Draft-Based AI Mentor
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Supported document types: Reports, Letters, and Emails. (CV templates are available in Area A only.)
          </p>
        </div>
      )}

      {/* Optional selector only when not already locked by AiMentorPage top buttons */}
      {!lockedDocType && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(['report', 'letter', 'email'] as AiSupportedDocType[]).map((typeKey) => {
            const spec = DOC_STRUCTURES[typeKey];
            const Icon = spec.icon;
            const selected = activeType === typeKey;
            return (
              <button
                key={typeKey}
                type="button"
                onClick={() => {
                  setDocType(typeKey);
                  setFeedback(null);
                  setIsPreparedSample(false);
                  setErrorMsg(null);
                }}
                className={`p-4 rounded-xl border text-left transition-colors flex items-center gap-3 ${
                  selected
                    ? 'border-[#367FB8] bg-[#E6F1FA]/80 dark:bg-[#285F91]/40 dark:border-[#5BA8E0]'
                    : 'border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] hover:border-[#367FB8]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    selected
                      ? 'text-[#367FB8] dark:text-[#5BA8E0]'
                      : 'text-[#71869A] dark:text-[#98B0C7]'
                  }`}
                />
                <div>
                  <p className="text-xs font-bold text-[#17324D] dark:text-white">
                    Review a {spec.label}
                  </p>
                  <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
                    Minimum {spec.minWords} words
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* A. DOCUMENT STRUCTURE */}
      <section className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
              A. DOCUMENT STRUCTURE — {activeSpec.title}
            </h2>
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-0.5">
              Follow this outline before pasting your draft. CV templates are kept in Academic Writing Lab Area A.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyBlankStructure}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] whitespace-nowrap"
            >
              {copiedStructure ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
              )}
              {copiedStructure ? 'Copied outline' : 'Copy blank structure'}
            </button>
            <button
              type="button"
              onClick={() => setShowStructure((s) => !s)}
              className="px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]"
            >
              {showStructure ? 'Hide outline' : 'Show outline'}
            </button>
          </div>
        </div>

        {showStructure && (
          <div className="p-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeSpec.sections.map((sec, idx) => (
              <div
                key={sec.heading}
                className="p-3.5 rounded-xl bg-[#F1F6FC]/70 dark:bg-[#132538] border border-[#D2E2EF]/70 dark:border-[#26425E] space-y-1.5"
              >
                <p className="text-xs font-bold text-[#17324D] dark:text-white">
                  {idx + 1}. {sec.heading}
                </p>
                <p className="text-[11px] text-[#5E768D] dark:text-[#98B0C7] leading-snug">
                  {sec.description}
                </p>
                <p className="text-[11px] font-mono text-[#367FB8] dark:text-[#5BA8E0] leading-snug pt-0.5">
                  {sec.placeholder}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* B. YOUR DRAFT */}
      <section className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
                B. YOUR DRAFT
              </h2>
              {activeType === 'letter' && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#E6F1FA] dark:bg-[#285F91]/40 border border-[#5BA8E0]/50 text-[11px] font-semibold text-[#17324D] dark:text-[#EAF2FA]">
                  Demo mode — prepared sample
                </span>
              )}
            </div>
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-0.5">
              Minimum length for {activeSpec.label}s: {activeSpec.minWords} words
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,text/plain"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] whitespace-nowrap"
            >
              <FileUp className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
              Upload your draft (.txt)
            </button>
            <button
              type="button"
              onClick={loadSampleDraftForDemo}
              className="px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8] whitespace-nowrap"
            >
              {activeType === 'letter' ? 'Load sample letter' : 'Load sample draft'}
            </button>
            {draftText && (
              <button
                type="button"
                onClick={() => {
                  setDraftText('');
                  setFeedback(null);
                  setIsPreparedSample(false);
                  setErrorMsg(null);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#71869A] hover:text-[#17324D] dark:hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="student-draft-input"
              className="text-xs font-bold text-[#17324D] dark:text-white"
            >
              Paste your draft here
            </label>
            <span
              className={`text-xs font-mono tabular-nums font-semibold ${
                draftReady
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {wordCount} words{' '}
              {draftReady
                ? `(Ready — meets ${activeSpec.minWords}-word minimum)`
                : `(Need ${wordsRemaining} more ${wordsRemaining === 1 ? 'word' : 'words'} — min ${activeSpec.minWords})`}
            </span>
          </div>

          <textarea
            id="student-draft-input"
            ref={draftTextareaRef}
            value={draftText}
            onChange={(e) => {
              const nextVal = e.target.value;
              setDraftText(nextVal);
              if (errorMsg) setErrorMsg(null);
              if (isPreparedSample && !isPreparedSampleLetterMatch(nextVal)) {
                setFeedback(null);
                setIsPreparedSample(false);
              }
            }}
            rows={10}
            placeholder={`Paste your ${activeSpec.label.toLowerCase()} draft here (at least ${activeSpec.minWords} words)...`}
            className="w-full p-4 text-sm leading-7 rounded-xl border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/40 dark:bg-[#132538] text-[#17324D] dark:text-[#EAF2FA] placeholder:text-[#71869A] dark:placeholder:text-[#7E97B0] focus:outline-none focus:ring-2 focus:ring-[#367FB8] resize-y"
          />

          {activeType !== 'letter' && matchesPreparedSample && (
            <div className="p-3 rounded-xl bg-[#E6F1FA]/80 dark:bg-[#102437] border border-[#5BA8E0]/50 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#17324D] dark:text-[#EAF2FA]">
                Prepared sample letter detected while <strong>Review a {activeSpec.label}</strong> is active.
              </span>
              <button
                type="button"
                onClick={() =>
                  onDocTypeChange ? onDocTypeChange('letter') : setDocType('letter')
                }
                className="px-3 py-1.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold whitespace-nowrap"
              >
                Switch to Review a Letter
              </button>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/70 dark:bg-[#132538] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#5E768D] dark:text-[#98B0C7] flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0] shrink-0" />
            <span>
              {activeType === 'letter' && matchesPreparedSample
                ? 'Prepared sample letter matched — click "Get feedback on my draft" for instant review.'
                : draftReady
                  ? 'Your draft is ready for feedback and a faithful corrected version.'
                  : `Write or paste at least ${activeSpec.minWords} words (${wordsRemaining} more needed) to enable feedback.`}
            </span>
          </p>

          <button
            type="button"
            disabled={!draftReady || analyzing}
            onClick={handleRequestFeedback}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-600 dark:disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {analyzing ? 'Reviewing your draft...' : 'Get feedback on my draft'}
          </button>
        </div>
      </section>

      {/* Error State — Preserves student draft & provides Retry */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-rose-900 dark:text-rose-100">
                Draft Review Unavailable (Your draft is preserved above)
              </p>
              <p className="text-xs text-rose-800 dark:text-rose-200 mt-0.5 leading-relaxed">
                {errorMsg}
              </p>
            </div>
          </div>
          {draftReady && (
            <button
              type="button"
              disabled={analyzing}
              onClick={handleRequestFeedback}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          )}
        </div>
      )}

      {/* Loading State */}
      {analyzing && (
        <div className="space-y-4">
          <SkeletonBlock className="h-28" />
          <SkeletonBlock className="h-60" />
          <SkeletonBlock className="h-44" />
        </div>
      )}

      {/* C. FEEDBACK AND CORRECTED VERSION */}
      {!analyzing && feedback && (
        <section ref={feedbackSectionRef} className="space-y-5">
          <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D2E2EF] dark:border-[#26425E]">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                  C. FEEDBACK AND CORRECTED VERSION
                </h2>
                {isPreparedSample && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-[#E6F1FA] dark:bg-[#285F91]/40 border border-[#5BA8E0]/50 text-[11px] font-semibold text-[#17324D] dark:text-[#EAF2FA]">
                    Prepared sample feedback.
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={savingRevision}
                onClick={handleSaveToWritingLab}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8]"
              >
                <Save className="w-3.5 h-3.5" />
                {savingRevision ? 'Saving...' : 'Save to Writing Lab'}
              </button>
            </div>

            {/* 1. Short Overall Assessment */}
            <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] space-y-1.5">
              <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                1. Overall Assessment
              </p>
              <p className="text-xs sm:text-sm text-[#243B53] dark:text-[#EAF2FA] leading-relaxed">
                {feedback.overallAssessment}
              </p>
            </div>

            {/* 2. Complete Corrected Version (with Original accessible for comparison) */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#17324D] dark:text-white">
                    2. Complete Corrected Version (Preserves Your Real Facts &amp; Meaning)
                  </p>
                  <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
                    Grammar, tone, and clarity improved without inventing qualifications or results.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowOriginalCompare((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8]"
                  >
                    <Columns className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
                    {showOriginalCompare ? 'Hide original draft' : 'Compare with original'}
                  </button>
                  <button
                    type="button"
                    onClick={handleEditMyDraft}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit my draft
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCorrected}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold"
                  >
                    {copiedCorrected ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    {copiedCorrected ? 'Copied' : 'Copy corrected version'}
                  </button>
                </div>
              </div>

              <div
                className={`grid gap-4 ${
                  showOriginalCompare ? 'lg:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {showOriginalCompare && (
                  <div className="p-4 rounded-xl bg-[#F1F6FC]/60 dark:bg-[#132538]/70 border border-[#D2E2EF] dark:border-[#26425E] space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#71869A] dark:text-[#98B0C7]">
                      Your Original Draft
                    </p>
                    <div className="text-xs sm:text-sm text-[#5E768D] dark:text-[#CBDCEE] whitespace-pre-wrap leading-relaxed">
                      {draftText}
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-[#E6F1FA]/60 dark:bg-[#102437] border border-[#5BA8E0]/50 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#367FB8] dark:text-[#5BA8E0]">
                    Corrected Version
                  </p>
                  <div className="text-xs sm:text-sm text-[#17324D] dark:text-[#EAF2FA] whitespace-pre-wrap leading-relaxed">
                    {feedback.correctedVersion}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Key Corrections & Explanations */}
            {feedback.importantCorrections.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-bold text-[#17324D] dark:text-white flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
                  3. Important Corrections &amp; Explanations
                </p>
                <div className="grid md:grid-cols-2 gap-3">
                  {feedback.importantCorrections.map((c, idx) => (
                    <div
                      key={c.id || idx}
                      className="p-3.5 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-1.5 text-xs"
                    >
                      <p className="text-rose-700 dark:text-rose-400">
                        <strong>{isPreparedSample ? 'Original wording:' : 'Before:'}</strong>{' '}
                        {isPreparedSample ? c.originalExcerpt : `“${c.originalExcerpt}”`}
                      </p>
                      <p className="text-emerald-800 dark:text-emerald-300 font-medium">
                        <strong>{isPreparedSample ? 'Correction:' : 'After:'}</strong>{' '}
                        {isPreparedSample ? c.correctedExcerpt : `“${c.correctedExcerpt}”`}
                      </p>
                      <p className="text-[#5E768D] dark:text-[#98B0C7] leading-relaxed">
                        {c.explanation}
                      </p>
                    </div>
                  ))}
                </div>
                {isPreparedSample && (
                  <div className="p-3.5 rounded-xl bg-[#E6F1FA]/70 dark:bg-[#102437] border border-[#5BA8E0]/40 text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                    <strong className="text-[#17324D] dark:text-white">Note:</strong>{' '}
                    {PREPARED_LETTER_CLOSING_NOTE}
                  </div>
                )}
              </div>
            )}

            {/* 4. 1-2 Priorities for Future Improvement */}
            {(feedback.futurePriorities.length > 0 ||
              feedback.structureAndMethodologyFeedback.length > 0 ||
              feedback.missingInformationNotes.length > 0) && (
              <div className="grid md:grid-cols-2 gap-4 pt-2">
                {feedback.futurePriorities.length > 0 && (
                  <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-2">
                    <p className="text-xs font-bold text-[#17324D] dark:text-white">
                      4. Priorities for Future Improvement
                    </p>
                    <div className="space-y-2">
                      {feedback.futurePriorities.slice(0, 2).map((p, i) => (
                        <div key={p.title || i} className="text-xs space-y-0.5">
                          <p className="font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                            {i + 1}. {p.title}
                          </p>
                          <p className="text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                            {p.advice}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Report Structure & Methodology or Missing Information Notes */}
                {(feedback.structureAndMethodologyFeedback.length > 0 ||
                  feedback.missingInformationNotes.length > 0) && (
                  <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900 space-y-3">
                    {feedback.structureAndMethodologyFeedback.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-[#17324D] dark:text-white mb-1">
                          Structure &amp; Methodology Notes
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-[#243B53] dark:text-[#CBDCEE]">
                          {feedback.structureAndMethodologyFeedback.map((note) => (
                            <li key={note}>{note}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.missingInformationNotes.length > 0 && (
                      <div>
                        <p className="text-xs font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5 mb-1">
                          <HelpCircle className="w-3.5 h-3.5" />
                          Details Only You Can Add (Not Invented)
                        </p>
                        <ul className="list-disc pl-4 space-y-1 text-xs text-amber-900/90 dark:text-amber-200">
                          {feedback.missingInformationNotes.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
