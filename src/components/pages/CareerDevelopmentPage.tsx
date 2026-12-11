import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckSquare,
  Compass,
  FileDown,
  FileText,
  Globe,
  HelpCircle,
  Kanban,
  Lock,
  Square,
} from 'lucide-react';
import {
  CAREER_APPLICATION_CHECKLIST,
  CAREER_COURSES_AND_ARTICLES,
  INTERVIEW_PREP_QA,
} from '../../data/learningContentData';
import { CAREER_PATHS } from '../../data/sampleData';
import { AppView, DevelopmentProgress } from '../../types/elevate';

interface CareerDevelopmentPageProps {
  progress?: DevelopmentProgress;
  onToggleStep?: (stepKey: string) => void;
  onNavigate: (view: AppView) => void;
}

const SKILL_ASSESSMENT_ITEMS = [
  { id: 'sys-design', name: 'Systems & Architecture Design', initial: 3 },
  {
    id: 'coding',
    name: 'Engineering Software / Simulation (Python, C++, MATLAB)',
    initial: 4,
  },
  { id: 'testing', name: 'Experimental Validation & Error Analysis', initial: 3 },
  {
    id: 'writing',
    name: 'Technical Documentation & IEEE/APA Writing',
    initial: 3,
  },
  {
    id: 'comms',
    name: 'Stakeholder Presentation & Interview Storytelling',
    initial: 2,
  },
];

export function CareerDevelopmentPage({
  progress,
  onToggleStep,
  onNavigate,
}: CareerDevelopmentPageProps) {
  const [tab, setTab] = useState<'resources' | 'paths' | 'interview' | 'checklist'>(
    'resources'
  );
  const [selectedPathId, setSelectedPathId] = useState(CAREER_PATHS[0].id);
  const [skillRatings, setSkillRatings] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    SKILL_ASSESSMENT_ITEMS.forEach((s) => {
      map[s.id] = s.initial;
    });
    return map;
  });
  const [localChecked, setLocalChecked] = useState<string[]>([]);

  const selectedPath = useMemo(
    () =>
      CAREER_PATHS.find((p) => p.id === selectedPathId) || CAREER_PATHS[0],
    [selectedPathId]
  );

  const priorityFocusSkills = useMemo(
    () =>
      SKILL_ASSESSMENT_ITEMS.filter((s) => (skillRatings[s.id] || 1) <= 3).map(
        (s) => s.name
      ),
    [skillRatings]
  );

  const isChecklistDone = (idx: number) => {
    const key = `career:chk-${idx}`;
    if (progress) {
      return progress.completedStepKeys.includes(key);
    }
    return localChecked.includes(key);
  };

  const toggleChecklist = (idx: number) => {
    const key = `career:chk-${idx}`;
    if (onToggleStep) {
      onToggleStep(key);
    } else {
      setLocalChecked((prev) =>
        prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
      );
    }
  };

  const checkedCount = CAREER_APPLICATION_CHECKLIST.filter((_, idx) =>
    isChecklistDone(idx)
  ).length;

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <Compass className="w-6 h-6 text-[#367FB8] dark:text-[#5BA8E0]" />
            Career Development
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Structured career courses, CV & LinkedIn guides, STAR interview prep, application checklists, and pathway benchmarks
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('opportunities')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650]"
          >
            <Globe className="w-3.5 h-3.5 text-[#367FB8]" />
            Global Opportunities
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tracker')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold"
          >
            <Kanban className="w-3.5 h-3.5" />
            Opportunity Tracker
          </button>
        </div>
      </div>

      {/* Resource Policy Note + Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs text-[#5E768D] dark:text-[#98B0C7]">
          <Lock className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
          <span>
            Resource-based guidance only — CVs & applications are never AI-generated
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl self-start">
          {[
            { id: 'resources', label: 'Courses & CV/LinkedIn' },
            { id: 'interview', label: 'Interview Prep' },
            {
              id: 'checklist',
              label: `Checklist (${checkedCount}/${CAREER_APPLICATION_CHECKLIST.length})`,
            },
            { id: 'paths', label: 'Paths & Self-Check' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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

      {/* Tab 1: Courses, Articles, CV & LinkedIn Guidance */}
      {tab === 'resources' && (
        <div className="grid md:grid-cols-2 gap-5">
          {CAREER_COURSES_AND_ARTICLES.map((item) => (
            <article
              key={item.id}
              className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold uppercase tracking-wider text-[#367FB8] dark:text-[#5BA8E0]">
                    {item.type}
                  </span>
                  <span className="text-[#71869A] dark:text-[#98B0C7]">
                    {item.durationOrFormat}
                  </span>
                </div>
                <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                  {item.title}
                </h2>
                <p className="text-xs text-[#5E768D] dark:text-[#98B0C7] leading-relaxed">
                  {item.summary}
                </p>
                <ul className="space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE] list-disc pl-4 leading-relaxed">
                  {item.takeaways.map((tk) => (
                    <li key={tk}>{tk}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-3 border-t border-[#D2E2EF] dark:border-[#26425E] flex flex-wrap items-center justify-between gap-2">
                {item.pdfUrl ? (
                  <a
                    href={item.pdfUrl}
                    download
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#17324D] dark:bg-[#285F91] text-white text-xs font-semibold hover:opacity-90"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    Download Guide (PDF)
                  </a>
                ) : (
                  <span className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
                    Built-in study module
                  </span>
                )}

                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      item.id === 'car-guide-cv'
                        ? 'writing-lab'
                        : item.id === 'car-guide-interview'
                        ? 'soft-skills'
                        : 'opportunities'
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:underline"
                >
                  {item.id === 'car-guide-cv'
                    ? 'Open CV Templates'
                    : item.id === 'car-guide-interview'
                    ? 'Practice Communication'
                    : 'Browse Opportunities'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Tab 2: Interview Preparation Resources */}
      {tab === 'interview' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E]">
            <h2 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
              Technical & STAR Behavioral Interview Question Bank
            </h2>
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
              Rehearse these core engineering interview questions out loud using concrete artifacts from your own projects.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {INTERVIEW_PREP_QA.map((q) => (
              <div
                key={q.id}
                className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#367FB8] dark:text-[#5BA8E0]">
                  {q.category}
                </span>
                <h3 className="text-sm font-bold text-[#17324D] dark:text-white leading-snug">
                  &ldquo;{q.question}&rdquo;
                </h3>
                <div className="p-3.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                  <span className="font-bold text-[#17324D] dark:text-white">
                    Recommended Structure:{' '}
                  </span>
                  {q.howToAnswer}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Application Readiness Checklist */}
      {tab === 'checklist' && (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                  Pre-Submission Application Checklist
                </h2>
                <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-0.5">
                  Verify every item before applying for internships, PFE placements, or exchanges
                </p>
              </div>
              <span className="text-xs font-mono tabular-nums font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                {checkedCount} / {CAREER_APPLICATION_CHECKLIST.length}
              </span>
            </div>

            <div className="space-y-2">
              {CAREER_APPLICATION_CHECKLIST.map((item, idx) => {
                const done = isChecklistDone(idx);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleChecklist(idx)}
                    className="w-full flex items-start gap-3 p-3 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-left text-xs hover:border-[#367FB8]"
                  >
                    {done ? (
                      <CheckSquare className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-[#71869A] shrink-0 mt-0.5" />
                    )}
                    <span
                      className={
                        done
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

          <div className="lg:col-span-4 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#367FB8]" />
              Quick Links
            </h3>
            <div className="space-y-2 text-xs">
              <button
                type="button"
                onClick={() => onNavigate('writing-lab')}
                className="w-full p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-left font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#367FB8]" />
                  CV & Cover Letter Templates
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="w-full p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-left font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <Briefcase className="w-3.5 h-3.5 text-[#367FB8]" />
                  Update Project Portfolio
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="w-full p-3 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-left font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-[#367FB8]" />
                  Browse Verified Sample Listings
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Career Paths & Skill Readiness Self-Check */}
      {tab === 'paths' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CAREER_PATHS.map((path) => {
              const active = path.id === selectedPath.id;
              return (
                <button
                  key={path.id}
                  type="button"
                  onClick={() => setSelectedPathId(path.id)}
                  className={`p-4 rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-[#F1F6FC] dark:bg-[#1E3650] border-[#367FB8] dark:border-[#5BA8E0]'
                      : 'bg-white dark:bg-[#172C42] border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8]/60'
                  }`}
                >
                  <p className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                    {path.horizon}
                  </p>
                  <p className="text-sm font-bold text-[#17324D] dark:text-white mt-1">
                    {path.title}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#17324D] dark:text-white">
                  {selectedPath.title}
                </h2>
                <p className="text-sm text-[#243B53] dark:text-[#CBDCEE] mt-1.5 leading-relaxed">
                  {selectedPath.description}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-[#17324D] dark:text-white mb-2">
                  Core Competencies Expected
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedPath.coreSkills.map((sk) => (
                    <span
                      key={sk}
                      className="px-2.5 py-1 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-xs font-medium text-[#243B53] dark:text-[#CBDCEE]"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#17324D] dark:text-white mb-2">
                  High-Signal Portfolio Projects to Build
                </p>
                <ul className="space-y-2 text-xs text-[#243B53] dark:text-[#CBDCEE] list-disc pl-4 leading-relaxed">
                  {selectedPath.recommendedProjects.map((proj) => (
                    <li key={proj}>{proj}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-6 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                  Technical Readiness Self-Check
                </h2>
                <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-0.5">
                  Rate your readiness from 1 (Foundational) to 5 (Production-Ready)
                </p>
              </div>

              <div className="space-y-4">
                {SKILL_ASSESSMENT_ITEMS.map((item) => {
                  const val = skillRatings[item.id] || 3;
                  return (
                    <div key={item.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#243B53] dark:text-[#CBDCEE]">
                          {item.name}
                        </span>
                        <span className="font-mono tabular-nums font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                          {val} / 5
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={val}
                        onChange={(e) =>
                          setSkillRatings((prev) => ({
                            ...prev,
                            [item.id]: Number(e.target.value),
                          }))
                        }
                        aria-label={item.name}
                        className="w-full accent-[#367FB8]"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                <p className="text-xs font-bold text-[#17324D] dark:text-white">
                  Priority Growth Areas
                </p>
                {priorityFocusSkills.length === 0 ? (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                    Strong baseline across all five engineering dimensions. Focus on public portfolio artifacts.
                  </p>
                ) : (
                  <ul className="mt-1.5 space-y-1 text-xs text-[#71869A] dark:text-[#98B0C7] list-disc pl-4">
                    {priorityFocusSkills.map((sk) => (
                      <li key={sk}>{sk}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
