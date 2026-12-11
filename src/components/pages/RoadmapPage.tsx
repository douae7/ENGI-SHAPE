import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Map,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { ROADMAP_STAGES } from '../../data/skillsData';
import {
  AppView,
  DevelopmentProgress,
  StudentProfile,
} from '../../types/elevate';

interface RoadmapPageProps {
  profile: StudentProfile;
  progress: DevelopmentProgress;
  onToggleStage: (stageId: string) => void;
  onAddObjective: (obj: string) => void;
  onRemoveObjective: (obj: string) => void;
  onUpdatePrimaryObjective: (obj: string) => Promise<void>;
  onNavigate: (view: AppView) => void;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

export function RoadmapPage({
  profile,
  progress,
  onToggleStage,
  onAddObjective,
  onRemoveObjective,
  onUpdatePrimaryObjective,
  onNavigate,
  onNotify,
}: RoadmapPageProps) {
  const [newObj, setNewObj] = useState('');
  const [primaryDraft, setPrimaryDraft] = useState(
    profile.currentObjective || ''
  );

  const completedCount = progress.completedRoadmapStages.length;
  const pct = Math.round((completedCount / ROADMAP_STAGES.length) * 100);

  // Rule-based personalized milestone suggestions derived purely from student profile
  const tailoredMilestones = useMemo(() => {
    const items: string[] = [];
    const spec = profile.specialization || 'Engineering';
    const yr = profile.academicYear || '';
    const goals = profile.careerGoals || [];
    const interests = profile.interests || [];

    if (
      yr.toLowerCase().includes('final') ||
      yr.toLowerCase().includes('pfe') ||
      yr.toLowerCase().includes('master') ||
      goals.some((g) => g.toLowerCase().includes('thesis'))
    ) {
      items.push(
        `Complete Research Methodology planning template for your ${spec} thesis topic`
      );
      items.push(
        `Draft and review your PFE / Technical Report outline in Academic Writing Lab`
      );
    } else {
      items.push(
        `Complete 2 core ${spec}-aligned modules & quizzes in Hard Skills`
      );
      items.push(
        `Solve 2 structured cases in the Problem Solving Lab using progressive hints`
      );
    }

    if (
      goals.some(
        (g) =>
          g.toLowerCase().includes('internship') ||
          g.toLowerCase().includes('scholarship') ||
          g.toLowerCase().includes('erasmus')
      )
    ) {
      items.push(
        `Shortlist 3 target internships or exchange tracks in Global Opportunities and verify official deadlines`
      );
      items.push(
        `Audit your 1-page CV against the Area A Engineering CV Checklist & draft a tailored Motivation Letter`
      );
    }

    if (
      interests.some(
        (i) =>
          i.toLowerCase().includes('entrepreneurship') ||
          goals.some((g) => g.toLowerCase().includes('startup'))
      )
    ) {
      items.push(
        `Complete the Entrepreneurship Business Model Canvas & break-even unit economics check`
      );
    }

    items.push(
      `Complete 1 Leadership decision case & 1 Management RACI / Risk exercise`
    );
    return items.slice(0, 4);
  }, [profile]);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <Map className="w-6 h-6 text-[#367FB8] dark:text-[#5BA8E0]" />
            Personal Roadmap
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Track milestones, manage your own study checklists, and personalize goals for {profile.specialization || 'your engineering track'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('achievements')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] self-start sm:self-auto"
        >
          View Achievements
          <ArrowRight className="w-3.5 h-3.5 text-[#367FB8]" />
        </button>
      </div>

      {/* Overall Stage Progress */}
      <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E]">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-bold text-[#17324D] dark:text-white">
            6-Stage Engineering Progression
          </span>
          <span className="font-mono tabular-nums font-bold text-[#367FB8] dark:text-[#5BA8E0]">
            {completedCount} / {ROADMAP_STAGES.length} stages ({pct}%)
          </span>
        </div>
        <div className="h-2.5 rounded-full bg-[#E6F1FA] dark:bg-[#0D1B2A] overflow-hidden">
          <div
            className="h-full bg-[#367FB8] dark:bg-[#5BA8E0] rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Rule-Based Tailored Milestone Suggestions (Zero AI) */}
      <div className="p-6 rounded-2xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] flex items-center gap-1.5">
            <Compass className="w-4 h-4" />
            Suggested Milestones for {profile.academicYear || 'Your Year'} ·{' '}
            {profile.specialization || 'Engineering'}
          </p>
          <span className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
            Filtered by your university track & goals
          </span>
        </div>

        <div className="space-y-2">
          {tailoredMilestones.map((m) => {
            const alreadyAdded = progress.customObjectives.includes(m);
            return (
              <div
                key={m}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] text-xs"
              >
                <span className="text-[#243B53] dark:text-[#CBDCEE]">{m}</span>
                <button
                  type="button"
                  disabled={alreadyAdded}
                  onClick={() => {
                    onAddObjective(m);
                    onNotify('Added to your goals', m, 'success');
                  }}
                  className="text-[11px] font-semibold text-[#367FB8] dark:text-[#5BA8E0] disabled:text-[#71869A] hover:underline whitespace-nowrap shrink-0"
                >
                  {alreadyAdded ? 'Added' : '+ Add to Goals'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6 Stages Timeline */}
      <div className="space-y-3">
        {ROADMAP_STAGES.map((stage) => {
          const done = progress.completedRoadmapStages.includes(stage.id);
          return (
            <div
              key={stage.id}
              className={`p-5 rounded-xl border transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                done
                  ? 'bg-[#F1F6FC] dark:bg-[#132538] border-[#5BA8E0]/50'
                  : 'bg-white dark:bg-[#172C42] border-[#D2E2EF] dark:border-[#26425E]'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <button
                  type="button"
                  onClick={() => onToggleStage(stage.id)}
                  aria-label={`Toggle stage ${stage.stageNumber}`}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 transition-colors ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#E6F1FA] dark:bg-[#132538] text-[#17324D] dark:text-white border border-[#D2E2EF] dark:border-[#26425E]'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    stage.stageNumber
                  )}
                </button>
                <div>
                  <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                    {stage.stageNumber}. {stage.title}
                  </h3>
                  <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1 leading-relaxed">
                    {stage.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => onToggleStage(stage.id)}
                  className="px-3 py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#E6F1FA] dark:hover:bg-[#1E3650]"
                >
                  {done ? 'Completed' : 'Mark Done'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(stage.suggestedView as AppView)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold"
                >
                  {stage.suggestedActionLabel}
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Personal Learning Objectives & Checklist */}
      <div className="p-6 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-4">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
          <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
            Student-Selected Focus & Milestone Checklist
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={primaryDraft}
            onChange={(e) => setPrimaryDraft(e.target.value)}
            placeholder="Your primary objective shown on the Dashboard..."
            className="flex-1 px-3.5 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538] text-[#17324D] dark:text-white"
          />
          <button
            type="button"
            onClick={async () => {
              await onUpdatePrimaryObjective(primaryDraft.trim());
              onNotify(
                'Primary objective updated',
                'Synced with your Dashboard.',
                'success'
              );
            }}
            className="px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Save Main Focus
          </button>
        </div>

        <div className="pt-2 border-t border-[#D2E2EF]/70 dark:border-[#26425E] space-y-2.5">
          <div className="flex gap-2">
            <input
              type="text"
              value={newObj}
              onChange={(e) => setNewObj(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newObj.trim()) {
                  e.preventDefault();
                  onAddObjective(newObj.trim());
                  setNewObj('');
                }
              }}
              placeholder="Add your own 2-week milestone (e.g., Complete SQL Indexing quiz)..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538] text-[#17324D] dark:text-white"
            />
            <button
              type="button"
              onClick={() => {
                if (!newObj.trim()) return;
                onAddObjective(newObj.trim());
                setNewObj('');
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#17324D] dark:bg-[#285F91] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Milestone
            </button>
          </div>

          {progress.customObjectives.length > 0 && (
            <div className="space-y-1.5">
              {progress.customObjectives.map((obj) => (
                <div
                  key={obj}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] text-xs text-[#243B53] dark:text-[#CBDCEE]"
                >
                  <span>{obj}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveObjective(obj)}
                    aria-label={`Remove ${obj}`}
                    className="text-[#71869A] hover:text-rose-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
