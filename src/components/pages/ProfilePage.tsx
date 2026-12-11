import React, { useState } from 'react';
import { Briefcase, GraduationCap, UserCheck, UserCircle } from 'lucide-react';
import { PortfolioEntry, StudentProfile } from '../../types/elevate';
import { PortfolioPage } from './PortfolioPage';

interface ProfilePageProps {
  profile: StudentProfile;
  entries: PortfolioEntry[];
  onSaveProfile: (updated: StudentProfile) => Promise<void>;
  onSaveEntry: (entry: PortfolioEntry, isNew: boolean) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
  onOpenOnboarding: () => void;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

export function ProfilePage({
  profile,
  entries,
  onSaveProfile,
  onSaveEntry,
  onDeleteEntry,
  onOpenOnboarding,
  onNotify,
}: ProfilePageProps) {
  const [tab, setTab] = useState<'overview' | 'portfolio'>('overview');

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white flex items-center gap-2">
            <UserCircle className="w-6 h-6 text-[#367FB8] dark:text-[#5BA8E0]" />
            My Profile
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Your academic identity, skill baseline, career goals, and engineering portfolio
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl self-start">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'overview' ? 'bg-[#367FB8] text-white' : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Academic & Skills
          </button>
          <button
            type="button"
            onClick={() => setTab('portfolio')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'portfolio' ? 'bg-[#367FB8] text-white' : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            Portfolio ({entries.length})
          </button>
        </div>
      </div>

      {tab === 'overview' ? (
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-display text-xl font-bold text-[#17324D] dark:text-white">
                {profile.fullName}
              </h2>
              <p className="text-xs font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
                {profile.specialization} · {profile.academicLevel || 'Engineering Student'}
              </p>
              <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                {profile.university}
                {profile.engineeringSchool ? ` · ${profile.engineeringSchool}` : ''}
                {profile.country ? ` · ${profile.country}` : ''}
                {profile.graduationYear ? ` · Class of ${profile.graduationYear}` : ''}
              </p>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] pt-1">
                <strong>Desired Industry:</strong> {profile.desiredIndustry || 'Not specified'} ·{' '}
                <strong>Working Language:</strong> {profile.preferredLanguage}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenOnboarding}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#17324D] hover:bg-[#285F91] text-white text-xs font-semibold whitespace-nowrap shrink-0 self-start"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Edit Profile Wizard
            </button>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
              <h3 className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">Technical Skills</h3>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {profile.technicalSkills.length > 0 ? profile.technicalSkills.join(' · ') : 'None added yet'}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
              <h3 className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">Soft Skills</h3>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {profile.softSkills.length > 0 ? profile.softSkills.join(' · ') : 'None added yet'}
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-3">
              <h3 className="text-xs font-bold text-[#367FB8] dark:text-[#5BA8E0]">Managerial & Leadership</h3>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {profile.managerialSkills.length > 0 ? profile.managerialSkills.join(' · ') : 'None added yet'}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
              <h3 className="text-sm font-bold text-[#17324D] dark:text-white">Career Goals</h3>
              <ul className="space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE] list-disc pl-4">
                {(profile.careerGoals || []).map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
              <h3 className="text-sm font-bold text-[#17324D] dark:text-white">Priority Skills to Improve</h3>
              <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {profile.skillsToImprove.length > 0
                  ? profile.skillsToImprove.join(' · ')
                  : 'Update your priority improvement targets in onboarding.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <PortfolioPage
          profile={profile}
          entries={entries}
          onSaveProfile={onSaveProfile}
          onSaveEntry={onSaveEntry}
          onDeleteEntry={onDeleteEntry}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
