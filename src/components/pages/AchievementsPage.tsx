import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import {
  AcademicDocument,
  AppView,
  DevelopmentProgress,
  OpportunityApplication,
  PortfolioEntry,
  ResearchProject,
  StudentProfile,
} from '../../types/elevate';

interface AchievementsPageProps {
  profile: StudentProfile;
  progress: DevelopmentProgress;
  documents: AcademicDocument[];
  applications: OpportunityApplication[];
  portfolio: PortfolioEntry[];
  researchProject: ResearchProject;
  onNavigate: (view: AppView) => void;
}

export function AchievementsPage({
  profile,
  progress,
  documents,
  applications,
  portfolio,
  researchProject,
  onNavigate,
}: AchievementsPageProps) {
  const milestones = [
    {
      id: 'ach-onboarding',
      title: 'Engineering Profile Personalized',
      category: 'Foundation',
      description:
        'Completed your 5-step academic, specialization, and career goal setup.',
      unlocked: profile.onboardingCompleted,
      targetView: 'onboarding' as AppView,
      actionLabel: 'Complete Onboarding',
    },
    {
      id: 'ach-hard-1',
      title: 'Technical Practitioner',
      category: 'Hard Skills',
      description:
        'Completed at least 1 technical domain module in Hard Skills.',
      unlocked: progress.completedSkillIds.some((id) => id.startsWith('hs-')),
      targetView: 'hard-skills' as AppView,
      actionLabel: 'Open Hard Skills',
    },
    {
      id: 'ach-soft-1',
      title: 'Clear Communicator',
      category: 'Soft Skills',
      description:
        'Completed at least 1 interpersonal or communication module in Soft Skills.',
      unlocked: progress.completedSkillIds.some((id) => id.startsWith('ss-')),
      targetView: 'soft-skills' as AppView,
      actionLabel: 'Open Soft Skills',
    },
    {
      id: 'ach-lead-1',
      title: 'Emerging Engineering Leader',
      category: 'Leadership',
      description:
        'Completed at least 1 engineering leadership module and decision case.',
      unlocked: progress.completedSkillIds.some(
        (id) => id.startsWith('ld-') || id.startsWith('lm-')
      ),
      targetView: 'leadership' as AppView,
      actionLabel: 'Open Leadership',
    },
    {
      id: 'ach-mg-1',
      title: 'Engineering Project Planner',
      category: 'Management',
      description:
        'Completed at least 1 project planning, RACI, or risk management module.',
      unlocked: progress.completedSkillIds.some((id) => id.startsWith('mg-')),
      targetView: 'management' as AppView,
      actionLabel: 'Open Management',
    },
    {
      id: 'ach-ps-1',
      title: 'First Case Solved',
      category: 'Problem Solving Lab',
      description:
        'Submitted an independent attempt and verified reasoning in Problem Solving Lab.',
      unlocked: progress.completedChallengeIds.length >= 1,
      targetView: 'problem-solving' as AppView,
      actionLabel: 'Solve a Challenge',
    },
    {
      id: 'ach-ps-3',
      title: 'Multi-Disciplinary Thinker',
      category: 'Problem Solving Lab',
      description: 'Completed 3 or more Problem Solving Lab scenarios.',
      unlocked: progress.completedChallengeIds.length >= 3,
      targetView: 'problem-solving' as AppView,
      actionLabel: 'Explore Challenges',
    },
    {
      id: 'ach-research',
      title: 'Scientific Method Builder',
      category: 'Research Hub',
      description:
        'Completed 3 or more lessons in the Research Methodology Hub.',
      unlocked: (researchProject.completedLessons?.length || 0) >= 3,
      targetView: 'research' as AppView,
      actionLabel: 'Open Research Hub',
    },
    {
      id: 'ach-writing',
      title: 'Structured Technical Author',
      category: 'Academic Writing Lab',
      description:
        'Created and worked on at least 2 structured documents in Academic Writing Lab.',
      unlocked: documents.length >= 2,
      targetView: 'writing-lab' as AppView,
      actionLabel: 'Open Writing Lab',
    },
    {
      id: 'ach-career',
      title: 'Portfolio & Career Ready',
      category: 'Career Launch',
      description:
        'Maintained 3+ portfolio items and tracked at least 1 opportunity.',
      unlocked: portfolio.length >= 3 && applications.length >= 1,
      targetView: 'profile' as AppView,
      actionLabel: 'Update Portfolio',
    },
  ];

  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <Award className="w-6 h-6 text-[#367FB8] dark:text-[#5BA8E0]" />
            My Achievements
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Completion records and badges earned directly from your verified course modules, exercises, and projects
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#17324D] dark:text-white font-mono tabular-nums self-start">
          {unlockedCount} / {milestones.length} Unlocked
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {milestones.map((m) => (
          <div
            key={m.id}
            className={`p-5 rounded-xl border flex flex-col justify-between transition-colors ${
              m.unlocked
                ? 'bg-white dark:bg-[#172C42] border-[#5BA8E0]/60 shadow-xs'
                : 'bg-[#F1F6FC]/70 dark:bg-[#132538]/60 border-[#D2E2EF] dark:border-[#26425E] opacity-85'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                  {m.category}
                </span>
                {m.unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-[#71869A]" />
                )}
              </div>
              <h2 className="text-sm font-bold text-[#17324D] dark:text-white mt-2">
                {m.title}
              </h2>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1.5 leading-relaxed">
                {m.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#D2E2EF]/70 dark:border-[#26425E] flex items-center justify-between text-xs">
              <span
                className={`font-semibold ${
                  m.unlocked
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-[#71869A]'
                }`}
              >
                {m.unlocked ? 'Unlocked' : 'In Progress'}
              </span>
              {!m.unlocked && (
                <button
                  type="button"
                  onClick={() => onNavigate(m.targetView)}
                  className="inline-flex items-center gap-1 font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                >
                  {m.actionLabel}
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
