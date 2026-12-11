import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  ListChecks,
} from 'lucide-react';
import {
  DevelopmentProgress,
  StudentProfile,
} from '../../types/elevate';
import {
  PROBLEM_SOLVING_CHALLENGES,
  ProblemChallenge,
} from '../../data/skillsData';
import { SpotlightSurface } from '../ui/MotionPrimitives';

interface ProblemSolvingLabPageProps {
  profile: StudentProfile;
  progress: DevelopmentProgress;
  onMarkChallengeComplete: (challengeId: string) => void;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

const CATEGORIES = [
  'All',
  'Technical problems',
  'Logical reasoning',
  'Team management',
  'Leadership scenarios',
  'Business cases',
  'Communication challenges',
] as const;

const DIFFICULTIES = ['All', 'Foundational', 'Intermediate', 'Advanced'] as const;

export function ProblemSolvingLabPage({
  progress,
  onMarkChallengeComplete,
  onNotify,
}: ProblemSolvingLabPageProps) {
  const navigate = useNavigate();
  const { challengeId } = useParams<{ challengeId?: string }>();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [responseDraft, setResponseDraft] = useState('');
  const [revealedHintsCount, setRevealedHintsCount] = useState(0);
  const [explanationUnlocked, setExplanationUnlocked] = useState(false);

  const [checkedChecklist, setCheckedChecklist] = useState<string[]>([]);

  useEffect(() => {
    setResponseDraft('');
    setRevealedHintsCount(0);
    setExplanationUnlocked(false);
    setCheckedChecklist([]);
  }, [challengeId]);

  const visibleChallenges = useMemo(() => {
    return PROBLEM_SOLVING_CHALLENGES.filter((c) => {
      const catOk = selectedCategory === 'All' || c.category === selectedCategory;
      const diffOk = selectedDifficulty === 'All' || c.difficulty === selectedDifficulty;
      return catOk && diffOk;
    });
  }, [selectedCategory, selectedDifficulty]);

  const activeChallenge: ProblemChallenge | null = useMemo(
    () => (challengeId ? PROBLEM_SOLVING_CHALLENGES.find((c) => c.id === challengeId) || null : null),
    [challengeId]
  );

  const handleUnlockSolution = () => {
    if (!activeChallenge) return;
    setExplanationUnlocked(true);
    onMarkChallengeComplete(activeChallenge.id);
    onNotify(
      'Sample answer displayed',
      'Compare your reasoning with the explanation and self-assessment checklist below.',
      'success'
    );
  };

  if (activeChallenge) {
    const solved = progress.completedChallengeIds.includes(activeChallenge.id);
    const totalHints = activeChallenge.hints.length;

    return (
      <div className="space-y-6 max-w-4xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/problem-solving')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Problem Solving Lab
          </button>

          {solved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              Challenge Completed
            </span>
          )}
        </div>

        {/* 1. Concept Lesson BEFORE Exercise */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3 shadow-xs">
          <span className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
            {activeChallenge.category} · {activeChallenge.difficulty} · Core Concept Lesson
          </span>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#17324D] dark:text-white">
            {activeChallenge.title}
          </h1>
          <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] space-y-2">
            <p className="text-xs font-bold text-[#17324D] dark:text-white">
              Lesson: {activeChallenge.conceptLesson.title}
            </p>
            <p className="text-xs sm:text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
              {activeChallenge.conceptLesson.explanation}
            </p>
            <p className="text-xs text-[#367FB8] dark:text-[#5BA8E0] leading-relaxed">
              <strong>Example:</strong> {activeChallenge.conceptLesson.example}
            </p>
          </div>
        </div>

        {/* 2. Practical Scenario & Response */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-4 shadow-xs">
          <h2 className="text-base font-bold text-[#17324D] dark:text-white">
            Practice Scenario
          </h2>

          <p className="text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
            {activeChallenge.description}
          </p>

          <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538]">
            <p className="text-xs font-bold text-[#17324D] dark:text-white mb-2">
              Instructions
            </p>
            <ol className="space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE] list-decimal pl-4">
              {activeChallenge.instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#17324D] dark:text-white inline-flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#367FB8]" />
                Hints ({revealedHintsCount} / {totalHints} shown)
              </span>
              {revealedHintsCount < totalHints && (
                <button
                  type="button"
                  onClick={() => setRevealedHintsCount((c) => Math.min(totalHints, c + 1))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] hover:border-[#367FB8] text-xs font-semibold text-[#17324D] dark:text-white transition-colors"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[#367FB8]" />
                  {revealedHintsCount === 0 ? 'Need a hint?' : `Show hint ${revealedHintsCount + 1}`}
                </button>
              )}
            </div>

            {revealedHintsCount > 0 && (
              <div className="space-y-2">
                {activeChallenge.hints.slice(0, revealedHintsCount).map((hint, idx) => (
                  <div
                    key={hint}
                    className="p-3.5 rounded-lg bg-[#E6F1FA]/80 dark:bg-[#132538] text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed"
                  >
                    <strong className="text-[#17324D] dark:text-white">Hint {idx + 1}:</strong> {hint}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#17324D] dark:text-white mb-1.5">
              Your Short Response
            </label>
            <textarea
              rows={6}
              value={responseDraft}
              onChange={(e) => setResponseDraft(e.target.value)}
              placeholder="Write your reasoning and proposed steps before comparing with the sample answer..."
              className="w-full p-3.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleUnlockSolution}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors"
            >
              <ListChecks className="w-3.5 h-3.5" />
              {explanationUnlocked ? 'Refresh sample answer' : 'Compare with a sample answer'}
            </button>
          </div>
        </div>

        {explanationUnlocked && (
          <div className="p-6 rounded-2xl bg-white dark:bg-[#172C42] border border-[#5BA8E0]/60 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D2E2EF] dark:border-[#26425E]">
              <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
                Sample Answer &amp; Explanation
              </h2>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                Completed &amp; Logged
              </span>
            </div>

            <p className="text-xs sm:text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
              {activeChallenge.solutionExplanation}
            </p>

            <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] space-y-2">
              <p className="text-xs font-bold text-[#285F91] dark:text-[#5BA8E0]">
                Self-Assessment Checklist (tick what your response covered)
              </p>
              <div className="space-y-1.5">
                {activeChallenge.verificationChecklist.map((item) => {
                  const ticked = checkedChecklist.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setCheckedChecklist((prev) =>
                          prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
                        )
                      }
                      className="w-full flex items-start gap-2 p-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-left text-xs text-[#243B53] dark:text-[#CBDCEE]"
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          ticked ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#71869A]/40'
                        }`}
                      />
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
            Problem Solving Lab
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Practice structured engineering reasoning with progressive hints, solution breakdowns, and self-verification checklists.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-lg self-start">
          {DIFFICULTIES.map((diff) => {
            const active = selectedDifficulty === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setSelectedDifficulty(diff)}
                className={`relative px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-white'
                    : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="ps-diff-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute inset-0 rounded-md bg-[#367FB8]"
                  />
                )}
                <span className="relative z-10">{diff}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => {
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
                  layoutId="ps-cat-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-[#367FB8]"
                />
              )}
              <span className="relative z-10">{cat}</span>
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleChallenges.map((c) => {
          const solved = progress.completedChallengeIds.includes(c.id);
          return (
            <SpotlightSurface
              key={c.id}
              asButton
              interactive
              onClick={() => navigate(`/problem-solving/${c.id}`)}
              className="group text-left p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] dark:hover:border-[#5BA8E0] transition-colors shadow-xs"
            >
              <div className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-[#367FB8] dark:text-[#5BA8E0]">{c.category}</span>
                    <span className="text-[#71869A] dark:text-[#98B0C7]">{c.difficulty}</span>
                  </div>
                  <h2 className="text-sm font-bold text-[#17324D] dark:text-white mt-2 group-hover:text-[#367FB8] dark:group-hover:text-[#5BA8E0]">
                    {c.title}
                  </h2>
                  <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-2 line-clamp-3 leading-relaxed">
                    {c.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#D2E2EF]/70 dark:border-[#26425E] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#71869A] dark:text-[#98B0C7]">
                    {solved ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">Completed</span>
                      </>
                    ) : (
                      <>
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>{c.hints.length} hints available</span>
                      </>
                    )}
                  </span>
                  <span className="font-semibold text-[#367FB8] dark:text-[#5BA8E0] inline-flex items-center gap-1">
                    Open
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </SpotlightSurface>
          );
        })}
      </div>
    </div>
  );
}
