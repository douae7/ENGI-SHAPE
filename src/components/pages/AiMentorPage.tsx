import React, { useState } from 'react';
import {
  FileText,
  Mail,
  PenTool,
  ShieldCheck,
} from 'lucide-react';
import { AiSupportedDocType } from '../../types/elevate';
import { DOC_TYPE_MIN_WORDS } from '../../services/aiService';
import { AiWritingAssistantPage } from './AiWritingAssistantPage';

export type MentorToolChoice = AiSupportedDocType | 'research';

interface AiMentorPageProps {
  initialDraftText?: string;
  initialTool?: MentorToolChoice;
  defaultCitationStyle?: 'IEEE' | 'APA';
  onSaveAsDocument: (
    title: string,
    docType: string,
    content: string,
    revised: string
  ) => Promise<void>;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

const MAIN_MENTOR_OPTIONS: {
  id: AiSupportedDocType;
  title: string;
  subtitle: string;
  minWords: number;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'report',
    title: 'Review a Report',
    subtitle: 'Academic, internship, PFE, or technical reports',
    minWords: DOC_TYPE_MIN_WORDS.report,
    icon: FileText,
  },
  {
    id: 'letter',
    title: 'Review a Letter',
    subtitle: 'Cover letters and motivation letters',
    minWords: DOC_TYPE_MIN_WORDS.letter,
    icon: PenTool,
  },
  {
    id: 'email',
    title: 'Review an Email',
    subtitle: 'Professor inquiries, outreach, and follow-ups',
    minWords: DOC_TYPE_MIN_WORDS.email,
    icon: Mail,
  },
];

export function AiMentorPage({
  initialDraftText = '',
  initialTool = 'report',
  onSaveAsDocument,
  onNotify,
}: AiMentorPageProps) {
  const safeInitial: AiSupportedDocType =
    initialTool === 'letter' || initialTool === 'email' ? initialTool : 'report';

  const [selectedDocType, setSelectedDocType] =
    useState<AiSupportedDocType>(safeInitial);

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Main 3 Document Options */}
      <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-[#367FB8] dark:text-[#5BA8E0]" />
              Draft-Based AI Mentor
            </h1>
            <p className="text-xs sm:text-sm text-[#5E768D] dark:text-[#98B0C7] mt-1">
              Select a document type to view its structure, paste or upload your draft, and receive feedback plus a corrected version.
            </p>
          </div>
          <span className="text-xs text-[#71869A] dark:text-[#98B0C7]">
            CV templates are in Academic Writing Lab Area A
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {MAIN_MENTOR_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = selectedDocType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedDocType(opt.id)}
                className={`p-4 rounded-xl border text-left transition-all flex items-start gap-3 ${
                  active
                    ? 'border-[#367FB8] bg-[#E6F1FA]/80 dark:bg-[#285F91]/40 dark:border-[#5BA8E0]'
                    : 'border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] hover:border-[#367FB8]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    active
                      ? 'text-[#367FB8] dark:text-[#5BA8E0]'
                      : 'text-[#71869A] dark:text-[#98B0C7]'
                  }`}
                />
                <div>
                  <p className="text-sm font-bold text-[#17324D] dark:text-white">
                    {opt.title}
                  </p>
                  <p className="text-xs text-[#5E768D] dark:text-[#98B0C7] mt-0.5 leading-snug">
                    {opt.subtitle}
                  </p>
                  <p className="text-[11px] font-semibold text-[#367FB8] dark:text-[#5BA8E0] mt-2">
                    Minimum {opt.minWords} words
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Immediate Writing Support (A. Structure -> B. Your Draft -> C. Feedback & Corrected Version) */}
      <AiWritingAssistantPage
        lockedDocType={selectedDocType}
        initialDocType={selectedDocType}
        initialDraftText={initialTool === selectedDocType ? initialDraftText : ''}
        embedded
        onDocTypeChange={setSelectedDocType}
        onSaveAsDocument={onSaveAsDocument}
        onNotify={onNotify}
      />
    </div>
  );
}
