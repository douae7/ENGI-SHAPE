import React, { useState } from 'react';
import { Download, Moon, Save, Sun, UserCog } from 'lucide-react';
import { ENGINEERING_SPECIALIZATIONS, PREFERRED_LANGUAGES } from '../../data/sampleData';
import { SUGGESTED_SCHOOLS, SUGGESTED_UNIVERSITIES } from '../../data/skillsData';
import { ALL_MOROCCAN_FILIERES, MOROCCAN_SCHOOLS_CATALOG } from '../../data/moroccanSchools';
import { StudentProfile, ThemeMode } from '../../types/elevate';

interface SettingsPageProps {
  initialTab: 'account' | 'preferences';
  profile: StudentProfile;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSaveProfile: (updated: StudentProfile) => Promise<void>;
  onOpenOnboarding: () => void;
  onExportAllData: () => void;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

export function SettingsPage({
  initialTab,
  profile,
  theme,
  onToggleTheme,
  onSaveProfile,
  onOpenOnboarding,
  onExportAllData,
  onNotify,
}: SettingsPageProps) {
  const [activeTab, setActiveTab] = useState<'account' | 'preferences'>(initialTab);
  const [fullName, setFullName] = useState(profile.fullName);
  const [country, setCountry] = useState(profile.country || '');
  const [university, setUniversity] = useState(profile.university);
  const [engineeringSchool, setEngineeringSchool] = useState(profile.engineeringSchool || '');
  const [specialization, setSpecialization] = useState(profile.specialization);
  const [preferredLanguage, setPreferredLanguage] = useState(profile.preferredLanguage || 'English');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveProfile({
        ...profile,
        fullName: fullName.trim() || profile.fullName,
        country: country.trim(),
        university: university.trim(),
        engineeringSchool: engineeringSchool.trim(),
        specialization: specialization.trim(),
        preferredLanguage,
        theme,
      });
      onNotify('Settings saved', 'Updated your EngiShape account and preferences.', 'success');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
            {activeTab === 'account' ? 'Account Settings' : 'Preferences'}
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            {activeTab === 'account'
              ? 'Update your student profile, institution details, and personal data backup'
              : 'Customize your display theme, AI mentoring language, and workspace backup'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setActiveTab('preferences')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'preferences'
                ? 'bg-[#367FB8] text-white'
                : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
            }`}
          >
            Preferences
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('account')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'account'
                ? 'bg-[#367FB8] text-white'
                : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
            }`}
          >
            Account
          </button>
        </div>
      </div>

      {activeTab === 'account' ? (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-4"
        >
          <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
            Student & Academic Details
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538]"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
            <p className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
              Quick-Pick Moroccan School &amp; Academic Track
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
              const matched = MOROCCAN_SCHOOLS_CATALOG.find(
                (s) => s.fullName === engineeringSchool
              );
              if (!matched) return null;
              return (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#D2E2EF] dark:border-[#26425E]">
                  {matched.filieres.map((f) => (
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
              );
            })()}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">University</label>
              <input
                type="text"
                list="settings-universities"
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538]"
              />
              <datalist id="settings-universities">
                {SUGGESTED_UNIVERSITIES.map((u) => (
                  <option key={u} value={u} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Engineering School</label>
              <input
                type="text"
                list="settings-schools"
                value={engineeringSchool}
                onChange={(e) => setEngineeringSchool(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538]"
              />
              <datalist id="settings-schools">
                {SUGGESTED_SCHOOLS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Academic Track / Major / Specialization</label>
            <input
              type="text"
              list="settings-filieres"
              value={specialization}
              onChange={(e) => setSpecialization(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538]"
            />
            <datalist id="settings-filieres">
              {Array.from(new Set([...ALL_MOROCCAN_FILIERES, ...ENGINEERING_SPECIALIZATIONS])).map(
                (f) => (
                  <option key={f} value={f} />
                )
              )}
            </datalist>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
            >
              <UserCog className="w-3.5 h-3.5" />
              Re-run 5-Step Onboarding
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'Saving...' : 'Save Account'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-[#D2E2EF]/70 dark:border-[#26425E]">
            <div>
              <p className="text-xs font-bold text-[#17324D] dark:text-white">Interface Theme</p>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                Switch between EngiShape daylight baby-blue and low-glare navy dark mode
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D2E2EF]/70 dark:border-[#26425E]">
            <div>
              <p className="text-xs font-bold text-[#17324D] dark:text-white">
                Preferred AI Coaching Language
              </p>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                Used by the AI Mentor and Writing Assistant
              </p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538]"
              >
                {PREFERRED_LANGUAGES.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="px-3 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold"
              >
                Save
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#17324D] dark:text-white">Export Workspace Backup</p>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                Download all your progress, documents, applications, research design, and portfolio as JSON
              </p>
            </div>
            <button
              type="button"
              onClick={onExportAllData}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-xs font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              Download JSON
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
