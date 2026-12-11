import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Moon, Plus, Sparkles, Sun } from 'lucide-react';
import {
  ACADEMIC_YEARS,
  CAREER_GOALS,
  ENGINEERING_SPECIALIZATIONS,
  PREFERRED_LANGUAGES,
  PROFESSIONAL_INTERESTS,
} from '../../data/sampleData';
import {
  ACADEMIC_LEVELS,
  DESIRED_INDUSTRIES,
  MANAGERIAL_SKILL_TAGS,
  SOFT_SKILL_TAGS,
  SUGGESTED_SCHOOLS,
  SUGGESTED_UNIVERSITIES,
  TECHNICAL_SKILL_TAGS,
} from '../../data/skillsData';
import {
  ALL_MOROCCAN_FILIERES,
  MOROCCAN_SCHOOLS_CATALOG,
} from '../../data/moroccanSchools';
import { StudentProfile, ThemeMode } from '../../types/elevate';
import { AnimatedProgressBar, MOTION_EASE } from '../ui/MotionPrimitives';

interface OnboardingPageProps {
  initialProfile: StudentProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSaveProfile: (updated: StudentProfile) => Promise<void>;
  onCancel?: () => void;
}

const STEP_LABELS = [
  'Personal Info',
  'Academic Info',
  'Skills & Level',
  'Objectives',
  'Your Workspace',
];

export function OnboardingPage({
  initialProfile,
  theme,
  onToggleTheme,
  onSaveProfile,
  onCancel,
}: OnboardingPageProps) {
  const [step, setStep] = useState(1);

  // Step 1 — Personal
  const [fullName, setFullName] = useState(initialProfile.fullName || '');
  const [email, setEmail] = useState(initialProfile.email || '');
  const [country, setCountry] = useState(initialProfile.country || 'Morocco');
  const [preferredLanguage, setPreferredLanguage] = useState(initialProfile.preferredLanguage || 'English');

  // Step 2 — Academic
  const [university, setUniversity] = useState(initialProfile.university || '');
  const [engineeringSchool, setEngineeringSchool] = useState(initialProfile.engineeringSchool || '');
  const [specialization, setSpecialization] = useState(
    initialProfile.specialization || ENGINEERING_SPECIALIZATIONS[0]
  );
  const [academicLevel, setAcademicLevel] = useState(initialProfile.academicLevel || ACADEMIC_LEVELS[2]);
  const [academicYear, setAcademicYear] = useState(initialProfile.academicYear || ACADEMIC_YEARS[3]);
  const [graduationYear, setGraduationYear] = useState(initialProfile.graduationYear || '2027');

  // Step 3 — Skills
  const [technicalSkills, setTechnicalSkills] = useState<string[]>(
    initialProfile.technicalSkills?.length ? initialProfile.technicalSkills : ['Python', 'Algorithms & Data Structures']
  );
  const [customTechInput, setCustomTechInput] = useState('');
  const [softSkills, setSoftSkills] = useState<string[]>(
    initialProfile.softSkills?.length ? initialProfile.softSkills : ['Technical Communication', 'Team Collaboration']
  );
  const [managerialSkills, setManagerialSkills] = useState<string[]>(
    initialProfile.managerialSkills?.length ? initialProfile.managerialSkills : ['Project Management']
  );
  const [skillProficiencies, setSkillProficiencies] = useState<Record<string, number>>(
    initialProfile.skillProficiencies || { Python: 3, 'Technical Communication': 3, 'Project Management': 2 }
  );

  // Step 4 — Objectives
  const [interests, setInterests] = useState<string[]>(initialProfile.interests || []);
  const [desiredIndustry, setDesiredIndustry] = useState(
    initialProfile.desiredIndustry || DESIRED_INDUSTRIES[0]
  );
  const [careerGoals, setCareerGoals] = useState<string[]>(initialProfile.careerGoals || []);
  const [skillsToImprove, setSkillsToImprove] = useState<string[]>(
    initialProfile.skillsToImprove?.length ? initialProfile.skillsToImprove : ['Public Speaking', 'Systems Engineering']
  );
  const [currentObjective, setCurrentObjective] = useState(
    initialProfile.currentObjective ||
      'Strengthen core technical problem-solving and prepare a strong engineering internship portfolio.'
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string, max: number) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else if (list.length < max) {
      setList([...list, item]);
    }
  };

  const addCustomTech = () => {
    const clean = customTechInput.trim();
    if (!clean) return;
    if (!technicalSkills.includes(clean) && technicalSkills.length < 15) {
      setTechnicalSkills([...technicalSkills, clean]);
      setSkillProficiencies((prev) => ({ ...prev, [clean]: 3 }));
    }
    setCustomTechInput('');
  };

  const ratedSkillsList = useMemo(
    () => Array.from(new Set([...technicalSkills, ...softSkills, ...managerialSkills])).slice(0, 6),
    [technicalSkills, softSkills, managerialSkills]
  );

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!email.trim().includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
    }
    if (step === 2) {
      if (university.trim().length < 2) {
        setError('Please select or enter your university.');
        return;
      }
      if (specialization.trim().length < 2) {
        setError('Please enter or select your engineering major / specialization.');
        return;
      }
    }
    if (step === 3 && technicalSkills.length === 0 && softSkills.length === 0) {
      setError('Select at least one technical or soft skill so we can personalize your skill path.');
      return;
    }
    if (step === 4 && careerGoals.length === 0) {
      setError('Select at least one professional goal.');
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleFinish = async () => {
    setError('');
    setSaving(true);
    try {
      await onSaveProfile({
        ...initialProfile,
        fullName: fullName.trim(),
        email: email.trim(),
        country: country.trim(),
        university: university.trim(),
        engineeringSchool: engineeringSchool.trim(),
        specialization: specialization.trim(),
        academicLevel,
        academicYear,
        graduationYear: graduationYear.trim(),
        preferredLanguage,
        technicalSkills,
        softSkills,
        managerialSkills,
        skillProficiencies,
        interests,
        desiredIndustry,
        careerGoals,
        skillsToImprove,
        currentObjective: currentObjective.trim(),
        onboardingCompleted: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E6F1FA] dark:bg-[#0D1B2A] nex-hero-atmosphere flex items-center justify-center p-4 sm:p-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: MOTION_EASE }}
        className="w-full max-w-3xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-2xl p-6 sm:p-8 shadow-sm"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#D2E2EF] dark:border-[#26425E]">
          <div>
            <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0] font-mono tabular-nums">
              EngiShape Guided Onboarding · Step {step} of 5
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#17324D] dark:text-white mt-1">
              {STEP_LABELS[step - 1]}
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="p-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-[#EAF2FA] hover:border-[#367FB8] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            {onCancel && initialProfile.onboardingCompleted && (
              <button
                type="button"
                onClick={onCancel}
                className="text-xs font-semibold text-[#71869A] dark:text-[#98B0C7] hover:text-[#17324D] dark:hover:text-white"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Clickable 5-Step Progress Bar */}
        <div className="my-6 space-y-3">
          <AnimatedProgressBar percent={step * 20} className="h-1.5" />
          <div className="grid grid-cols-5 gap-2">
            {STEP_LABELS.map((label, idx) => {
              const num = idx + 1;
              const active = num === step;
              const done = num < step;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={num > step}
                  onClick={() => num < step && setStep(num)}
                  className="text-left group"
                >
                  <span
                    className={`block text-[11px] truncate transition-colors ${
                      active
                        ? 'font-bold text-[#17324D] dark:text-white'
                        : done
                        ? 'font-medium text-[#367FB8] dark:text-[#5BA8E0] group-hover:underline'
                        : 'text-[#71869A]'
                    }`}
                  >
                    {num}. {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18, ease: MOTION_EASE }}
          >
        {/* STEP 1: PERSONAL INFO */}
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
              Tell us who you are so EngiShape can personalize your workspace, mentorship language, and portfolio identity.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Amine Bennani"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Academic / Personal Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Country
                </label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g., Morocco, France, Germany, Canada"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Preferred Working Language
                </label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                >
                  {PREFERRED_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: ACADEMIC INFO (Searchable Suggestions + Moroccan Schools & Tracks + Manual Entry) */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
              Quick-pick a Moroccan school &amp; academic track (e.g., ENSIASD Taroudannt, ENSIAS, ENSA, ENSAM, ENIAD, CPGE, EST, FST, ENCG, INSEA) or type any institution manually.
            </p>

            {/* Quick Moroccan School & Track Selector */}
            <div className="p-3.5 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
              <p className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                Quick-Fill Moroccan Institution &amp; Academic Track
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MOROCCAN_SCHOOLS_CATALOG.map((sch) => {
                  const selected = engineeringSchool === sch.fullName;
                  return (
                    <button
                      key={sch.id}
                      type="button"
                      onClick={() => {
                        setUniversity(sch.university);
                        setEngineeringSchool(sch.fullName);
                        if (!sch.filieres.includes(specialization)) {
                          setSpecialization(sch.filieres[0]);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                        selected
                          ? 'bg-[#367FB8] text-white'
                          : 'bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] text-[#17324D] dark:text-[#EAF2FA] hover:border-[#367FB8]'
                      }`}
                    >
                      {sch.shortName}
                    </button>
                  );
                })}
              </div>

              {(() => {
                const matchedSchool = MOROCCAN_SCHOOLS_CATALOG.find(
                  (s) => s.fullName === engineeringSchool
                );
                if (!matchedSchool) return null;
                return (
                  <div className="pt-2 border-t border-[#D2E2EF] dark:border-[#26425E]">
                    <p className="text-[11px] font-semibold text-[#17324D] dark:text-white mb-1.5">
                      Academic Tracks for {matchedSchool.shortName}:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {matchedSchool.filieres.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setSpecialization(f)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                            specialization === f
                              ? 'bg-[#17324D] text-white'
                              : 'bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  University (Search or Enter Manually)
                </label>
                <input
                  type="text"
                  list="nex-universities"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="Search or type your university..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
                <datalist id="nex-universities">
                  {SUGGESTED_UNIVERSITIES.map((u) => (
                    <option key={u} value={u} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Engineering School / Faculty
                </label>
                <input
                  type="text"
                  list="nex-schools"
                  value={engineeringSchool}
                  onChange={(e) => setEngineeringSchool(e.target.value)}
                  placeholder="e.g., ENSIASD Taroudannt, ENSA, ENSIAS, ENSAM..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
                <datalist id="nex-schools">
                  {SUGGESTED_SCHOOLS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Academic Track / Major (Search or Enter)
                </label>
                <input
                  type="text"
                  list="nex-majors"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g., Data & AI, Software Engineering, MGSI, IT Security"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
                <datalist id="nex-majors">
                  {Array.from(
                    new Set([...ALL_MOROCCAN_FILIERES, ...ENGINEERING_SPECIALIZATIONS])
                  ).map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Academic Level
                </label>
                <select
                  value={academicLevel}
                  onChange={(e) => setAcademicLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                >
                  {ACADEMIC_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Current Year
                </label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                >
                  {ACADEMIC_YEARS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Expected Graduation
                </label>
                <input
                  type="text"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="2027"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-[#17324D] dark:text-white font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: SKILLS & PROFICIENCY */}
        {step === 3 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-2">
                Technical Skills (select existing or add your own)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {TECHNICAL_SKILL_TAGS.map((tag) => {
                  const active = technicalSkills.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleItem(technicalSkills, setTechnicalSkills, tag, 15)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#367FB8] bg-[#367FB8] text-white'
                          : 'border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#243B53] dark:text-[#CBDCEE]'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customTechInput}
                  onChange={(e) => setCustomTechInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomTech())}
                  placeholder="Add custom technical skill (e.g., ROS 2, FPGA)..."
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538]"
                />
                <button
                  type="button"
                  onClick={addCustomTech}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#17324D] text-white text-xs font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-2">
                  Soft Skills
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SOFT_SKILL_TAGS.map((tag) => {
                    const active = softSkills.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleItem(softSkills, setSoftSkills, tag, 10)}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#367FB8] bg-[#367FB8] text-white'
                            : 'border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#243B53] dark:text-[#CBDCEE]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-2">
                  Managerial & Leadership Skills
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {MANAGERIAL_SKILL_TAGS.map((tag) => {
                    const active = managerialSkills.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleItem(managerialSkills, setManagerialSkills, tag, 10)}
                        className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#17324D] bg-[#17324D] text-white'
                            : 'border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#243B53] dark:text-[#CBDCEE]'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {ratedSkillsList.length > 0 && (
              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
                <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                  Self-Assessed Skill Level (1 = Beginner · 5 = Ready for Industry)
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {ratedSkillsList.map((skill) => {
                    const val = skillProficiencies[skill] || 3;
                    return (
                      <div key={skill} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="truncate pr-2 font-medium">{skill}</span>
                          <span className="font-mono tabular-nums font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                            {val} / 5
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1}
                          max={5}
                          value={val}
                          onChange={(e) =>
                            setSkillProficiencies((prev) => ({
                              ...prev,
                              [skill]: Number(e.target.value),
                            }))
                          }
                          className="w-full accent-[#367FB8]"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: PROFESSIONAL OBJECTIVES */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Desired Industry
                </label>
                <select
                  value={desiredIndustry}
                  onChange={(e) => setDesiredIndustry(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538]"
                >
                  {DESIRED_INDUSTRIES.map((ind) => (
                    <option key={ind} value={ind}>
                      {ind}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-1">
                  Current Main Learning Objective
                </label>
                <input
                  type="text"
                  value={currentObjective}
                  onChange={(e) => setCurrentObjective(e.target.value)}
                  placeholder="e.g., Master embedded C++ & win a summer R&D internship"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-2">
                Primary Career Goals (select 1 or more)
              </label>
              <div className="grid sm:grid-cols-2 gap-2">
                {CAREER_GOALS.map((goal) => {
                  const active = careerGoals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleItem(careerGoals, setCareerGoals, goal, 6)}
                      className={`px-3.5 py-2 rounded-lg border text-left text-xs font-medium transition-colors flex items-center justify-between ${
                        active
                          ? 'border-[#367FB8] bg-[#E6F1FA] text-[#17324D] dark:bg-[#285F91]/40 dark:text-white'
                          : 'border-[#D2E2EF] dark:border-[#26425E] hover:bg-[#F1F6FC] dark:hover:bg-[#132538]'
                      }`}
                    >
                      <span>{goal}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#367FB8] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-2">
                Skills You Want to Improve Most (up to 4)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Systems Architecture',
                  'Applied AI & ML',
                  'Public Speaking',
                  'Leadership & Delegation',
                  'Technical Writing',
                  'Risk & Project Management',
                  'Critical Thinking',
                  'Networking & Outreach',
                ].map((sk) => {
                  const active = skillsToImprove.includes(sk);
                  return (
                    <button
                      key={sk}
                      type="button"
                      onClick={() => toggleItem(skillsToImprove, setSkillsToImprove, sk, 4)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#367FB8] bg-[#367FB8] text-white'
                          : 'border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538]'
                      }`}
                    >
                      {sk}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-2">
                Engineering Interests (up to 5)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {PROFESSIONAL_INTERESTS.slice(0, 8).map((interest) => {
                  const active = interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleItem(interests, setInterests, interest, 5)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#17324D] bg-[#17324D] text-white'
                          : 'border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538]'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: PERSONALIZED WELCOME */}
        {step === 5 && (
          <div className="space-y-5">
            <div className="p-5 rounded-xl bg-gradient-to-br from-[#F1F6FC] to-[#E6F1FA] dark:from-[#132538] dark:to-[#1E3650] border border-[#D2E2EF] dark:border-[#26425E]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                <Sparkles className="w-4 h-4" />
                Your Personalized EngiShape Plan Is Ready
              </div>
              <h2 className="font-display text-lg font-bold text-[#17324D] dark:text-white mt-1.5">
                Welcome, {fullName.split(' ')[0] || 'Engineer'}!
              </h2>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] mt-2 leading-relaxed">
                We have configured EngiShape for your {academicYear} studies in{' '}
                <strong>{specialization}</strong> at <strong>{university}</strong>, focused on{' '}
                <strong>{desiredIndustry}</strong>.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">1. Focus Areas</p>
                <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] mt-1 leading-relaxed">
                  Priority growth in {skillsToImprove.slice(0, 2).join(' and ') || 'core engineering skills'}.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">2. Practice Labs</p>
                <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] mt-1 leading-relaxed">
                  Step-by-step Hard, Soft & Leadership exercises plus Problem-Solving scenarios with AI feedback.
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                <p className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">3. Career Launch</p>
                <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] mt-1 leading-relaxed">
                  Aligned toward {careerGoals[0] || 'international opportunities'} with an exportable portfolio.
                </p>
              </div>
            </div>
          </div>
        )}

          </motion.div>
        </AnimatePresence>

        <div className="mt-8 pt-5 border-t border-[#D2E2EF] dark:border-[#26425E] flex items-center justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors"
            >
              Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#17324D] hover:bg-[#285F91] disabled:opacity-60 text-white text-xs font-semibold transition-colors"
            >
              {saving ? 'Preparing Dashboard...' : 'Enter My Dashboard'}
              <Check className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
