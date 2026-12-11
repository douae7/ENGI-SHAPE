import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  Lightbulb,
  Rocket,
  RotateCcw,
  Save,
  Square,
} from 'lucide-react';
import { STARTUP_VALIDATION_STEPS } from '../../data/sampleData';
import {
  ENTREPRENEURSHIP_CASE_STUDIES,
  ENTREPRENEURSHIP_FLASHCARDS,
  ENTREPRENEURSHIP_LESSONS,
  ENTREPRENEURSHIP_QUIZ,
} from '../../data/learningContentData';
import { BusinessModelCanvasData, VentureWorkspace } from '../../types/elevate';

interface EntrepreneurshipPageProps {
  venture: VentureWorkspace;
  onSaveVenture: (updated: VentureWorkspace) => Promise<void>;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

const PITCH_DECK_SLIDES = [
  '1. Title & Clear One-Line Value Proposition',
  '2. Concrete Engineering / Operational Problem',
  '3. Target Customer & Current Costly Workaround',
  '4. Proposed Technical Solution & Why Now',
  '5. Live Prototype / Technical Feasibility Proof',
  '6. Business Model & Pricing Logic',
  '7. Go-To-Market & Pilot Strategy',
  '8. Competitive Landscape & Defensibility',
  '9. Team Engineering Credentials',
  '10. 12-Month Milestones & Resource Ask',
];

export function EntrepreneurshipPage({
  venture,
  onSaveVenture,
  onNotify,
}: EntrepreneurshipPageProps) {
  const [activeTab, setActiveTab] = useState<'canvas' | 'courses' | 'cases'>('canvas');
  const [ventureDraft, setVentureDraft] = useState<VentureWorkspace>(venture);
  const [saving, setSaving] = useState(false);

  const [monthlyFixedCost, setMonthlyFixedCost] = useState(1200);
  const [unitPrice, setUnitPrice] = useState(180);
  const [unitVariableCost, setUnitVariableCost] = useState(55);

  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [cardStatus, setCardStatus] = useState<Record<string, 'review' | 'understood'>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const breakEvenUnits = useMemo(() => {
    const margin = unitPrice - unitVariableCost;
    if (margin <= 0) return null;
    return Math.ceil(monthlyFixedCost / margin);
  }, [monthlyFixedCost, unitPrice, unitVariableCost]);

  const updateCanvasField = (field: keyof BusinessModelCanvasData, value: string) => {
    setVentureDraft((prev) => ({
      ...prev,
      canvas: { ...prev.canvas, [field]: value },
    }));
  };

  const toggleValidationStep = (step: string) => {
    setVentureDraft((prev) => {
      const exists = prev.validationChecklist.includes(step);
      return {
        ...prev,
        validationChecklist: exists
          ? prev.validationChecklist.filter((s) => s !== step)
          : [...prev.validationChecklist, step],
      };
    });
  };

  const handleSaveVenture = async () => {
    setSaving(true);
    try {
      await onSaveVenture({ ...ventureDraft, updatedAt: new Date().toISOString() });
      onNotify('Venture canvas saved', `"${ventureDraft.ventureName}" saved to your workspace.`, 'success');
    } finally {
      setSaving(false);
    }
  };

  const currentCard = ENTREPRENEURSHIP_FLASHCARDS[cardIndex] || ENTREPRENEURSHIP_FLASHCARDS[0];
  const quizScore = ENTREPRENEURSHIP_QUIZ.filter((q) => quizAnswers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <Rocket className="w-6 h-6 text-[#367FB8] dark:text-[#5BA8E0]" />
            Entrepreneurship &amp; Innovation Studio
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Structured startup courses, Business Model Canvas templates, unit-economics tools, flashcards, and case studies
          </p>
        </div>

        <a
          href="/guides/entrepreneurship-bmc-guide.pdf"
          download="engishape-entrepreneurship-bmc-guide.pdf"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold whitespace-nowrap shrink-0 self-start"
        >
          <Download className="w-3.5 h-3.5" />
          Download BMC &amp; Validation PDF
        </a>
      </div>

      {/* Sub-Navigation */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl w-fit">
        {[
          { id: 'canvas' as const, label: 'Business Model Canvas & Break-Even' },
          { id: 'courses' as const, label: 'Courses, Flashcards & Quiz' },
          { id: 'cases' as const, label: `Startup Case Studies (${ENTREPRENEURSHIP_CASE_STUDIES.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === tab.id
                ? 'bg-[#367FB8] text-white'
                : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'canvas' && (
        <>
          <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
                <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                  Venture Problem Framing &amp; Business Model Canvas
                </h2>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveVenture}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? 'Saving...' : 'Save Canvas'}
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Venture / Startup Name</label>
                <input
                  type="text"
                  value={ventureDraft.ventureName}
                  onChange={(e) => setVentureDraft({ ...ventureDraft, ventureName: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Market Problem Statement (Who suffers, how often, and what does it cost?)
                </label>
                <input
                  type="text"
                  value={ventureDraft.problemStatement}
                  onChange={(e) => setVentureDraft({ ...ventureDraft, problemStatement: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              {(
                [
                  ['valuePropositions', 'Value Propositions'],
                  ['customerSegments', 'Customer Segments'],
                  ['channels', 'Distribution Channels'],
                  ['customerRelationships', 'Customer Relationships'],
                  ['keyActivities', 'Key Activities'],
                  ['keyResources', 'Key Resources'],
                  ['keyPartners', 'Key Partners'],
                  ['costStructure', 'Cost Structure'],
                  ['revenueStreams', 'Revenue Streams'],
                ] as [keyof BusinessModelCanvasData, string][]
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="p-3 rounded-xl bg-[#F1F6FC] dark:bg-[#132538]"
                >
                  <label className="block text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0] mb-1">
                    {label}
                  </label>
                  <textarea
                    rows={3}
                    value={ventureDraft.canvas[key]}
                    onChange={(e) => updateCanvasField(key, e.target.value)}
                    className="w-full text-xs bg-transparent text-[#243B53] dark:text-[#EAF2FA] focus:outline-none resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                  Startup Validation Checklist
                </h3>
                <span className="text-xs font-mono tabular-nums font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                  {ventureDraft.validationChecklist.length} / {STARTUP_VALIDATION_STEPS.length}
                </span>
              </div>
              <div className="space-y-2">
                {STARTUP_VALIDATION_STEPS.map((step) => {
                  const checked = ventureDraft.validationChecklist.includes(step);
                  return (
                    <button
                      key={step}
                      type="button"
                      onClick={() => toggleValidationStep(step)}
                      className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-left text-xs hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                    >
                      {checked ? (
                        <CheckSquare className="w-4 h-4 text-[#367FB8] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-4 h-4 text-[#71869A] shrink-0 mt-0.5" />
                      )}
                      <span className={checked ? 'line-through text-[#71869A]' : 'text-[#243B53] dark:text-[#EAF2FA]'}>
                        {step}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                  Financial Break-Even Estimator
                </h3>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <label className="block text-[#71869A] mb-1">Monthly Fixed ($)</label>
                    <input
                      type="number"
                      min={0}
                      value={monthlyFixedCost}
                      onChange={(e) => setMonthlyFixedCost(Number(e.target.value) || 0)}
                      className="w-full px-2.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[#71869A] mb-1">Unit Price ($)</label>
                    <input
                      type="number"
                      min={0}
                      value={unitPrice}
                      onChange={(e) => setUnitPrice(Number(e.target.value) || 0)}
                      className="w-full px-2.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[#71869A] mb-1">Variable Cost ($)</label>
                    <input
                      type="number"
                      min={0}
                      value={unitVariableCost}
                      onChange={(e) => setUnitVariableCost(Number(e.target.value) || 0)}
                      className="w-full px-2.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] font-mono tabular-nums"
                    />
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] flex items-center justify-between text-xs">
                  <span className="text-[#71869A]">Monthly Break-Even Volume</span>
                  <span className="font-mono tabular-nums font-bold text-[#17324D] dark:text-white">
                    {breakEvenUnits !== null ? `${breakEvenUnits} units / month` : 'Price must exceed variable cost'}
                  </span>
                </div>
              </div>

              <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-3">
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                  10-Slide Engineering Pitch Deck Blueprint
                </h3>
                <div className="grid sm:grid-cols-2 gap-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE]">
                  {PITCH_DECK_SLIDES.map((s) => (
                    <div key={s} className="py-1">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {activeTab === 'courses' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#367FB8]" />
              Core Entrepreneurship Lessons
            </h2>
            {ENTREPRENEURSHIP_LESSONS.map((lesson) => (
              <div
                key={lesson.id}
                className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#17324D] dark:text-white">{lesson.title}</span>
                  <span className="text-[#71869A] dark:text-[#98B0C7]">{lesson.duration}</span>
                </div>
                <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                  {lesson.summary}
                </p>
                <ul className="space-y-1 text-xs text-[#71869A] dark:text-[#98B0C7] list-disc pl-4">
                  {lesson.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-5">
            {currentCard && (
              <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                    Flashcards · {currentCard.topic}
                  </span>
                  <span className="font-mono tabular-nums text-[#71869A]">
                    {cardIndex + 1}/{ENTREPRENEURSHIP_FLASHCARDS.length}
                    {cardStatus[currentCard.id] ? ` · ${cardStatus[currentCard.id] === 'understood' ? 'Understood' : 'Review again'}` : ''}
                  </span>
                </div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setCardFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setCardFlipped((f) => !f);
                    }
                  }}
                  className="w-full min-h-[165px] p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] text-left flex flex-col justify-between cursor-pointer space-y-3"
                >
                  <span className="text-[10px] font-bold uppercase text-[#367FB8] dark:text-[#5BA8E0]">
                    {cardFlipped ? 'Answer & Concrete Example' : 'Question Prompt'}
                  </span>
                  {!cardFlipped ? (
                    <p className="text-xs font-semibold text-[#17324D] dark:text-white leading-relaxed">
                      {currentCard.front}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#17324D] dark:text-white leading-relaxed">
                        {currentCard.back}
                      </p>
                      <p className="text-[11px] text-[#367FB8] dark:text-[#5BA8E0] leading-relaxed">
                        {currentCard.example}
                      </p>
                    </div>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCardFlipped((f) => !f);
                      }}
                      className="px-2.5 py-1 rounded-md bg-[#367FB8] text-white text-[11px] font-semibold"
                    >
                      {cardFlipped ? 'Hide answer' : 'Show answer'}
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCardIndex((i) => (i - 1 + ENTREPRENEURSHIP_FLASHCARDS.length) % ENTREPRENEURSHIP_FLASHCARDS.length);
                        setCardFlipped(false);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCardIndex((i) => (i + 1) % ENTREPRENEURSHIP_FLASHCARDS.length);
                        setCardFlipped(false);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold"
                    >
                      Next
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCardStatus((s) => ({ ...s, [currentCard.id]: 'review' }));
                        setCardIndex((i) => (i + 1) % ENTREPRENEURSHIP_FLASHCARDS.length);
                        setCardFlipped(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 text-[11px] font-semibold"
                    >
                      Review again
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCardStatus((s) => ({ ...s, [currentCard.id]: 'understood' }));
                        setCardIndex((i) => (i + 1) % ENTREPRENEURSHIP_FLASHCARDS.length);
                        setCardFlipped(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold"
                    >
                      Understood
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-4">
              <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                Unit Economics &amp; Discovery Quiz
              </h3>
              {ENTREPRENEURSHIP_QUIZ.map((q) => (
                <div key={q.id} className="space-y-2">
                  <p className="text-xs font-semibold text-[#17324D] dark:text-white">{q.prompt}</p>
                  <div className="space-y-1.5">
                    {q.options.map((opt, idx) => {
                      const picked = quizAnswers[q.id] === idx;
                      const correct = idx === q.correctIndex;
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((p) => ({ ...p, [q.id]: idx }))}
                          className={`w-full text-left p-2.5 rounded-lg border text-xs ${
                            quizSubmitted
                              ? correct
                                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500'
                                : picked
                                ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-500'
                                : 'border-[#D2E2EF] dark:border-[#26425E]'
                              : picked
                              ? 'bg-[#E6F1FA] dark:bg-[#285F91]/40 border-[#367FB8]'
                              : 'bg-[#F1F6FC]/60 dark:bg-[#132538] border-[#D2E2EF] dark:border-[#26425E]'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {quizSubmitted && (
                    <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">{q.explanation}</p>
                  )}
                </div>
              ))}
              {quizSubmitted ? (
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono">
                    Score: {quizScore}/{ENTREPRENEURSHIP_QUIZ.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setQuizAnswers({});
                      setQuizSubmitted(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Reset
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    if (Object.keys(quizAnswers).length < ENTREPRENEURSHIP_QUIZ.length) {
                      onNotify('Answer all questions', 'Select an option for each question first.', 'warning');
                      return;
                    }
                    setQuizSubmitted(true);
                  }}
                  className="w-full py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold"
                >
                  Check answer
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'cases' && (
        <div className="grid md:grid-cols-2 gap-5">
          {ENTREPRENEURSHIP_CASE_STUDIES.map((cs) => (
            <div
              key={cs.id}
              className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3"
            >
              <span className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                Engineering Venture Case Study
              </span>
              <h2 className="text-base font-bold text-[#17324D] dark:text-white">{cs.title}</h2>
              <div className="p-3.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                <strong>Context:</strong> {cs.context}
              </div>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                <strong>Root Cause Diagnosis:</strong> {cs.diagnosis}
              </p>
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium leading-relaxed">
                <strong>Takeaway:</strong> {cs.keyLesson}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
