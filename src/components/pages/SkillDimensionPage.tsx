import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  FileText,
  HelpCircle,
  Layers,
  Lightbulb,
  ListChecks,
  RotateCcw,
  Search,
  Square,
  ThumbsUp,
} from 'lucide-react';
import {
  DevelopmentProgress,
  StudentProfile,
} from '../../types/elevate';
import {
  HARD_SKILLS_CATALOG,
  LEADERSHIP_CATALOG,
  MANAGEMENT_CATALOG,
  ModuleFlashcard,
  ModuleQuizItem,
  SOFT_SKILLS_CATALOG,
  SkillModuleItem,
  resolveModuleTeaching,
} from '../../data/skillsData';
import { DIMENSION_STUDY_PACKS } from '../../data/learningContentData';
import {
  AnimatedProgressBar,
  MOTION_EASE,
  SpotlightSurface,
} from '../ui/MotionPrimitives';

interface SkillDimensionPageProps {
  dimension: 'hard' | 'soft' | 'leadership' | 'management';
  profile: StudentProfile;
  progress: DevelopmentProgress;
  onToggleStep: (stepKey: string) => void;
  onToggleSkillComplete: (skillId: string) => void;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

const DIMENSION_META = {
  hard: {
    basePath: '/skills/hard',
    title: 'Hard Skills',
    subtitle:
      'Structured technical lessons, downloadable PDF course handouts, practical exercises, flashcards, and self-check quizzes.',
    catalog: HARD_SKILLS_CATALOG,
  },
  soft: {
    basePath: '/skills/soft',
    title: 'Soft Skills',
    subtitle:
      'Communication, teamwork, workplace scenarios, downloadable guides, flashcards, and quizzes.',
    catalog: SOFT_SKILLS_CATALOG,
  },
  leadership: {
    basePath: '/skills/leadership',
    title: 'Leadership',
    subtitle:
      'Leadership lessons with university group examples, course handouts, exercises, flashcards, and self-graded quizzes.',
    catalog: LEADERSHIP_CATALOG,
  },
  management: {
    basePath: '/skills/management',
    title: 'Management',
    subtitle:
      'Project planning guides, WBS/RACI lessons, risk exercises, flashcards, and quizzes.',
    catalog: MANAGEMENT_CATALOG,
  },
};

type DeckCard = ModuleFlashcard & { topic?: string };

interface FlashcardDeckProps {
  cards: DeckCard[];
  deckTitle: string;
  onCompleteDeck?: () => void;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

function InteractiveFlashcardDeck({
  cards,
  deckTitle,
  onCompleteDeck,
  onNotify,
}: FlashcardDeckProps) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [cardStatus, setCardStatus] = useState<
    Record<string, 'review' | 'understood'>
  >({});

  useEffect(() => {
    setIndex(0);
    setRevealed(false);
    setCardStatus({});
  }, [deckTitle, cards.length]);

  const current = cards[index] || cards[0];
  if (!current) return null;

  const understoodCount = cards.filter(
    (c) => cardStatus[c.id] === 'understood'
  ).length;
  const reviewCount = cards.filter((c) => cardStatus[c.id] === 'review').length;

  const goNext = () => {
    setIndex((i) => (i + 1) % cards.length);
    setRevealed(false);
  };

  const goPrev = () => {
    setIndex((i) => (i - 1 + cards.length) % cards.length);
    setRevealed(false);
  };

  const markStatus = (status: 'review' | 'understood') => {
    const next = { ...cardStatus, [current.id]: status };
    setCardStatus(next);
    if (
      status === 'understood' &&
      cards.every((c) => next[c.id] === 'understood')
    ) {
      onCompleteDeck?.();
      onNotify(
        'Flashcard deck completed',
        `You marked all ${cards.length} flashcards as understood.`,
        'success'
      );
    } else if (cards.length > 1) {
      goNext();
    }
  };

  const activeStatus = cardStatus[current.id];

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#71869A] dark:text-[#98B0C7]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
          <Layers className="w-4 h-4" />
          {current.topic ? `${current.topic} · ` : ''}
          {deckTitle}
        </span>
        <div className="flex items-center gap-3 font-mono tabular-nums font-semibold">
          <span className="text-emerald-700 dark:text-emerald-400">
            {understoodCount}/{cards.length} Understood
          </span>
          {reviewCount > 0 && (
            <span className="text-amber-700 dark:text-amber-400">
              {reviewCount} To Review
            </span>
          )}
          <span>
            Card {index + 1} / {cards.length}
          </span>
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => setRevealed((r) => !r)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setRevealed((r) => !r);
          }
        }}
        className="w-full min-h-[250px] p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] text-left flex flex-col justify-between transition-colors cursor-pointer shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#367FB8] dark:text-[#5BA8E0]">
            {revealed ? 'Answer & Concrete Example' : 'Question Prompt'}
          </span>
          {activeStatus && (
            <span
              className={`text-[11px] font-semibold ${
                activeStatus === 'understood'
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {activeStatus === 'understood'
                ? 'Marked Understood'
                : 'Marked for Review'}
            </span>
          )}
        </div>

        {!revealed ? (
          <div className="my-6 space-y-3">
            <p className="text-base sm:text-lg font-bold text-[#17324D] dark:text-white leading-relaxed">
              {current.front}
            </p>
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
              Think through your answer first, then click below or anywhere on the card to check.
            </p>
          </div>
        ) : (
          <div className="my-4 space-y-4">
            <div>
              <p className="text-[11px] font-semibold text-[#71869A] dark:text-[#98B0C7] mb-1">
                Question: {current.front}
              </p>
              <p className="text-sm sm:text-base font-semibold text-[#17324D] dark:text-white leading-relaxed">
                {current.back}
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
              <p className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0] mb-1">
                Concrete Example
              </p>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {current.example}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="text-xs text-[#71869A] dark:text-[#98B0C7]">
            {revealed ? 'Click card to return to question' : 'Click card or button to reveal answer'}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setRevealed((r) => !r);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            {revealed ? 'Hide answer' : 'Show answer'}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] whitespace-nowrap"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </button>
          <button
            type="button"
            onClick={goNext}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] whitespace-nowrap"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => markStatus('review')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs font-semibold hover:opacity-90 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Review again
          </button>
          <button
            type="button"
            onClick={() => markStatus('understood')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
          >
            <ThumbsUp className="w-3.5 h-3.5" />
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}

interface QuizRunnerProps {
  questions: ModuleQuizItem[];
  quizTitle: string;
  onQuizCompleted?: (score: number, total: number) => void;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

function InteractiveQuizRunner({
  questions,
  quizTitle,
  onQuizCompleted,
  onNotify,
}: QuizRunnerProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setAnswers({});
    setCheckedIds({});
  }, [quizTitle, questions.length]);

  const allChecked =
    questions.length > 0 && questions.every((q) => Boolean(checkedIds[q.id]));
  const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;

  const handleCheckSingle = (q: ModuleQuizItem) => {
    if (answers[q.id] === undefined) {
      onNotify(
        'Select an answer first',
        'Pick one of the options before checking your answer.',
        'warning'
      );
      return;
    }
    const nextChecked = { ...checkedIds, [q.id]: true };
    setCheckedIds(nextChecked);
    if (questions.every((item) => Boolean(nextChecked[item.id]))) {
      onQuizCompleted?.(score, questions.length);
    }
  };

  const handleCheckAll = () => {
    if (Object.keys(answers).length < questions.length) {
      onNotify(
        'Answer all questions',
        'Please select an option for each question before checking all answers.',
        'warning'
      );
      return;
    }
    const allMap: Record<string, boolean> = {};
    questions.forEach((q) => {
      allMap[q.id] = true;
    });
    setCheckedIds(allMap);
    onQuizCompleted?.(score, questions.length);
    onNotify(
      'Quiz checked',
      `You scored ${score} / ${questions.length} in ${quizTitle}.`,
      'success'
    );
  };

  return (
    <div className="max-w-3xl space-y-5">
      {questions.map((q, idx) => {
        const picked = answers[q.id];
        const checked = Boolean(checkedIds[q.id]);
        const answeredCorrectly = checked && picked === q.correctIndex;

        return (
          <div
            key={q.id}
            className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                Question {idx + 1} of {questions.length}
              </p>
              {checked && (
                <span
                  className={`text-xs font-bold ${
                    answeredCorrectly
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {answeredCorrectly ? 'Correct' : 'Incorrect'}
                </span>
              )}
            </div>

            <h3 className="text-sm font-bold text-[#17324D] dark:text-white leading-snug">
              {q.prompt}
            </h3>

            <div className="space-y-2">
              {q.options.map((opt, optIdx) => {
                const selected = picked === optIdx;
                const isCorrect = optIdx === q.correctIndex;
                let cls =
                  'bg-[#F1F6FC]/60 dark:bg-[#132538] border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE]';
                if (checked) {
                  if (isCorrect) {
                    cls =
                      'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-900 dark:text-emerald-200';
                  } else if (selected) {
                    cls =
                      'bg-rose-50 dark:bg-rose-950/35 border-rose-500 text-rose-900 dark:text-rose-200';
                  }
                } else if (selected) {
                  cls =
                    'bg-[#E6F1FA] dark:bg-[#285F91]/40 border-[#367FB8] text-[#17324D] dark:text-white';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    onClick={() =>
                      setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                    }
                    className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {!checked ? (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleCheckSingle(q)}
                  className="px-3.5 py-1.5 rounded-lg border border-[#367FB8] text-[#367FB8] dark:text-[#5BA8E0] hover:bg-[#367FB8] hover:text-white text-xs font-semibold transition-colors"
                >
                  Check answer
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                <strong className="text-[#17324D] dark:text-white">
                  {answeredCorrectly ? 'Why this is right: ' : 'Explanation: '}
                </strong>
                {q.explanation}
              </div>
            )}
          </div>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E]">
        {allChecked ? (
          <>
            <span className="text-sm font-bold text-[#17324D] dark:text-white font-mono tabular-nums">
              Final Score: {score} / {questions.length} (
              {Math.round((score / Math.max(1, questions.length)) * 100)}%)
            </span>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setCheckedIds({});
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold hover:border-[#367FB8]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake Quiz
            </button>
          </>
        ) : (
          <>
            <span className="text-xs text-[#71869A] dark:text-[#98B0C7]">
              Select your answers above and check individually or grade the full quiz.
            </span>
            <button
              type="button"
              onClick={handleCheckAll}
              className="px-5 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold whitespace-nowrap"
            >
              Check all answers &amp; view score
            </button>
          </>
        )}
      </div>
    </div>
  );
}

interface LessonQuickQuizCardProps {
  questions: ModuleQuizItem[];
  onQuizCompleted?: () => void;
}

function LessonQuickQuizCard({
  questions,
  onQuizCompleted,
}: LessonQuickQuizCardProps) {
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [showScoreSummary, setShowScoreSummary] = useState(false);
  const [selectionWarning, setSelectionWarning] = useState(false);

  useEffect(() => {
    setQIndex(0);
    setAnswers({});
    setCheckedIds({});
    setShowScoreSummary(false);
    setSelectionWarning(false);
  }, [questions]);

  if (!questions || questions.length === 0) return null;

  const current = questions[qIndex] || questions[0];
  const picked = answers[current.id];
  const checked = Boolean(checkedIds[current.id]);
  const answeredCorrectly = checked && picked === current.correctIndex;
  const allChecked = questions.every((q) => Boolean(checkedIds[q.id]));
  const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
  const scorePct = Math.round((score / Math.max(1, questions.length)) * 100);

  const handleCheckAnswer = () => {
    if (picked === undefined) {
      setSelectionWarning(true);
      return;
    }
    setSelectionWarning(false);
    const nextChecked = { ...checkedIds, [current.id]: true };
    setCheckedIds(nextChecked);
    if (questions.every((q) => Boolean(nextChecked[q.id]))) {
      onQuizCompleted?.();
    }
  };

  const handleReset = () => {
    setQIndex(0);
    setAnswers({});
    setCheckedIds({});
    setShowScoreSummary(false);
    setSelectionWarning(false);
  };

  const nextUncheckedIdx = questions.findIndex(
    (q, idx) => idx !== qIndex && !checkedIds[q.id]
  );

  return (
    <div className="md:col-span-6 p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] flex flex-col justify-between gap-3">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-[#367FB8]" />
            Lesson Quiz (QCM)
          </h3>
          {showScoreSummary ? (
            <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400">
              Completed
            </span>
          ) : (
            <span className="text-[11px] font-mono tabular-nums font-semibold text-[#71869A] dark:text-[#98B0C7]">
              Question {qIndex + 1} / {questions.length}
            </span>
          )}
        </div>

        {showScoreSummary && allChecked ? (
          <div className="space-y-3">
            <div className="p-3.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-1">
              <p className="text-sm font-bold text-[#17324D] dark:text-white font-mono tabular-nums">
                Score: {score} / {questions.length} ({scorePct}%)
              </p>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {scorePct >= 75
                  ? 'Strong grasp of the lesson concepts. You are ready to try the practice exercise below.'
                  : 'Good check-in. Review any missed explanations before moving to the practice exercise.'}
              </p>
            </div>

            <div className="space-y-1.5">
              {questions.map((q, idx) => {
                const isRight = answers[q.id] === q.correctIndex;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setQIndex(idx);
                      setShowScoreSummary(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538] text-left text-xs hover:border-[#367FB8] transition-colors"
                  >
                    <span className="text-[#243B53] dark:text-[#EAF2FA] truncate">
                      Q{idx + 1}. {q.prompt}
                    </span>
                    <span
                      className={`shrink-0 font-semibold ${
                        isRight
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isRight ? 'Correct' : 'Incorrect'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs sm:text-[13px] font-semibold text-[#17324D] dark:text-white leading-snug">
              {current.prompt}
            </p>

            <div className="space-y-2">
              {current.options.map((opt, optIdx) => {
                const selected = picked === optIdx;
                const isCorrect = optIdx === current.correctIndex;
                let cls =
                  'bg-[#F1F6FC]/60 dark:bg-[#132538] border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]';

                if (checked) {
                  if (isCorrect) {
                    cls =
                      'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-medium';
                  } else if (selected) {
                    cls =
                      'bg-rose-50 dark:bg-rose-950/35 border-rose-500 text-rose-900 dark:text-rose-200';
                  } else {
                    cls =
                      'bg-[#F1F6FC]/40 dark:bg-[#132538]/70 border-[#D2E2EF] dark:border-[#26425E] text-[#71869A] dark:text-[#98B0C7]';
                  }
                } else if (selected) {
                  cls =
                    'bg-[#E6F1FA] dark:bg-[#285F91]/40 border-[#367FB8] text-[#17324D] dark:text-white font-medium';
                }

                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={checked}
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, [current.id]: optIdx }));
                      setSelectionWarning(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs leading-relaxed transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {selectionWarning && !checked && (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-400">
                Select one answer choice above, then click &ldquo;Check answer.&rdquo;
              </p>
            )}

            {checked && (
              <div className="p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-xs leading-relaxed space-y-1">
                <p
                  className={`font-bold ${
                    answeredCorrectly
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-rose-700 dark:text-rose-400'
                  }`}
                >
                  {answeredCorrectly ? 'Correct' : 'Incorrect'}
                </p>
                <p className="text-[#243B53] dark:text-[#CBDCEE]">
                  {current.explanation}
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#D2E2EF]/70 dark:border-[#26425E]">
        {showScoreSummary && allChecked ? (
          <>
            <button
              type="button"
              onClick={() => {
                setQIndex(0);
                setShowScoreSummary(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8]"
            >
              Review answers
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake quiz
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={qIndex === 0}
                onClick={() => {
                  setQIndex((i) => Math.max(0, i - 1));
                  setSelectionWarning(false);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              {allChecked && (
                <span className="text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 pl-1">
                  Score: {score}/{questions.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!checked ? (
                <button
                  type="button"
                  onClick={handleCheckAnswer}
                  className="px-3.5 py-1.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Check answer
                </button>
              ) : allChecked ? (
                <button
                  type="button"
                  onClick={() => setShowScoreSummary(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  View score ({score}/{questions.length})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx =
                      qIndex < questions.length - 1
                        ? qIndex + 1
                        : nextUncheckedIdx >= 0
                          ? nextUncheckedIdx
                          : 0;
                    setQIndex(nextIdx);
                    setSelectionWarning(false);
                  }}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  Next question
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function SkillDimensionPage({
  dimension,
  progress,
  onToggleStep,
  onToggleSkillComplete,
  onNotify,
}: SkillDimensionPageProps) {
  const meta = DIMENSION_META[dimension];
  const studyPack = DIMENSION_STUDY_PACKS[dimension];
  const navigate = useNavigate();
  const { skillId } = useParams<{ skillId?: string }>();

  const [catalogView, setCatalogView] = useState<
    'courses' | 'flashcards' | 'quiz' | 'resources'
  >('courses');
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Detail view states — ALWAYS starts on the Lesson before exercises/questions
  const [activeTab, setActiveTab] = useState<
    'learn' | 'practice' | 'flashcards' | 'quiz'
  >('learn');
  const [answerDraft, setAnswerDraft] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showSampleAnswer, setShowSampleAnswer] = useState(false);
  const [selfChecks, setSelfChecks] = useState<string[]>([]);

  // Expandable built-in article state
  const [expandedArticleId, setExpandedArticleId] = useState<string | null>(
    studyPack.articles.find((a) => !a.isExternal)?.id || null
  );

  useEffect(() => {
    setActiveTab('learn');
    setAnswerDraft('');
    setShowHint(false);
    setShowSampleAnswer(false);
    setSelfChecks([]);
  }, [skillId, dimension]);

  useEffect(() => {
    setCatalogView('courses');
    setSelectedCategory('All');
    setSearch('');
  }, [dimension]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(meta.catalog.map((s) => s.category)))],
    [meta.catalog]
  );

  const filteredSkills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return meta.catalog.filter((s) => {
      const catOk =
        selectedCategory === 'All' || s.category === selectedCategory;
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [meta.catalog, search, selectedCategory]);

  const selectedSkill: SkillModuleItem | null = useMemo(
    () => (skillId ? meta.catalog.find((s) => s.id === skillId) || null : null),
    [meta.catalog, skillId]
  );

  const handleCompareSampleAnswer = () => {
    if (!selectedSkill) return;
    setShowSampleAnswer(true);
    const attemptKey = `practice:${selectedSkill.id}`;
    if (!progress.completedStepKeys.includes(attemptKey)) {
      onToggleStep(attemptKey);
    }
    onNotify(
      'Sample answer displayed',
      'Compare your reasoning with the model response and self-assessment checklist below.',
      'success'
    );
  };

  // Dedicated Skill Topic Detail View (/skills/<dimension>/:skillId)
  if (selectedSkill) {
    const isMastered = progress.completedSkillIds.includes(selectedSkill.id);
    const stepsDone = selectedSkill.learningPath.filter((_, idx) =>
      progress.completedStepKeys.includes(`${selectedSkill.id}:${idx}`)
    ).length;
    const rubricPoints = studyPack.exerciseRubrics[selectedSkill.id] || [
      'Framed the engineering constraints and trade-offs clearly.',
      'Included concrete validation checks or measurable acceptance criteria.',
    ];
    const teaching = resolveModuleTeaching(selectedSkill, rubricPoints);
    const handoutUrl = selectedSkill.handoutUrl || studyPack.pdfGuide.fileUrl;
    const handoutFileName =
      selectedSkill.handoutFileName || studyPack.pdfGuide.fileName;
    const handoutLabel =
      selectedSkill.handoutLabel || `Download ${meta.title} Handout (PDF)`;

    const topicTabs: {
      id: 'learn' | 'practice' | 'flashcards' | 'quiz';
      label: string;
    }[] = [
      {
        id: 'learn',
        label: '1. Lesson & Handout',
      },
      {
        id: 'practice',
        label: '2. Practice Exercise',
      },
    ];
    if (selectedSkill.moduleFlashcards && selectedSkill.moduleFlashcards.length > 0) {
      topicTabs.push({
        id: 'flashcards',
        label: `3. Flashcards (${selectedSkill.moduleFlashcards.length})`,
      });
    }
    if (selectedSkill.moduleQuiz && selectedSkill.moduleQuiz.length > 0) {
      topicTabs.push({
        id: 'quiz',
        label: `4. Short Quiz (${selectedSkill.moduleQuiz.length} Qs)`,
      });
    }

    return (
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(meta.basePath)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {meta.title}
          </button>

          <button
            type="button"
            onClick={() => onToggleSkillComplete(selectedSkill.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              isMastered
                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                : 'border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isMastered ? 'Module Completed' : 'Mark Module Complete'}
          </button>
        </div>

        <SpotlightSurface className="p-6 rounded-2xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
              {selectedSkill.dimension} · {selectedSkill.category}
            </p>
            <span className="font-mono text-xs tabular-nums font-semibold text-[#71869A] dark:text-[#98B0C7]">
              {stepsDone} / {selectedSkill.learningPath.length} takeaways checked
            </span>
          </div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white mt-1">
            {selectedSkill.name}
          </h1>
          <p className="text-sm text-[#243B53] dark:text-[#CBDCEE] mt-2 leading-relaxed">
            {selectedSkill.summary}
          </p>

          <div className="mt-4">
            <AnimatedProgressBar
              percent={Math.round(
                (stepsDone / Math.max(1, selectedSkill.learningPath.length)) *
                  100
              )}
              className="h-1.5"
            />
          </div>
        </SpotlightSurface>

        {/* Guided Learning Path Step Bar */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl w-fit">
          {topicTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white'
                    : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="skill-detail-tab"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-[#367FB8]"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: MOTION_EASE }}
          >
            {activeTab === 'learn' && (
              <div className="space-y-5">
                {/* Teaching Material FIRST */}
                <div className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-5">
                  <div className="space-y-1.5">
                    <h2 className="text-base font-bold text-[#17324D] dark:text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
                      Core Lesson &amp; Concept Explanation
                    </h2>
                    <p className="text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                      {teaching.lessonOverview}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {teaching.lessonSections.map((sec) => (
                      <div
                        key={sec.heading}
                        className="p-4 rounded-xl bg-[#F1F6FC]/70 dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-2"
                      >
                        <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                          {sec.heading}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                          {sec.explanation}
                        </p>
                        <p className="text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
                          Key Takeaway: {sec.keyTakeaway}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Concrete University Project Group Example */}
                  <div className="p-5 rounded-xl bg-[#E6F1FA]/80 dark:bg-[#102437] border border-[#5BA8E0]/50 space-y-2.5">
                    <p className="text-xs font-bold text-[#17324D] dark:text-[#5BA8E0]">
                      {teaching.universityExample.title}
                    </p>
                    <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                      <strong>Situation:</strong> {teaching.universityExample.situation}
                    </p>
                    <p className="text-xs text-[#243B53] dark:text-[#EAF2FA] leading-relaxed">
                      <strong>How It Works in Practice:</strong>{' '}
                      {teaching.universityExample.application}
                    </p>
                  </div>
                </div>

                {/* Course Handout PDF + Lesson Quiz (QCM) */}
                <div className="grid md:grid-cols-12 gap-5">
                  <div className="md:col-span-6 p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
                    <h3 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#367FB8]" />
                      Course Handout (PDF)
                    </h3>
                    <p className="text-xs text-[#71869A] dark:text-[#98B0C7] leading-relaxed">
                      Open or download the printable handout containing the full lesson notes, examples, and quick revision checklist.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <a
                        href={handoutUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8]"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
                        Open PDF
                      </a>
                      <a
                        href={handoutUrl}
                        download={handoutFileName}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {handoutLabel}
                      </a>
                    </div>
                  </div>

                  <LessonQuickQuizCard
                    key={selectedSkill.id}
                    questions={teaching.lessonQuiz}
                    onQuizCompleted={() => {
                      const key = `lesson-quiz:${selectedSkill.id}`;
                      if (!progress.completedStepKeys.includes(key)) {
                        onToggleStep(key);
                      }
                    }}
                  />
                </div>

                {/* Clear CTA to Practice */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E]">
                  <p className="text-xs text-[#5E768D] dark:text-[#98B0C7]">
                    Ready to apply what you just read? Try the exercise using the lesson concepts.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('practice')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Continue to practice
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'practice' && (
              <div className="space-y-5">
                <div className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                        Practice Exercise Based on the Lesson
                      </p>
                      <h2 className="text-base font-bold text-[#17324D] dark:text-white mt-0.5">
                        {selectedSkill.exerciseTitle}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowHint((h) => !h)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] whitespace-nowrap"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
                      {showHint ? 'Hide hint' : 'Need a hint?'}
                    </button>
                  </div>

                  <div className="p-4 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] text-xs sm:text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed space-y-2">
                    <p>
                      <strong>Scenario:</strong> {selectedSkill.exerciseScenario}
                    </p>
                    <p>
                      <strong>Instructions:</strong> {selectedSkill.exercisePrompt}
                    </p>
                  </div>

                  {showHint && (
                    <div className="p-4 rounded-lg bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5 leading-relaxed">
                      <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold mb-0.5">Hint</p>
                        <p>{teaching.exerciseHint}</p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#17324D] dark:text-white mb-1.5">
                      Your Short Response
                    </label>
                    <textarea
                      rows={6}
                      value={answerDraft}
                      onChange={(e) => setAnswerDraft(e.target.value)}
                      placeholder="Write your short response applying the concepts from the lesson..."
                      className="w-full p-3.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('learn')}
                      className="text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                    >
                      Re-read Lesson
                    </button>

                    <button
                      type="button"
                      onClick={handleCompareSampleAnswer}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      {showSampleAnswer
                        ? 'Refresh Sample Answer'
                        : 'Compare with a sample answer'}
                    </button>
                  </div>
                </div>

                {showSampleAnswer && (
                  <div className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#5BA8E0]/60 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#D2E2EF] dark:border-[#26425E]">
                      <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                        Sample Answer &amp; Self-Assessment Checklist
                      </h3>
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        Compare your approach
                      </span>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] space-y-1.5">
                      <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                        Sample Answer
                      </p>
                      <pre className="text-xs text-[#243B53] dark:text-[#EAF2FA] whitespace-pre-wrap font-sans leading-relaxed">
                        {teaching.sampleAnswer}
                      </pre>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-bold text-[#17324D] dark:text-white">
                        Self-Assessment Checklist (Check what your response included)
                      </p>
                      {teaching.selfAssessmentChecklist.map((pt) => {
                        const checked = selfChecks.includes(pt);
                        return (
                          <button
                            key={pt}
                            type="button"
                            onClick={() =>
                              setSelfChecks((prev) =>
                                prev.includes(pt)
                                  ? prev.filter((x) => x !== pt)
                                  : [...prev, pt]
                              )
                            }
                            className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-left text-xs"
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-[#71869A] shrink-0 mt-0.5" />
                            )}
                            <span
                              className={
                                checked
                                  ? 'text-emerald-800 dark:text-emerald-300 font-medium'
                                  : 'text-[#243B53] dark:text-[#CBDCEE]'
                              }
                            >
                              {pt}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedSkill.moduleFlashcards && (
                      <div className="flex flex-wrap justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setActiveTab('flashcards')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold"
                        >
                          Practice Flashcards
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'flashcards' && selectedSkill.moduleFlashcards && (
              <div className="space-y-4">
                <InteractiveFlashcardDeck
                  cards={selectedSkill.moduleFlashcards}
                  deckTitle={selectedSkill.name}
                  onCompleteDeck={() => {
                    const key = `flash:${selectedSkill.id}`;
                    if (!progress.completedStepKeys.includes(key)) {
                      onToggleStep(key);
                    }
                  }}
                  onNotify={onNotify}
                />
                {selectedSkill.moduleQuiz && (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setActiveTab('quiz')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold"
                    >
                      Continue to Short Quiz
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'quiz' && selectedSkill.moduleQuiz && (
              <InteractiveQuizRunner
                questions={selectedSkill.moduleQuiz}
                quizTitle={selectedSkill.name}
                onQuizCompleted={() => {
                  const key = `quiz:${selectedSkill.id}`;
                  if (!progress.completedStepKeys.includes(key)) {
                    onToggleStep(key);
                  }
                }}
                onNotify={onNotify}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // Catalog View (/skills/<dimension>)
  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
            {meta.title}
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            {meta.subtitle}
          </p>
        </div>

        <a
          href={studyPack.pdfGuide.fileUrl}
          download={studyPack.pdfGuide.fileName}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <Download className="w-3.5 h-3.5" />
          Download Study Guide (PDF)
        </a>
      </div>

      {/* Section Switcher Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl w-fit">
        {[
          {
            id: 'courses' as const,
            label: `Lessons & Topics (${meta.catalog.length})`,
          },
          {
            id: 'flashcards' as const,
            label: `Flashcards (${studyPack.flashcards.length})`,
          },
          {
            id: 'quiz' as const,
            label: `Quick Quiz (${studyPack.quiz.length} Qs)`,
          },
          { id: 'resources' as const, label: 'Articles, Cases & PDF' },
        ].map((tab) => {
          const active = catalogView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCatalogView(tab.id)}
              className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'text-white'
                  : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId={`dim-subtab-${dimension}`}
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-[#367FB8]"
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {catalogView === 'courses' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[#71869A] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${meta.title.toLowerCase()}...`}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'text-white'
                        : 'bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`skill-cat-${dimension}`}
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#367FB8]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSkills.map((skill) => {
              const mastered = progress.completedSkillIds.includes(skill.id);
              const stepsDone = skill.learningPath.filter((_, idx) =>
                progress.completedStepKeys.includes(`${skill.id}:${idx}`)
              ).length;
              const pct = Math.round(
                (stepsDone / Math.max(1, skill.learningPath.length)) * 100
              );

              return (
                <SpotlightSurface
                  key={skill.id}
                  asButton
                  interactive
                  onClick={() => navigate(`${meta.basePath}/${skill.id}`)}
                  className="group text-left p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] dark:hover:border-[#5BA8E0] transition-colors shadow-xs"
                >
                  <div className="h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                          {skill.category}
                        </span>
                        {mastered && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Completed
                          </span>
                        )}
                      </div>
                      <h2 className="text-sm font-bold text-[#17324D] dark:text-white mt-2 group-hover:text-[#367FB8] dark:group-hover:text-[#5BA8E0]">
                        {skill.name}
                      </h2>
                      <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1.5 leading-relaxed">
                        {skill.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#D2E2EF]/70 dark:border-[#26425E] space-y-2.5">
                      <AnimatedProgressBar percent={pct} className="h-1.5" />
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono tabular-nums text-[#71869A] dark:text-[#98B0C7]">
                          Lesson + Handout + Exercise
                        </span>
                        <span className="font-semibold text-[#367FB8] dark:text-[#5BA8E0] inline-flex items-center gap-1">
                          Open Lesson
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                </SpotlightSurface>
              );
            })}
          </div>
        </>
      )}

      {catalogView === 'flashcards' && (
        <InteractiveFlashcardDeck
          cards={studyPack.flashcards}
          deckTitle={`${meta.title} Flashcards`}
          onCompleteDeck={() => {
            const fcKey = `flash:${dimension}`;
            if (!progress.completedStepKeys.includes(fcKey)) {
              onToggleStep(fcKey);
            }
          }}
          onNotify={onNotify}
        />
      )}

      {catalogView === 'quiz' && (
        <InteractiveQuizRunner
          questions={studyPack.quiz}
          quizTitle={meta.title}
          onQuizCompleted={() => {
            const quizKey = `quiz:${dimension}`;
            if (!progress.completedStepKeys.includes(quizKey)) {
              onToggleStep(quizKey);
            }
          }}
          onNotify={onNotify}
        />
      )}

      {catalogView === 'resources' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
              <div className="flex items-center gap-2 text-[#367FB8] dark:text-[#5BA8E0]">
                <FileText className="w-4 h-4" />
                <span className="text-xs font-bold">
                  {studyPack.pdfGuide.pagesLabel}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                {studyPack.pdfGuide.title}
              </h2>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7] leading-relaxed">
                {studyPack.pdfGuide.subtitle}
              </p>
              <p className="text-[11px] text-[#243B53] dark:text-[#CBDCEE]">
                Includes: {studyPack.pdfGuide.topics.join(' · ')}
              </p>
              <a
                href={studyPack.pdfGuide.fileUrl}
                download={studyPack.pdfGuide.fileName}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF Resource
              </a>
            </div>

            {studyPack.caseStudies.map((cs) => (
              <div
                key={cs.id}
                className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3"
              >
                <span className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                  Case Study
                </span>
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                  {cs.title}
                </h3>
                <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                  {cs.context}
                </p>
                <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                  Decision Question: {cs.decisionPrompt}
                </p>
                <ul className="space-y-1 text-xs text-[#71869A] dark:text-[#98B0C7] list-disc pl-4">
                  {cs.modelTakeaways.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
              Reading Notes &amp; Verified External References
            </h2>
            {studyPack.articles.map((art) => {
              const open = expandedArticleId === art.id;
              return (
                <div
                  key={art.id}
                  className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                      {art.sourceLabel}
                    </span>
                    <span className="text-[#71869A] dark:text-[#98B0C7]">
                      {art.readTime}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                    {art.title}
                  </h3>
                  <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                    {art.summary}
                  </p>

                  {art.isExternal && art.externalUrl ? (
                    <a
                      href={art.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline pt-1"
                    >
                      Open Official Documentation
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    art.keyTakeaways && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedArticleId(open ? null : art.id)
                          }
                          className="text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                        >
                          {open
                            ? 'Hide Key Takeaways'
                            : 'Read Key Takeaways Inline'}
                        </button>
                        {open && (
                          <ul className="mt-2.5 space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE] list-disc pl-4">
                            {art.keyTakeaways.map((pt) => (
                              <li key={pt}>{pt}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
