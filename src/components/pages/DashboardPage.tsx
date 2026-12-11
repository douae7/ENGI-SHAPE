import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  Briefcase,
  Calendar,
  Clock,
  Compass,
  Cpu,
  FileText,
  FlaskConical,
  FolderKanban,
  Map,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { SAMPLE_OPPORTUNITIES } from '../../data/sampleData';
import {
  HARD_SKILLS_CATALOG,
  LEADERSHIP_CATALOG,
  MANAGEMENT_CATALOG,
  PROBLEM_SOLVING_CHALLENGES,
  ROADMAP_STAGES,
  SOFT_SKILLS_CATALOG,
} from '../../data/skillsData';
import {
  AcademicDocument,
  AppView,
  DevelopmentProgress,
  OpportunityApplication,
  ResearchProject,
  StudentProfile,
} from '../../types/elevate';
import {
  AnimatedCounter,
  AnimatedProgressBar,
  MOTION_EASE,
  SpotlightSurface,
} from '../ui/MotionPrimitives';

interface DashboardPageProps {
  profile: StudentProfile;
  progress: DevelopmentProgress;
  documents: AcademicDocument[];
  applications: OpportunityApplication[];
  savedOpportunityIds: string[];
  researchProject: ResearchProject;
  onNavigate: (view: AppView) => void;
}

interface RadarAxis {
  id: string;
  label: string;
  shortLabel: string;
  done: number;
  total: number;
  pct: number;
  view: AppView;
  actionLabel: string;
}

export function DashboardPage({
  profile,
  progress,
  documents,
  applications,
  savedOpportunityIds,
  researchProject,
  onNavigate,
}: DashboardPageProps) {
  const firstName = profile.fullName.split(' ')[0] || 'Engineer';

  const hardDone = progress.completedSkillIds.filter((id) =>
    HARD_SKILLS_CATALOG.some((s) => s.id === id)
  ).length;
  const softDone = progress.completedSkillIds.filter((id) =>
    SOFT_SKILLS_CATALOG.some((s) => s.id === id)
  ).length;
  const leadDone = progress.completedSkillIds.filter((id) =>
    LEADERSHIP_CATALOG.some((s) => s.id === id)
  ).length;
  const mgmtDone = progress.completedSkillIds.filter((id) =>
    MANAGEMENT_CATALOG.some((s) => s.id === id)
  ).length;

  const totalMilestones =
    HARD_SKILLS_CATALOG.length +
    SOFT_SKILLS_CATALOG.length +
    LEADERSHIP_CATALOG.length +
    MANAGEMENT_CATALOG.length +
    PROBLEM_SOLVING_CHALLENGES.length +
    ROADMAP_STAGES.length;

  const completedMilestones =
    hardDone +
    softDone +
    leadDone +
    mgmtDone +
    progress.completedChallengeIds.length +
    progress.completedRoadmapStages.length;

  const overallPct = Math.min(
    100,
    Math.round((completedMilestones / totalMilestones) * 100)
  );

  const axes: RadarAxis[] = useMemo(
    () => [
      {
        id: 'hard',
        label: 'Hard Skills',
        shortLabel: 'Hard',
        done: hardDone,
        total: HARD_SKILLS_CATALOG.length,
        pct: Math.round((hardDone / HARD_SKILLS_CATALOG.length) * 100),
        view: 'hard-skills',
        actionLabel: 'Open Hard Skills',
      },
      {
        id: 'soft',
        label: 'Soft Skills',
        shortLabel: 'Soft',
        done: softDone,
        total: SOFT_SKILLS_CATALOG.length,
        pct: Math.round((softDone / SOFT_SKILLS_CATALOG.length) * 100),
        view: 'soft-skills',
        actionLabel: 'Open Soft Skills',
      },
      {
        id: 'leadership',
        label: 'Leadership',
        shortLabel: 'Lead',
        done: leadDone,
        total: LEADERSHIP_CATALOG.length,
        pct: Math.round((leadDone / LEADERSHIP_CATALOG.length) * 100),
        view: 'leadership',
        actionLabel: 'Open Leadership',
      },
      {
        id: 'management',
        label: 'Management',
        shortLabel: 'Mgmt',
        done: mgmtDone,
        total: MANAGEMENT_CATALOG.length,
        pct: Math.round((mgmtDone / MANAGEMENT_CATALOG.length) * 100),
        view: 'management',
        actionLabel: 'Open Management',
      },
      {
        id: 'problem',
        label: 'Problem Solving',
        shortLabel: 'Lab',
        done: progress.completedChallengeIds.length,
        total: PROBLEM_SOLVING_CHALLENGES.length,
        pct: Math.round(
          (progress.completedChallengeIds.length /
            PROBLEM_SOLVING_CHALLENGES.length) *
            100
        ),
        view: 'problem-solving',
        actionLabel: 'Open Lab',
      },
    ],
    [
      hardDone,
      softDone,
      leadDone,
      mgmtDone,
      progress.completedChallengeIds.length,
    ]
  );

  const [focusedAxisId, setFocusedAxisId] = useState<string>('hard');
  const focusedAxis = axes.find((a) => a.id === focusedAxisId) || axes[0];

  // SVG Radar geometry
  const cx = 120;
  const cy = 112;
  const maxR = 74;

  const getVertex = (index: number, radiusRatio: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / axes.length;
    return {
      x: cx + Math.cos(angle) * maxR * radiusRatio,
      y: cy + Math.sin(angle) * maxR * radiusRatio,
    };
  };

  const dataPolygonPoints = axes
    .map((axis, idx) => {
      const ratio = Math.max(0.14, axis.pct / 100);
      const pt = getVertex(idx, ratio);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  // Rule-based profile-filtered study recommendations (Zero AI)
  const personalizedResources = useMemo(() => {
    const spec = (profile.specialization || '').toLowerCase();
    const interests = (profile.interests || []).join(' ').toLowerCase();
    const yr = (profile.academicYear || '').toLowerCase();
    const combined = `${spec} ${interests}`;

    const picks: {
      title: string;
      reason: string;
      view: AppView;
      badge: string;
    }[] = [];

    if (combined.includes('data') || combined.includes('ai') || combined.includes('machine')) {
      picks.push({
        title: 'Data Science & Applied AI Module',
        reason: `Matched to your specialization in ${profile.specialization || 'Data & AI'}`,
        view: 'hard-skills',
        badge: 'Hard Skills',
      });
    } else if (
      combined.includes('security') ||
      combined.includes('cloud') ||
      combined.includes('software')
    ) {
      picks.push({
        title: 'Cybersecurity, Cloud & Systems Architecture',
        reason: `Aligned with ${profile.specialization || 'Software / Security'}`,
        view: 'hard-skills',
        badge: 'Hard Skills',
      });
    } else {
      picks.push({
        title: 'Engineering Systems, Robotics & IoT Control',
        reason: `Aligned with ${profile.specialization || 'Engineering Systems'}`,
        view: 'hard-skills',
        badge: 'Hard Skills',
      });
    }

    if (
      yr.includes('final') ||
      yr.includes('pfe') ||
      yr.includes('master') ||
      combined.includes('research')
    ) {
      picks.push({
        title: 'Thesis Research Methodology & Report Templates',
        reason: `Recommended for ${profile.academicYear || 'Capstone / PFE'} preparation`,
        view: 'research',
        badge: 'Research Hub',
      });
    } else {
      picks.push({
        title: 'Academic Report Templates & Writing Checklists',
        reason: 'Build clear technical documentation habits early',
        view: 'writing-lab',
        badge: 'Writing Lab',
      });
    }

    if (combined.includes('entrepreneur') || combined.includes('product')) {
      picks.push({
        title: 'Business Model Canvas & Unit Economics Guide',
        reason: 'Filtered from your Entrepreneurship interest',
        view: 'entrepreneurship',
        badge: 'Entrepreneurship',
      });
    } else {
      picks.push({
        title: 'WBS, RACI & Engineering Risk Planning Guide',
        reason: 'Essential project execution toolkit for team capstones',
        view: 'management',
        badge: 'Management',
      });
    }

    return picks;
  }, [profile]);

  const savedOpportunitiesList = useMemo(
    () => SAMPLE_OPPORTUNITIES.filter((o) => savedOpportunityIds.includes(o.id)),
    [savedOpportunityIds]
  );

  const upcomingDeadlines = useMemo(() => {
    const items: {
      id: string;
      title: string;
      org: string;
      date: string;
      source: 'Tracked' | 'Saved Sample';
      view: AppView;
    }[] = [];

    applications.forEach((a) => {
      if (a.deadline) {
        items.push({
          id: `app-${a.id}`,
          title: a.position,
          org: a.company,
          date: a.deadline,
          source: 'Tracked',
          view: 'tracker',
        });
      }
    });

    savedOpportunitiesList.forEach((o) => {
      if (!applications.some((a) => a.opportunityId === o.id)) {
        items.push({
          id: `saved-${o.id}`,
          title: o.title,
          org: o.organization,
          date: o.deadline,
          source: 'Saved Sample',
          view: 'opportunities',
        });
      }
    });

    return items.sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  }, [applications, savedOpportunitiesList]);

  const recentActivity = useMemo(() => {
    const feed: {
      id: string;
      label: string;
      detail: string;
      timeLabel: string;
      view: AppView;
    }[] = [];

    documents.slice(0, 2).forEach((d) => {
      feed.push({
        id: `doc-${d.id}`,
        label: `Draft: ${d.title}`,
        detail: `${d.docType} · ${d.wordCount} words (${d.status})`,
        timeLabel: d.updatedAt.slice(0, 10),
        view: 'writing-lab',
      });
    });

    applications.slice(0, 2).forEach((a) => {
      feed.push({
        id: `app-act-${a.id}`,
        label: `${a.company} — ${a.position}`,
        detail: `Application status: ${a.status}`,
        timeLabel: a.updatedAt.slice(0, 10),
        view: 'tracker',
      });
    });

    if ((researchProject.completedLessons?.length || 0) > 0) {
      feed.push({
        id: 'res-act',
        label: `Research Hub: ${researchProject.title}`,
        detail: `${researchProject.completedLessons.length}/12 methodology lessons completed`,
        timeLabel: researchProject.updatedAt.slice(0, 10),
        view: 'research',
      });
    }

    return feed.slice(0, 4);
  }, [documents, applications, researchProject]);

  return (
    <div className="space-y-7 max-w-6xl">
      {/* Welcome Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D2E2EF] dark:border-[#26425E]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#17324D] dark:text-white">
            Welcome back, {firstName}
          </h1>
          <p className="text-sm text-[#71869A] dark:text-[#98B0C7] mt-1">
            {profile.specialization || 'Engineering Student'}
            {profile.academicYear ? ` · ${profile.academicYear}` : ''}
            {profile.university ? ` · ${profile.university}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('writing-lab')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-[#17324D] dark:text-white text-xs font-semibold hover:border-[#367FB8]"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#367FB8]" />
            Writing Lab
          </button>
          <motion.button
            type="button"
            onClick={() => onNavigate('ai-mentor')}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15, ease: MOTION_EASE }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 shadow-xs"
          >
            <ShieldCheck className="w-4 h-4" />
            Draft-Based AI Mentor
          </motion.button>
        </div>
      </section>

      {/* Current Objective + Readiness + Interactive Competency Radar */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 flex flex-col gap-5">
          <SpotlightSurface className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] flex-1 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                <Target className="w-4 h-4" />
                Current Development Objective
              </div>
              <p className="text-sm font-semibold text-[#17324D] dark:text-white mt-3 leading-relaxed">
                {profile.currentObjective ||
                  'Build strong engineering fundamentals through structured modules, quizzes, and draft revisions.'}
              </p>
            </div>
            <div className="mt-5 pt-3 border-t border-[#D2E2EF]/70 dark:border-[#26425E]">
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="group inline-flex items-center gap-1 text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
              >
                <span>Open Personal Roadmap</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>
            </div>
          </SpotlightSurface>

          <SpotlightSurface className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] shadow-xs">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#17324D] dark:text-white">
                  <Award className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
                  Course & Milestone Progress
                </div>
                <p className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
                  <AnimatedCounter value={overallPct} suffix="%" />
                </p>
                <p className="text-xs font-mono tabular-nums text-[#71869A] dark:text-[#98B0C7]">
                  {completedMilestones} / {totalMilestones} modules completed
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('achievements')}
                  className="pt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                >
                  View achievements
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    className="text-[#E6F1FA] dark:text-[#0D1B2A]"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="9"
                    strokeLinecap="round"
                    className="text-[#367FB8] dark:text-[#5BA8E0]"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: Math.max(0.03, overallPct / 100) }}
                    transition={{ duration: 0.75, ease: MOTION_EASE }}
                  />
                </svg>
                <span className="absolute font-mono text-xs font-bold tabular-nums text-[#17324D] dark:text-white">
                  {completedMilestones}
                </span>
              </div>
            </div>
          </SpotlightSurface>
        </div>

        {/* Interactive 5-Axis Growth Balance Radar */}
        <SpotlightSurface className="lg:col-span-7 p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] shadow-xs flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#D2E2EF]/70 dark:border-[#26425E]">
            <div>
              <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
                Competency Progress Across Pillars
              </h2>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                Hover or select an axis to open structured lessons, exercises, and quizzes
              </p>
            </div>
            <span className="font-mono text-xs tabular-nums font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
              {focusedAxis.label}: {focusedAxis.pct}%
            </span>
          </div>

          <div className="grid sm:grid-cols-12 gap-4 items-center py-3">
            <div className="sm:col-span-6 flex items-center justify-center">
              <svg viewBox="0 0 240 224" className="w-full max-w-[250px] overflow-visible">
                {[0.33, 0.66, 1].map((ring) => {
                  const pts = axes
                    .map((_, i) => {
                      const v = getVertex(i, ring);
                      return `${v.x.toFixed(1)},${v.y.toFixed(1)}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={ring}
                      points={pts}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      className="text-[#D2E2EF] dark:text-[#26425E]"
                    />
                  );
                })}

                {axes.map((axis, idx) => {
                  const outer = getVertex(idx, 1);
                  const labelPos = getVertex(idx, 1.24);
                  const isFocused = axis.id === focusedAxisId;
                  return (
                    <g key={axis.id}>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={outer.x}
                        y2={outer.y}
                        stroke="currentColor"
                        strokeWidth={isFocused ? '1.5' : '1'}
                        className={
                          isFocused
                            ? 'text-[#367FB8] dark:text-[#5BA8E0]'
                            : 'text-[#D2E2EF] dark:text-[#26425E]'
                        }
                      />
                      <text
                        x={labelPos.x}
                        y={labelPos.y}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        onClick={() => setFocusedAxisId(axis.id)}
                        className={`text-[10px] font-semibold cursor-pointer select-none transition-colors ${
                          isFocused
                            ? 'fill-[#367FB8] dark:fill-[#5BA8E0]'
                            : 'fill-[#71869A] dark:fill-[#98B0C7]'
                        }`}
                      >
                        {axis.shortLabel}
                      </text>
                    </g>
                  );
                })}

                <motion.polygon
                  points={dataPolygonPoints}
                  fill="rgba(54, 127, 184, 0.22)"
                  stroke="#367FB8"
                  strokeWidth="2"
                  strokeLinejoin="round"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: MOTION_EASE }}
                  style={{ transformOrigin: `${cx}px ${cy}px` }}
                />

                {axes.map((axis, idx) => {
                  const ratio = Math.max(0.14, axis.pct / 100);
                  const pt = getVertex(idx, ratio);
                  const isFocused = axis.id === focusedAxisId;
                  return (
                    <g
                      key={axis.id}
                      onMouseEnter={() => setFocusedAxisId(axis.id)}
                      onClick={() => setFocusedAxisId(axis.id)}
                      className="cursor-pointer"
                    >
                      <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                      <motion.circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isFocused ? 5 : 3.5}
                        fill={isFocused ? '#17324D' : '#367FB8'}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                        transition={{ duration: 0.15 }}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="sm:col-span-6 space-y-2">
              {axes.map((axis) => {
                const active = axis.id === focusedAxisId;
                return (
                  <button
                    key={axis.id}
                    type="button"
                    onMouseEnter={() => setFocusedAxisId(axis.id)}
                    onClick={() => onNavigate(axis.view)}
                    className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                      active
                        ? 'bg-[#E6F1FA]/80 dark:bg-[#132538] border-[#5BA8E0]/60'
                        : 'bg-[#F1F6FC]/50 dark:bg-[#132538]/40 border-transparent hover:border-[#D2E2EF] dark:hover:border-[#26425E]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#17324D] dark:text-white">
                        {axis.label}
                      </span>
                      <span className="font-mono tabular-nums text-[#367FB8] dark:text-[#5BA8E0] font-semibold">
                        {axis.done}/{axis.total}
                      </span>
                    </div>
                    <AnimatedProgressBar percent={axis.pct} className="h-1.5" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#D2E2EF]/70 dark:border-[#26425E] flex items-center justify-between gap-3 text-xs">
            <span className="text-[#71869A] dark:text-[#98B0C7] flex items-center gap-1.5">
              <Map className="w-3.5 h-3.5 text-[#367FB8]" />
              {focusedAxis.label}: {focusedAxis.done} of {focusedAxis.total} completed
            </span>
            <button
              type="button"
              onClick={() => onNavigate(focusedAxis.view)}
              className="font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1"
            >
              {focusedAxis.actionLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </SpotlightSurface>
      </section>

      {/* Personalized Rule-Based Courses & Resources */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#367FB8]" />
            Recommended Resources for Your Track
          </h2>
          <span className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
            Filtered by {profile.specialization || 'Engineering'} &amp; selected interests
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {personalizedResources.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => onNavigate(item.view)}
              className="text-left p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] transition-colors flex flex-col justify-between space-y-3"
            >
              <div>
                <p className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                  {item.badge}
                </p>
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white mt-1">
                  {item.title}
                </h3>
                <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1.5 leading-relaxed">
                  {item.reason}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
                Open Module <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Saved Resources, Upcoming Deadlines & Recent Activity */}
      <section className="grid lg:grid-cols-12 gap-5">
        {/* Saved Resources & Opportunities */}
        <div className="lg:col-span-4 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#367FB8]" />
              Saved Resources ({savedOpportunitiesList.length + documents.length})
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-[11px] font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
            >
              Browse
            </button>
          </div>

          <div className="space-y-2 text-xs">
            {savedOpportunitiesList.slice(0, 3).map((opp) => (
              <button
                key={opp.id}
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="w-full text-left p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8]"
              >
                <p className="font-semibold text-[#17324D] dark:text-white truncate">
                  {opp.title}
                </p>
                <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7] mt-0.5">
                  {opp.organization} · {opp.country}
                </p>
              </button>
            ))}

            {documents.slice(0, 2).map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => onNavigate('writing-lab')}
                className="w-full text-left p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] flex items-center gap-2.5"
              >
                <FileText className="w-4 h-4 text-[#367FB8] shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-[#17324D] dark:text-white truncate">
                    {doc.title}
                  </p>
                  <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
                    {doc.docType} · {doc.status}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="lg:col-span-4 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#367FB8]" />
              Upcoming Deadlines
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('tracker')}
              className="text-[11px] font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
            >
              Open Tracker
            </button>
          </div>

          {upcomingDeadlines.length === 0 ? (
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7] py-4">
              No tracked deadlines yet. Bookmark or track a program in Global Opportunities.
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {upcomingDeadlines.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  className="w-full text-left p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8]"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] mb-1">
                    <span className="font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                      {item.source}
                    </span>
                    <span className="font-mono tabular-nums text-[#17324D] dark:text-white font-semibold">
                      {item.date}
                    </span>
                  </div>
                  <p className="font-semibold text-[#17324D] dark:text-white truncate">
                    {item.title}
                  </p>
                  <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
                    {item.org}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-4 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#367FB8]" />
              Recent Activity
            </h2>
          </div>

          <div className="space-y-2 text-xs">
            {recentActivity.map((act) => (
              <button
                key={act.id}
                type="button"
                onClick={() => onNavigate(act.view)}
                className="w-full text-left p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-[#17324D] dark:text-white truncate">
                    {act.label}
                  </p>
                  <span className="text-[10px] font-mono tabular-nums text-[#71869A] shrink-0">
                    {act.timeLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7] mt-0.5 truncate">
                  {act.detail}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Dimension Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
            Core Learning Sections
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('development')}
            className="text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
          >
            Explore all pillars →
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              title: 'Hard Skills',
              done: hardDone,
              total: HARD_SKILLS_CATALOG.length,
              view: 'hard-skills' as AppView,
              icon: Cpu,
            },
            {
              title: 'Soft Skills',
              done: softDone,
              total: SOFT_SKILLS_CATALOG.length,
              view: 'soft-skills' as AppView,
              icon: Users,
            },
            {
              title: 'Leadership',
              done: leadDone,
              total: LEADERSHIP_CATALOG.length,
              view: 'leadership' as AppView,
              icon: Briefcase,
            },
            {
              title: 'Management',
              done: mgmtDone,
              total: MANAGEMENT_CATALOG.length,
              view: 'management' as AppView,
              icon: FolderKanban,
            },
          ].map((dim) => {
            const Icon = dim.icon;
            const pct = Math.round((dim.done / dim.total) * 100);
            return (
              <SpotlightSurface
                key={dim.title}
                asButton
                interactive
                onClick={() => onNavigate(dim.view)}
                className="group text-left p-4 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] dark:hover:border-[#5BA8E0] transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-[#E6F1FA] dark:bg-[#132538] text-[#367FB8] dark:text-[#5BA8E0] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#17324D] dark:text-white truncate group-hover:text-[#367FB8] dark:group-hover:text-[#5BA8E0]">
                        {dim.title}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-[#71869A] dark:text-[#98B0C7]">
                        {dim.done} / {dim.total} completed
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#71869A] group-hover:text-[#367FB8] transition-transform duration-150 group-hover:translate-x-0.5 shrink-0" />
                </div>
                <div className="mt-3">
                  <AnimatedProgressBar percent={pct} className="h-1.5" />
                </div>
              </SpotlightSurface>
            );
          })}
        </div>
      </section>
    </div>
  );
}
