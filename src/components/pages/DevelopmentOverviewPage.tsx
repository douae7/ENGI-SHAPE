import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Compass,
  Cpu,
  FlaskConical,
  Kanban,
  Users,
} from 'lucide-react';
import { AppView, DevelopmentProgress } from '../../types/elevate';
import {
  HARD_SKILLS_CATALOG,
  LEADERSHIP_CATALOG,
  MANAGEMENT_CATALOG,
  PROBLEM_SOLVING_CHALLENGES,
  SOFT_SKILLS_CATALOG,
} from '../../data/skillsData';
import { AnimatedProgressBar, SpotlightSurface } from '../ui/MotionPrimitives';

interface DevelopmentOverviewPageProps {
  progress: DevelopmentProgress;
  onNavigate: (view: AppView) => void;
}

export function DevelopmentOverviewPage({ progress, onNavigate }: DevelopmentOverviewPageProps) {
  const pillars = [
    {
      title: 'Hard Skills',
      subtitle: 'Technical & Engineering Depth',
      description:
        'Explore 10 core engineering courses with structured lessons, PDF guides, flashcards, quizzes, and applied exercises.',
      done: progress.completedSkillIds.filter((id) => id.startsWith('hs-')).length,
      total: HARD_SKILLS_CATALOG.length,
      unit: 'completed',
      view: 'hard-skills' as AppView,
      icon: Cpu,
    },
    {
      title: 'Soft Skills',
      subtitle: 'Communication & Collaboration',
      description:
        'Develop technical briefing clarity, workplace teamwork, critical thinking, adaptability, and defense readiness.',
      done: progress.completedSkillIds.filter((id) => id.startsWith('ss-')).length,
      total: SOFT_SKILLS_CATALOG.length,
      unit: 'completed',
      view: 'soft-skills' as AppView,
      icon: Users,
    },
    {
      title: 'Leadership',
      subtitle: 'Direction, Ethics & Influence',
      description:
        'Practice strategic decision framing, conflict resolution, ethical escalation, and stakeholder negotiation case studies.',
      done: progress.completedSkillIds.filter((id) => id.startsWith('ld-')).length,
      total: LEADERSHIP_CATALOG.length,
      unit: 'completed',
      view: 'leadership' as AppView,
      icon: Briefcase,
    },
    {
      title: 'Management',
      subtitle: 'Planning, RACI & Risk Control',
      description:
        'Master WBS project breakdowns, Agile sprints, RACI ownership, FMEA risk registers, and engineering budgets.',
      done: progress.completedSkillIds.filter((id) => id.startsWith('mg-')).length,
      total: MANAGEMENT_CATALOG.length,
      unit: 'completed',
      view: 'management' as AppView,
      icon: Kanban,
    },
    {
      title: 'Problem Solving Lab',
      subtitle: 'Challenges With Hints & Solutions',
      description:
        'Tackle technical, logical, team, leadership, and business cases using progressive hints and detailed solution breakdowns.',
      done: progress.completedChallengeIds.length,
      total: PROBLEM_SOLVING_CHALLENGES.length,
      unit: 'solved',
      view: 'problem-solving' as AppView,
      icon: FlaskConical,
    },
  ];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
          My Development
        </h1>
        <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
          Grow intentionally across technical, human, leadership, management, and problem-solving pillars—one module at a time.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {pillars.map((p) => {
          const Icon = p.icon;
          const pct = Math.round((p.done / Math.max(1, p.total)) * 100);
          return (
            <SpotlightSurface
              key={p.title}
              interactive
              className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] shadow-xs"
            >
              <div className="h-full flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="w-10 h-10 rounded-xl bg-[#E6F1FA] dark:bg-[#132538] text-[#367FB8] dark:text-[#5BA8E0] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
                      {p.done} / {p.total} {p.unit}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-[#71869A] dark:text-[#98B0C7] mt-4">
                    {p.subtitle}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#17324D] dark:text-white mt-0.5">
                    {p.title}
                  </h2>
                  <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] mt-2 leading-relaxed">
                    {p.description}
                  </p>
                  <div className="mt-4">
                    <AnimatedProgressBar percent={pct} className="h-1.5" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(p.view)}
                  className="group mt-5 inline-flex items-center justify-between px-4 py-2.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] hover:bg-[#367FB8] hover:text-white text-[#17324D] dark:text-white text-xs font-semibold transition-colors"
                >
                  <span>Open {p.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </SpotlightSurface>
          );
        })}
      </div>

      <SpotlightSurface className="p-5 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-[#367FB8] dark:text-[#5BA8E0]" />
            <div>
              <p className="text-xs font-bold text-[#17324D] dark:text-white">
                Looking for Academic Writing, Research or Career Tracks?
              </p>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                Pair your course progress with report/letter templates, research methodology, and global opportunities.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('writing-lab')}
              className="px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] hover:border-[#367FB8] text-xs font-semibold transition-colors"
            >
              Academic Writing
            </button>
            <button
              type="button"
              onClick={() => onNavigate('career-dev')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              Career Development
            </button>
          </div>
        </div>
      </SpotlightSurface>
    </div>
  );
}
