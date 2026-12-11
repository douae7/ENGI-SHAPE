import React, { useMemo, useState } from 'react';
import {
  CheckSquare,
  Copy,
  FileDown,
  FileText,
  Mail,
  Save,
  Send,
  Square,
} from 'lucide-react';
import { COMMUNICATION_TEMPLATES } from '../../data/sampleData';
import { AiSupportedDocType } from '../../types/elevate';

interface CommunicationPageProps {
  onSaveAsDocument: (
    title: string,
    docType: string,
    content: string,
    improved: string
  ) => Promise<void>;
  onSendDraftToMentor?: (draftText: string, docType: AiSupportedDocType) => void;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
}

const PRE_SEND_CHECKLIST = [
  'Subject line states exact role/topic, major, and availability window',
  'All bracketed placeholders ([Company], [Professor], [Date]) replaced with verified details',
  'Message focuses on genuine technical alignment rather than generic flattery',
  'Attachments mentioned in body (CV, transcript, summary) are verified ready',
];

export function CommunicationPage({
  onSaveAsDocument,
  onSendDraftToMentor,
  onNotify,
}: CommunicationPageProps) {
  const [selectedId, setSelectedId] = useState(COMMUNICATION_TEMPLATES[0].id);
  const [formality, setFormality] = useState<
    'Academic Formal' | 'Corporate Professional' | 'Concise Startup'
  >('Corporate Professional');
  const [subject, setSubject] = useState(COMMUNICATION_TEMPLATES[0].subject);
  const [draft, setDraft] = useState(COMMUNICATION_TEMPLATES[0].body);
  const [checkedItems, setCheckedItems] = useState<string[]>([]);

  const selectedTemplate = useMemo(
    () =>
      COMMUNICATION_TEMPLATES.find((t) => t.id === selectedId) ||
      COMMUNICATION_TEMPLATES[0],
    [selectedId]
  );

  const inferredMentorType: AiSupportedDocType = useMemo(() => {
    const cat = selectedTemplate.category.toLowerCase();
    if (cat.includes('letter')) return 'letter';
    return 'email';
  }, [selectedTemplate]);

  const handleSelectTemplate = (tpl: (typeof COMMUNICATION_TEMPLATES)[number]) => {
    setSelectedId(tpl.id);
    setSubject(tpl.subject);
    setDraft(tpl.body);
    if (
      tpl.formality === 'Academic Formal' ||
      tpl.formality === 'Corporate Professional' ||
      tpl.formality === 'Concise Startup'
    ) {
      setFormality(tpl.formality);
    } else {
      setFormality('Corporate Professional');
    }
  };

  const handleCopy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    onNotify('Copied to clipboard', 'Message copied and ready to paste.', 'success');
  };

  const toggleCheck = (item: string) => {
    setCheckedItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSaveToLab = async () => {
    const saveDocType =
      selectedTemplate.category === 'Cover Letter'
        ? 'Cover Letter'
        : selectedTemplate.category === 'Motivation Letter'
        ? 'Motivation Letter'
        : 'Professional Email';

    await onSaveAsDocument(
      subject.trim() || selectedTemplate.title,
      saveDocType,
      `Subject: ${subject}\n\n${draft}`,
      ''
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
            Professional Emails & Letters Studio
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Structured communication templates, formality guides, and pre-send self-audit checklists
          </p>
        </div>

        <a
          href="/guides/professional-email-and-letters-templates.pdf"
          download="engishape-emails-and-letters-templates.pdf"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8] self-start whitespace-nowrap"
        >
          <FileDown className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0]" />
          Download Templates Guide (PDF)
        </a>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Templates List */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-4 space-y-2">
          <p className="text-xs font-bold text-[#17324D] dark:text-white mb-2 flex items-center gap-1.5">
            <Mail className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
            Structured Templates
          </p>
          {COMMUNICATION_TEMPLATES.map((tpl) => {
            const active = tpl.id === selectedId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#E6F1FA]/80 dark:bg-[#285F91]/40 border-[#5BA8E0]'
                    : 'bg-[#F1F6FC]/50 dark:bg-[#132538] border-transparent hover:border-[#D2E2EF] dark:hover:border-[#26425E]'
                }`}
              >
                <p className="text-[11px] font-semibold text-[#367FB8] dark:text-[#5BA8E0]">
                  {tpl.category}
                </p>
                <p className="text-xs font-semibold text-[#17324D] dark:text-white mt-0.5">
                  {tpl.title}
                </p>
                <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7] mt-0.5">
                  {tpl.formality}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Composer + Pre-Send Checklist */}
        <section className="lg:col-span-8 space-y-5">
          <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#17324D] dark:text-white">
                  {selectedTemplate.title}
                </h2>
                <p className="text-xs text-[#71869A] dark:text-[#98B0C7]">
                  {selectedTemplate.category} · {formality}
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F1F6FC] dark:bg-[#132538] rounded-lg">
                {(
                  [
                    'Academic Formal',
                    'Corporate Professional',
                    'Concise Startup',
                  ] as const
                ).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setFormality(lvl)}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md whitespace-nowrap ${
                      formality === lvl
                        ? 'bg-white dark:bg-[#172C42] text-[#17324D] dark:text-white shadow-sm'
                        : 'text-[#71869A] dark:text-[#98B0C7]'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#5E768D] dark:text-[#98B0C7] mb-1">
                Subject / Header
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/60 dark:bg-[#132538] text-[#17324D] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#5E768D] dark:text-[#98B0C7] mb-1">
                Draft Content (replace all bracketed placeholders with your real details)
              </label>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                rows={11}
                className="w-full p-3.5 text-sm leading-relaxed rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-[#EAF2FA] focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(`Subject: ${subject}\n\n${draft}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy Draft
                </button>
                <button
                  type="button"
                  onClick={handleSaveToLab}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save to Writing Lab
                </button>
              </div>

              {onSendDraftToMentor && (
                <button
                  type="button"
                  onClick={() => onSendDraftToMentor(draft, inferredMentorType)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Review Draft in AI Mentor
                </button>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-5 space-y-3">
            <h3 className="text-xs font-bold text-[#17324D] dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
              Pre-Send Quality Self-Check ({checkedItems.length}/{PRE_SEND_CHECKLIST.length})
            </h3>
            <div className="space-y-2">
              {PRE_SEND_CHECKLIST.map((item) => {
                const checked = checkedItems.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleCheck(item)}
                    className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC]/50 dark:bg-[#132538] text-left text-xs"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0] shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-4 h-4 text-[#71869A] shrink-0 mt-0.5" />
                    )}
                    <span
                      className={
                        checked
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
        </section>
      </div>
    </div>
  );
}
