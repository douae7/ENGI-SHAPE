import React, { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckSquare,
  Compass,
  Cpu,
  GraduationCap,
  Moon,
  Sparkles,
  Square,
  Sun,
  Users,
} from 'lucide-react';
import { ThemeMode } from '../../types/elevate';
import {
  HARD_SKILLS_CATALOG,
  LEADERSHIP_CATALOG,
  MANAGEMENT_CATALOG,
  SOFT_SKILLS_CATALOG,
} from '../../data/skillsData';
import { MOROCCAN_SCHOOLS_CATALOG } from '../../data/moroccanSchools';
import { Avatar3DShowcase } from '../ui/Avatar3DShowcase';
import {
  MOTION_EASE,
  ScrollReveal,
  SpotlightSurface,
} from '../ui/MotionPrimitives';

interface SchoolPresetPayload {
  university: string;
  engineeringSchool: string;
  specialization: string;
}

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onStartJourney: (preset?: SchoolPresetPayload) => void;
  onSignIn: () => void;
  onExplorePreview: (preset?: SchoolPresetPayload) => void;
}

const THREE_DIMENSIONS = [
  {
    id: 'hard' as const,
    num: '01',
    title: 'Hard Skills',
    subtitle: 'Technical Courses, Quizzes & Practical Exercises',
    description:
      'Build depth across programming, algorithms, databases, applied AI, data science, cybersecurity, cloud infrastructure, and engineering systems using structured courses, flashcards, and downloadable PDF guides.',
    highlights: '10 technical domains · Courses, flashcards & quizzes · PDF guides',
    icon: Cpu,
    catalog: HARD_SKILLS_CATALOG,
  },
  {
    id: 'soft' as const,
    num: '02',
    title: 'Soft Skills',
    subtitle: 'Communication & Workplace Scenarios',
    description:
      'Develop technical communication, team collaboration, public defense, adaptability, time management, and critical thinking grounded in realistic engineering scenarios.',
    highlights: '11 interpersonal modules · Flashcards · Workplace case studies',
    icon: Users,
    catalog: SOFT_SKILLS_CATALOG,
  },
  {
    id: 'leadership' as const,
    num: '03',
    title: 'Leadership & Management',
    subtitle: 'Decision Cases, WBS, RACI & Project Execution',
    description:
      'Master technical leadership and engineering project management separately—practicing decision-making case studies, WBS planning, RACI accountability, and risk mitigation.',
    highlights: '12 dedicated modules (6 Leadership + 6 Management) · Field guides',
    icon: Briefcase,
    catalog: [...LEADERSHIP_CATALOG, ...MANAGEMENT_CATALOG],
  },
];

const MENTOR_SCENARIOS = [
  {
    id: 'report',
    label: 'Report Draft',
    context: 'Academic Writing Lab · PFE / Internship Report Section',
    question:
      'Submitted Draft Excerpt: "We built a Random Forest model and it got good accuracy and helped the company save money."',
    reply:
      'Priority Feedback: Quantify your exact holdout dataset, evaluation metric (e.g., F1-score / RMSE), and inference latency rather than saying "good accuracy". Replace passive generalizations with measured baseline comparisons.',
    nextStep: 'Open AI Mentor -> Review a Report (requires >= 15 words)',
  },
  {
    id: 'letter',
    label: 'Motivation Letter',
    context: 'Academic Writing Lab · Scholarship / Master Application',
    question:
      'Submitted Draft Excerpt: "Your university is famous and I have always dreamed of studying AI with your professors."',
    reply:
      'Priority Feedback: Replace generic praise with concrete engineering fit. Anchor paragraph 2 in one specific lab project outcome you built and connect it to the host program track.',
    nextStep: 'Open AI Mentor -> Review a Letter (student-written draft required)',
  },
  {
    id: 'research',
    label: 'Research Draft',
    context: 'Research Hub · Methodology & Evidence Check',
    question:
      'Submitted Draft Excerpt: "Our UWB-LiDAR sensor fusion proves indoor navigation is completely solved compared to prior methods."',
    reply:
      'Methodological Feedback: Avoid overclaiming ("completely solved"). Explicitly state dynamic lighting/smoke conditions tested, cite baseline drift metrics, and specify failure boundaries.',
    nextStep: 'Open Research Hub -> AI Methodology Mentor',
  },
];

export function LandingPage({
  theme,
  onToggleTheme,
  onStartJourney,
  onSignIn,
  onExplorePreview,
}: LandingPageProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  const [activeDimId, setActiveDimId] = useState<'hard' | 'soft' | 'leadership'>('hard');
  const [checkedPreviewSteps, setCheckedPreviewSteps] = useState<Record<string, boolean>>({
    'hard-0': true,
    'soft-0': true,
    'leadership-0': true,
  });

  const [selectedSchoolId, setSelectedSchoolId] = useState<string>('ensiasd');
  const [selectedFiliere, setSelectedFiliere] = useState<string>(
    MOROCCAN_SCHOOLS_CATALOG[0].filieres[0]
  );

  const [activeScenarioId, setActiveScenarioId] = useState<string>('report');

  const activeDim = THREE_DIMENSIONS.find((d) => d.id === activeDimId) || THREE_DIMENSIONS[0];
  const featuredSkill = activeDim.catalog[0];

  const activeSchool =
    MOROCCAN_SCHOOLS_CATALOG.find((s) => s.id === selectedSchoolId) ||
    MOROCCAN_SCHOOLS_CATALOG[0];

  const activeScenario =
    MENTOR_SCENARIOS.find((s) => s.id === activeScenarioId) || MENTOR_SCENARIOS[0];

  const handleSelectSchool = (schoolId: string) => {
    const found = MOROCCAN_SCHOOLS_CATALOG.find((s) => s.id === schoolId);
    if (!found) return;
    setSelectedSchoolId(found.id);
    setSelectedFiliere(found.filieres[0] || '');
  };

  const buildPreset = (): SchoolPresetPayload => ({
    university: activeSchool.university,
    engineeringSchool: activeSchool.fullName,
    specialization: selectedFiliere || activeSchool.filieres[0] || '',
  });

  const togglePreviewStep = (key: string) => {
    setCheckedPreviewSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-[#E6F1FA] dark:bg-[#0D1B2A] text-[#243B53] dark:text-[#EAF2FA]">
      {/* Clean Public Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/92 dark:bg-[#172C42]/92 backdrop-blur-md border-b border-[#D2E2EF] dark:border-[#26425E]">
        <div className="max-w-[1220px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-[#17324D] dark:text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#17324D] via-[#285F91] to-[#367FB8] text-white text-[11px] font-extrabold flex items-center justify-center shadow-xs">
              ES
            </span>
            <span>EngiShape</span>
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#243B53] dark:text-[#CBDCEE]"
          >
            <a
              href="#top"
              className="nex-nav-link hover:text-[#367FB8] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </a>
            <a
              href="#platform"
              className="nex-nav-link hover:text-[#367FB8] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Platform
            </a>
            <a
              href="#schools"
              className="nex-nav-link hover:text-[#367FB8] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              About
            </a>
            <a
              href="#ai-mentor"
              className="nex-nav-link hover:text-[#367FB8] dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              AI Mentor
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-[#EAF2FA] hover:border-[#367FB8] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onSignIn}
              className="px-3 py-2 text-xs font-semibold text-[#17324D] dark:text-[#EAF2FA] hover:text-[#367FB8] dark:hover:text-[#5BA8E0] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <motion.button
              type="button"
              onClick={() => onStartJourney()}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: MOTION_EASE }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              Start Your Journey
            </motion.button>
          </div>
        </div>
        <motion.div
          aria-hidden="true"
          className="h-[2px] w-full bg-[#367FB8] dark:bg-[#5BA8E0] origin-left"
          style={{ scaleX }}
        />
      </header>

      {/* Hero Section */}
      <section id="top" className="relative pt-14 pb-20 px-6 nex-hero-atmosphere overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 nex-blueprint-grid opacity-75 [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
        />

        <div className="relative max-w-[1220px] mx-auto grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Column */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: MOTION_EASE }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="text-xs font-bold tracking-wide text-[#285F91] dark:text-[#5BA8E0]">
              Engineering Student Growth Platform · Morocco &amp; Global Tracks
            </p>

            <h1 className="font-display text-[clamp(2.35rem,4.3vw,3.65rem)] font-bold tracking-tight leading-[1.08] text-[#17324D] dark:text-white text-balance">
              Become More Than an Engineer.
            </h1>

            <p className="text-base sm:text-lg text-[#243B53] dark:text-[#CBDCEE] leading-relaxed max-w-xl">
              EngiShape guides engineering students across technical skills, soft skills, leadership, and Moroccan engineering pathways—including ENSIASD Taroudannt, ENSIAS, ENSA, ENSAM, ENIAD, CPGE, EST, FST, ENCG, and INSEA.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <motion.a
                href="#schools"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: MOTION_EASE }}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] text-[#17324D] dark:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Explore the Platform
              </motion.a>
              <motion.button
                type="button"
                onClick={() => onStartJourney()}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.15, ease: MOTION_EASE }}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </motion.button>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={() => onExplorePreview()}
                className="text-xs font-semibold text-[#285F91] dark:text-[#5BA8E0] hover:underline whitespace-nowrap"
              >
                Or open an interactive preview workspace →
              </button>
              <span aria-hidden="true" className="text-[#71869A] hidden sm:inline">
                ·
              </span>
              <span className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                33 structured skill modules · 10 Moroccan schools &amp; academic tracks
              </span>
            </div>
          </motion.div>

          {/* Right Column: Interactive Three.js 3D Mentor Avatar */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.08, ease: MOTION_EASE }}
            className="lg:col-span-6"
          >
            <Avatar3DShowcase
              theme={theme}
              activeSchoolLabel={activeSchool.shortName}
              activeFiliereLabel={selectedFiliere}
            />
          </motion.div>
        </div>
      </section>

      {/* Interactive Moroccan Schools & Academic Tracks Directory */}
      <section
        id="schools"
        className="py-20 px-6 bg-white dark:bg-[#172C42] border-t border-[#D2E2EF] dark:border-[#26425E]"
      >
        <div className="max-w-[1220px] mx-auto space-y-8">
          <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] mb-2">
                Moroccan Engineering &amp; Higher Education Pathways
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#17324D] dark:text-white text-balance">
                Tailored to ENSIASD Taroudannt &amp; Moroccan Higher Education
              </h2>
              <p className="mt-2.5 text-sm text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                Select your school and academic track below to explore tailored pathway guidance and pre-configure your EngiShape student profile.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-[#71869A] dark:text-[#98B0C7] whitespace-nowrap shrink-0">
              {MOROCCAN_SCHOOLS_CATALOG.length} institutions ·{' '}
              {MOROCCAN_SCHOOLS_CATALOG.reduce((acc, s) => acc + s.filieres.length, 0)} tracks
            </span>
          </ScrollReveal>

          {/* School Selector Strip */}
          <div className="flex flex-wrap gap-2">
            {MOROCCAN_SCHOOLS_CATALOG.map((school) => {
              const active = school.id === activeSchool.id;
              return (
                <button
                  key={school.id}
                  type="button"
                  onClick={() => handleSelectSchool(school.id)}
                  className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-white'
                      : 'bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-[#17324D] dark:text-[#EAF2FA] hover:border-[#367FB8]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="landing-school-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-[#367FB8]"
                    />
                  )}
                  <span className="relative z-10">{school.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Active School Filières + Pathway Focus Panel */}
          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-8 p-6 sm:p-7 rounded-2xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] flex flex-col justify-between space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSchool.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: MOTION_EASE }}
                  className="space-y-5"
                >
                  <div>
                    <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                      {activeSchool.university} · {activeSchool.cities}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#17324D] dark:text-white mt-1">
                      {activeSchool.fullName}
                    </h3>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-[#17324D] dark:text-white mb-2.5 flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4 text-[#367FB8]" />
                      Select an Academic Track / Specialization ({activeSchool.filieres.length})
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      {activeSchool.filieres.map((filiere) => {
                        const chosen = selectedFiliere === filiere;
                        return (
                          <button
                            key={filiere}
                            type="button"
                            onClick={() => setSelectedFiliere(filiere)}
                            className={`text-left p-3.5 rounded-xl border text-xs font-semibold transition-all ${
                              chosen
                                ? 'bg-white dark:bg-[#172C42] border-[#367FB8] dark:border-[#5BA8E0] text-[#17324D] dark:text-white shadow-xs'
                                : 'bg-white/75 dark:bg-[#172C42]/70 border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]'
                            }`}
                          >
                            <span className="block leading-snug">{filiere}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="pt-4 border-t border-[#D2E2EF] dark:border-[#26425E] flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                  Selected:{' '}
                  <strong className="text-[#17324D] dark:text-white">
                    {activeSchool.shortName} · {selectedFiliere}
                  </strong>
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onExplorePreview(buildPreset())}
                    className="px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] hover:border-[#367FB8] text-xs font-semibold text-[#17324D] dark:text-white transition-colors whitespace-nowrap"
                  >
                    Preview as {activeSchool.shortName}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartJourney(buildPreset())}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Start with this Track
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#17324D] via-[#21486F] to-[#285F91] text-white flex flex-col justify-between space-y-6 shadow-xs">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#9ACDF2]">
                    {activeSchool.category}
                  </span>
                  <span className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#9ACDF2]">
                    <Compass className="w-4 h-4" />
                  </span>
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#CBDCEE]">Active Pathway Focus</p>
                  <h4 className="font-display text-lg font-bold text-white mt-1 leading-snug">
                    {selectedFiliere}
                  </h4>
                  <p className="text-xs text-[#CBDCEE]/90 mt-1">{activeSchool.shortName}</p>
                </div>

                <div className="p-4 rounded-xl bg-white/10 border border-white/15">
                  <p className="text-xs leading-relaxed text-[#EAF2FA]">
                    {activeSchool.professorTip}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/15 space-y-2 text-xs text-[#CBDCEE]">
                <p className="font-semibold text-white">Included in this track:</p>
                <p>Structured courses, PDF guides, flashcards, self-graded quizzes, problem-solving hints, and draft-based writing feedback.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Three Development Dimensions Explorer */}
      <section
        id="platform"
        className="py-20 px-6 bg-[#F1F6FC] dark:bg-[#132538] border-y border-[#D2E2EF] dark:border-[#26425E]"
      >
        <div className="max-w-[1220px] mx-auto space-y-10">
          <ScrollReveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] mb-2">
                Three Development Dimensions
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#17324D] dark:text-white text-balance">
                Balanced Growth Across Engineering, People, and Leadership
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                Select any pillar below to inspect a real pathway inside the platform—inside your workspace, each dimension opens on its own dedicated page.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onExplorePreview()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] text-xs font-semibold text-[#17324D] dark:text-white transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              Try full workspace
              <ArrowRight className="w-3.5 h-3.5 text-[#367FB8]" />
            </button>
          </ScrollReveal>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            {/* Interactive Pillar Selector Column */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              {THREE_DIMENSIONS.map((dim) => {
                const Icon = dim.icon;
                const active = dim.id === activeDimId;
                return (
                  <SpotlightSurface
                    key={dim.id}
                    asButton
                    interactive
                    onClick={() => setActiveDimId(dim.id)}
                    className={`w-full text-left p-5 rounded-2xl border transition-colors ${
                      active
                        ? 'bg-white dark:bg-[#172C42] border-[#367FB8] dark:border-[#5BA8E0] shadow-xs'
                        : 'bg-white/65 dark:bg-[#172C42]/65 border-[#D2E2EF] dark:border-[#26425E] hover:bg-white dark:hover:bg-[#172C42]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            active
                              ? 'bg-[#367FB8] text-white'
                              : 'bg-[#E6F1FA] dark:bg-[#132538] text-[#367FB8] dark:text-[#5BA8E0]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] tabular-nums">
                              {dim.num}.
                            </span>
                            <h3 className="font-display text-base font-bold text-[#17324D] dark:text-white">
                              {dim.title}
                            </h3>
                          </div>
                          <p className="text-xs font-semibold text-[#285F91] dark:text-[#5BA8E0] mt-0.5">
                            {dim.subtitle}
                          </p>
                          <p className="mt-2 text-xs text-[#71869A] dark:text-[#98B0C7] leading-relaxed">
                            {dim.highlights}
                          </p>
                        </div>
                      </div>
                      <ArrowRight
                        className={`w-4 h-4 shrink-0 mt-1 transition-transform duration-150 ${
                          active
                            ? 'text-[#367FB8] dark:text-[#5BA8E0] translate-x-0.5'
                            : 'text-[#71869A]/60'
                        }`}
                      />
                    </div>
                  </SpotlightSurface>
                );
              })}
            </div>

            {/* Live Interactive Dimension Preview Panel */}
            <div className="lg:col-span-7 flex">
              <div className="w-full p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] shadow-xs flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeDim.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: MOTION_EASE }}
                    className="space-y-6"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#D2E2EF]/80 dark:border-[#26425E]">
                      <div>
                        <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                          {activeDim.num}. Interactive Pathway Preview · {activeDim.title}
                        </p>
                        <h3 className="font-display text-xl font-bold text-[#17324D] dark:text-white mt-1">
                          {featuredSkill.name}
                        </h3>
                        <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] mt-1.5 leading-relaxed max-w-xl">
                          {activeDim.description}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums font-semibold text-[#71869A] dark:text-[#98B0C7]">
                        {activeDim.catalog.length} modules
                      </span>
                    </div>

                    {/* Interactive try-it-now learning step preview */}
                    <div className="space-y-2.5">
                      <p className="text-xs font-bold text-[#17324D] dark:text-white">
                        Sample Learning Steps (click to test progress tracking)
                      </p>
                      {featuredSkill.learningPath.slice(0, 3).map((stepText, idx) => {
                        const key = `${activeDim.id}-${idx}`;
                        const checked = Boolean(checkedPreviewSteps[key]);
                        return (
                          <motion.button
                            key={key}
                            type="button"
                            onClick={() => togglePreviewStep(key)}
                            whileTap={{ scale: 0.995 }}
                            className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left text-xs transition-colors ${
                              checked
                                ? 'bg-[#E6F1FA]/80 dark:bg-[#132538] border-[#5BA8E0]/50'
                                : 'bg-[#F1F6FC]/70 dark:bg-[#132538]/50 border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8]'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0] shrink-0 mt-0.5" />
                            ) : (
                              <Square className="w-4 h-4 text-[#71869A] shrink-0 mt-0.5" />
                            )}
                            <span
                              className={
                                checked
                                  ? 'text-[#17324D] dark:text-white font-medium'
                                  : 'text-[#243B53] dark:text-[#CBDCEE]'
                              }
                            >
                              {stepText}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    {/* Sample catalog topics */}
                    <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#D2E2EF]/70 dark:border-[#26425E]">
                      <div className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                        Also included:{' '}
                        <span className="font-medium text-[#17324D] dark:text-[#EAF2FA]">
                          {activeDim.catalog
                            .slice(1, 4)
                            .map((s) => s.name)
                            .join(' · ')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onExplorePreview()}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] hover:underline whitespace-nowrap shrink-0"
                      >
                        Open {activeDim.title}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive About & AI Mentor Presentation */}
      <section id="about" className="py-20 px-6">
        <div id="ai-mentor" className="max-w-[1220px] mx-auto grid lg:grid-cols-12 gap-10 items-center">
          <ScrollReveal className="lg:col-span-6 space-y-5">
            <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
              Draft-Based AI Mentor &amp; Educational Resources
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#17324D] dark:text-white text-balance">
              Start With Your Own Draft. Learn Through Revision.
            </h2>
            <p className="text-sm sm:text-base text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
              Courses, flashcards, quizzes, CV templates, and career directories work cleanly without AI. Focused AI mentoring activates only after you paste or upload your own Report, Letter, Email, or Research draft—explaining priorities so you revise the work yourself.
            </p>
            <div className="space-y-3 text-sm text-[#17324D] dark:text-[#EAF2FA]">
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] flex items-center justify-center shrink-0 text-[#367FB8] dark:text-[#5BA8E0]">
                  <Sparkles className="w-4 h-4" />
                </span>
                <span className="pt-1">
                  Supports Reports, Letters, Emails, and Research sections—never auto-writing CVs or whole papers from scratch
                </span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-lg bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] flex items-center justify-center shrink-0 text-[#367FB8] dark:text-[#5BA8E0]">
                  <Compass className="w-4 h-4" />
                </span>
                <span className="pt-1">
                  Downloadable PDF guides, progressive problem-solving hints, and self-verified engineering checklists
                </span>
              </div>
            </div>
          </ScrollReveal>

          {/* Interactive Scenario Switcher Preview */}
          <ScrollReveal delay={0.08} className="lg:col-span-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#D2E2EF] dark:border-[#26425E]">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#E6F1FA] dark:bg-[#132538] text-[#367FB8] dark:text-[#5BA8E0] flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#17324D] dark:text-white">Draft-Based AI Mentor</p>
                    <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7]">
                      Example draft-review feedback flow
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                  {MENTOR_SCENARIOS.map((sc) => {
                    const active = sc.id === activeScenarioId;
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        onClick={() => setActiveScenarioId(sc.id)}
                        className={`relative px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'text-white'
                            : 'text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="landing-mentor-pill"
                            transition={{ duration: 0.2, ease: MOTION_EASE }}
                            className="absolute inset-0 rounded-md bg-[#367FB8]"
                          />
                        )}
                        <span className="relative z-10">{sc.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScenario.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: MOTION_EASE }}
                  className="space-y-3"
                >
                  <p className="text-[11px] font-medium text-[#71869A] dark:text-[#98B0C7]">
                    {activeScenario.context}
                  </p>

                  <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                    &ldquo;{activeScenario.question}&rdquo;
                  </div>

                  <div className="p-4 rounded-xl bg-[#E6F1FA]/85 dark:bg-[#1E3650] border border-[#5BA8E0]/45 text-xs text-[#17324D] dark:text-[#EAF2FA] leading-relaxed space-y-2.5">
                    <p>{activeScenario.reply}</p>
                    <p className="text-[11px] font-semibold text-[#285F91] dark:text-[#5BA8E0]">
                      Recommended Next Step: {activeScenario.nextStep}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Final Call-to-Action */}
      <section className="py-16 px-6">
        <ScrollReveal>
          <div className="relative max-w-[1220px] mx-auto rounded-2xl overflow-hidden bg-gradient-to-br from-[#17324D] via-[#285F91] to-[#367FB8] px-6 py-12 sm:px-12 text-center text-white shadow-md">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(to_right,rgba(255,255,255,0.22)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.22)_1px,transparent_1px)] [background-size:32px_32px]"
            />
            <div className="relative z-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-balance">
                Start building your complete engineering profile today.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#E6F1FA] max-w-xl mx-auto">
                Create your free student account in minutes and unlock your personalized workspace, AI mentor, and development roadmap.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <motion.button
                  type="button"
                  onClick={() => onStartJourney()}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: MOTION_EASE }}
                  className="px-6 py-3 rounded-lg bg-white text-[#17324D] hover:bg-[#F1F6FC] text-sm font-bold transition-colors whitespace-nowrap shrink-0"
                >
                  Start Your Journey
                </motion.button>
                <motion.button
                  type="button"
                  onClick={onSignIn}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.15, ease: MOTION_EASE }}
                  className="px-6 py-3 rounded-lg border border-white/40 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  Sign In
                </motion.button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-[#D2E2EF] dark:border-[#26425E] py-8 px-6 bg-white dark:bg-[#172C42]">
        <div className="max-w-[1220px] mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-display text-base font-extrabold text-[#17324D] dark:text-white">EngiShape</p>
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-0.5">
              ENSIASD · ENSIAS · ENSA · ENSAM · ENIAD · CPGE · EST · FST · ENCG · INSEA
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-[#243B53] dark:text-[#CBDCEE]">
            <a href="#top" className="hover:text-[#367FB8] dark:hover:text-white">Home</a>
            <a href="#schools" className="hover:text-[#367FB8] dark:hover:text-white">Schools &amp; Tracks</a>
            <a href="#platform" className="hover:text-[#367FB8] dark:hover:text-white">Platform</a>
            <a href="#ai-mentor" className="hover:text-[#367FB8] dark:hover:text-white">AI Mentor</a>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 hover:text-[#367FB8] dark:hover:text-white"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
