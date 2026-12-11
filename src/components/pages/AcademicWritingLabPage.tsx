import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckSquare,
  Download,
  FileDown,
  FilePlus2,
  FileText,
  ListChecks,
  Lock,
  PanelRightClose,
  PanelRightOpen,
  Printer,
  Save,
  Search,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  WRITING_AREA_A_TEMPLATES,
  WritingAreaATemplate,
} from '../../data/learningContentData';
import { ACADEMIC_VOCABULARY_BANK, DOCUMENT_TEMPLATES } from '../../data/sampleData';
import {
  DOC_TYPE_MIN_WORDS,
  countReadableWords,
} from '../../services/aiService';
import {
  AcademicDocType,
  AcademicDocument,
  AiSupportedDocType,
  DocumentStatus,
} from '../../types/elevate';
import { EmptyState, Modal } from '../ui/CommonUI';
import { AiWritingAssistantPage } from './AiWritingAssistantPage';

interface AcademicWritingLabPageProps {
  documents: AcademicDocument[];
  activeDocId: string | null;
  onSelectDoc: (id: string) => void;
  onSaveDoc: (doc: AcademicDocument, isNew: boolean) => Promise<void>;
  onDeleteDoc: (id: string) => Promise<void>;
  onSaveAiRevision: (
    title: string,
    docType: string,
    content: string,
    revised: string
  ) => Promise<void>;
  onOpenCommunication?: () => void;
  onNotify: (
    title: string,
    description: string,
    variant: 'success' | 'error' | 'info' | 'warning'
  ) => void;
  ownerId: string;
}

const TEMPLATE_CATEGORIES: WritingAreaATemplate['category'][] = [
  'Reports',
  'Professional Emails',
  'Cover & Motivation Letters',
  'CVs',
];

function mapDocTypeToAiSupport(docType: string): AiSupportedDocType | null {
  const normalized = docType.toLowerCase();
  if (normalized.includes('cv') || normalized.includes('linkedin')) return null;
  if (normalized.includes('email')) return 'email';
  if (normalized.includes('letter')) return 'letter';
  return 'report';
}

export function AcademicWritingLabPage({
  documents,
  activeDocId,
  onSelectDoc,
  onSaveDoc,
  onDeleteDoc,
  onSaveAiRevision,
  onOpenCommunication,
  onNotify,
  ownerId,
}: AcademicWritingLabPageProps) {
  const [labArea, setLabArea] = useState<'area-a' | 'area-b'>('area-a');
  const [templateCategory, setTemplateCategory] =
    useState<WritingAreaATemplate['category']>('Reports');

  // Preloaded draft when switching from Area A editor to Area B Draft Mentor
  const [mentorPresetDraft, setMentorPresetDraft] = useState<string>('');
  const [mentorPresetType, setMentorPresetType] =
    useState<AiSupportedDocType>('report');
  const [mentorKeySuffix, setMentorKeySuffix] = useState(0);

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) || documents[0] || null,
    [documents, activeDocId]
  );

  const [docSearch, setDocSearch] = useState('');
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [guideTab, setGuideTab] = useState<'structure' | 'vocabulary' | 'checklist'>(
    'structure'
  );
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<AcademicDocType>('Internship Report');
  const [saving, setSaving] = useState(false);

  // Local editable draft state synchronized when switching documents
  const [editTitle, setEditTitle] = useState(activeDoc?.title || '');
  const [editType, setEditType] = useState<string>(
    activeDoc?.docType || 'Internship Report'
  );
  const [editStatus, setEditStatus] = useState<DocumentStatus>(
    activeDoc?.status || 'Draft'
  );
  const [editContent, setEditContent] = useState(activeDoc?.content || '');
  const [editChecklist, setEditChecklist] = useState<string[]>(
    activeDoc?.checklistCompleted || []
  );
  const [syncedId, setSyncedId] = useState<string | null>(activeDoc?.id || null);

  // Citation builder state
  const [citeStyle, setCiteStyle] = useState<'IEEE' | 'APA'>('IEEE');
  const [citeAuthor, setCiteAuthor] = useState('');
  const [citeTitle, setCiteTitle] = useState('');
  const [citeVenue, setCiteVenue] = useState('');
  const [citeYear, setCiteYear] = useState('2025');

  if (activeDoc && activeDoc.id !== syncedId) {
    setSyncedId(activeDoc.id);
    setEditTitle(activeDoc.title);
    setEditType(activeDoc.docType);
    setEditStatus(activeDoc.status);
    setEditContent(activeDoc.content);
    setEditChecklist(activeDoc.checklistCompleted || []);
  }

  const activeTemplate = useMemo(
    () =>
      DOCUMENT_TEMPLATES.find((t) => t.docType === editType) ||
      DOCUMENT_TEMPLATES[0],
    [editType]
  );

  const activeAreaATemplate = useMemo(
    () =>
      WRITING_AREA_A_TEMPLATES.find((t) => t.category === templateCategory) ||
      WRITING_AREA_A_TEMPLATES[0],
    [templateCategory]
  );

  const aiSupportTypeForCurrentDoc = useMemo(
    () => mapDocTypeToAiSupport(editType),
    [editType]
  );

  const requiredMinWords = aiSupportTypeForCurrentDoc
    ? DOC_TYPE_MIN_WORDS[aiSupportTypeForCurrentDoc]
    : 0;

  const editorDraftReadable = useMemo(
    () =>
      aiSupportTypeForCurrentDoc !== null &&
      countReadableWords(editContent) >= requiredMinWords,
    [editContent, aiSupportTypeForCurrentDoc, requiredMinWords]
  );

  const wordCount = useMemo(() => {
    const trimmed = editContent.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [editContent]);

  const filteredDocs = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter(
      (d) =>
        d.title.toLowerCase().includes(q) || d.docType.toLowerCase().includes(q)
    );
  }, [documents, docSearch]);

  const handleSaveCurrent = async () => {
    if (!activeDoc) return;
    setSaving(true);
    try {
      await onSaveDoc(
        {
          ...activeDoc,
          title: editTitle.trim() || 'Untitled Document',
          docType: editType,
          status: editStatus,
          content: editContent,
          wordCount,
          checklistCompleted: editChecklist,
          updatedAt: new Date().toISOString(),
        },
        false
      );
      onNotify(
        'Document saved',
        `"${editTitle.trim() || 'Untitled Document'}" has been saved.`,
        'success'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCreateDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    const tpl =
      DOCUMENT_TEMPLATES.find((t) => t.docType === newType) ||
      DOCUMENT_TEMPLATES[0];
    const id = `doc-${Date.now()}`;
    const now = new Date().toISOString();
    const created: AcademicDocument = {
      id,
      ownerId,
      title: newTitle.trim() || `${newType} Draft`,
      docType: newType,
      content: tpl.starterOutline,
      status: 'Draft',
      wordCount: tpl.starterOutline.trim().split(/\s+/).length,
      checklistCompleted: [],
      createdAt: now,
      updatedAt: now,
    };
    await onSaveDoc(created, true);
    onSelectDoc(id);
    setSyncedId(id);
    setEditTitle(created.title);
    setEditType(created.docType);
    setEditStatus(created.status);
    setEditContent(created.content);
    setEditChecklist([]);
    setNewModalOpen(false);
    setNewTitle('');
    onNotify('Document created', `Started from ${newType} template.`, 'success');
  };

  const handleCreateFromAreaACategory = async (
    cat: WritingAreaATemplate['category']
  ) => {
    const mappedDocType: AcademicDocType =
      cat === 'Reports'
        ? 'Technical Report'
        : cat === 'Professional Emails'
        ? 'Professional Email'
        : cat === 'Cover & Motivation Letters'
        ? 'Motivation Letter'
        : 'Engineering CV';

    setNewType(mappedDocType);
    setNewTitle(`${mappedDocType} — Draft`);
    setNewModalOpen(true);
  };

  const insertSnippet = (snippet: string) => {
    setEditContent((prev) => (prev.trim() ? `${prev}\n\n${snippet}` : snippet));
    onNotify('Inserted into editor', 'Added section or phrase to your draft.', 'info');
  };

  const toggleChecklistItem = (item: string) => {
    setEditChecklist((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const formattedCitation = useMemo(() => {
    const a = citeAuthor.trim() || 'A. Author';
    const t = citeTitle.trim() || 'Title of verified engineering paper';
    const v = citeVenue.trim() || 'Journal or Conference Name';
    const y = citeYear.trim() || '2025';
    if (citeStyle === 'IEEE') {
      return `[1] ${a}, "${t}," ${v}, ${y}.`;
    }
    return `${a} (${y}). ${t}. ${v}.`;
  }, [citeStyle, citeAuthor, citeTitle, citeVenue, citeYear]);

  const handleExportMarkdown = () => {
    const blob = new Blob([`# ${editTitle}\nType: ${editType}\n\n${editContent}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(editTitle || 'document')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported Markdown', 'Downloaded your document as a .md file.', 'success');
  };

  const handleSendToDraftMentor = () => {
    if (!aiSupportTypeForCurrentDoc) return;
    if (!editorDraftReadable) {
      onNotify(
        'Draft too short for review',
        `Write at least ${requiredMinWords} words in your ${aiSupportTypeForCurrentDoc} draft before sending it to the Draft Mentor.`,
        'warning'
      );
      return;
    }
    setMentorPresetDraft(editContent);
    setMentorPresetType(aiSupportTypeForCurrentDoc);
    setMentorKeySuffix((k) => k + 1);
    setLabArea('area-b');
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Clear Area A / Area B Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
            Academic Writing Lab
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Area A provides templates, PDF guides, and checklists (including CVs). Area B provides draft-based AI critique strictly for Reports, Letters, and Emails.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl">
            <button
              type="button"
              onClick={() => setLabArea('area-a')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                labArea === 'area-a'
                  ? 'bg-[#367FB8] text-white'
                  : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
              }`}
            >
              A. Templates & Resources
            </button>
            <button
              type="button"
              onClick={() => setLabArea('area-b')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                labArea === 'area-b'
                  ? 'bg-[#367FB8] text-white'
                  : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              B. Draft-Based AI Mentor
            </button>
          </div>

          {onOpenCommunication && (
            <button
              type="button"
              onClick={onOpenCommunication}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] whitespace-nowrap shrink-0"
            >
              Email & Letter Studio
            </button>
          )}
        </div>
      </div>

      {labArea === 'area-b' ? (
        <AiWritingAssistantPage
          key={`${mentorPresetType}-${mentorKeySuffix}`}
          initialDraftText={mentorPresetDraft}
          initialDocType={mentorPresetType}
          embedded
          onSaveAsDocument={onSaveAiRevision}
          onNotify={onNotify}
        />
      ) : (
        <div className="space-y-6">
          {/* AREA A: Browsable Templates, Annotated Examples, PDF Downloads & Guides */}
          <section className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-2xl p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#D2E2EF] dark:border-[#26425E]">
              <div>
                <h2 className="text-base font-bold text-[#17324D] dark:text-white">
                  Area A — Templates & Learning Resources
                </h2>
                <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-0.5">
                  Browse structure blueprints, annotated examples, checklists, and downloadable PDF guides
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {TEMPLATE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTemplateCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      templateCategory === cat
                        ? 'bg-[#367FB8] text-white'
                        : 'bg-[#F1F6FC] dark:bg-[#132538] text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#17324D] dark:text-white">
                    {activeAreaATemplate.title}
                  </h3>
                  <span
                    className={`text-[11px] font-semibold ${
                      activeAreaATemplate.aiMentoringAllowed
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {activeAreaATemplate.aiMentoringAllowed
                      ? 'Draft eligible for Area B AI Mentor'
                      : 'Templates & Resources Only (No AI)'}
                  </span>
                </div>

                <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                  {activeAreaATemplate.summary}
                </p>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#17324D] dark:text-white">
                    Recommended Structure Guide
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE] list-disc pl-4">
                    {activeAreaATemplate.structureSteps.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#367FB8] dark:text-[#5BA8E0] mb-1.5">
                    Annotated Example
                  </p>
                  <pre className="text-xs text-[#243B53] dark:text-[#EAF2FA] whitespace-pre-wrap font-sans leading-relaxed">
                    {activeAreaATemplate.annotatedExample}
                  </pre>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="p-4 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
                  <p className="text-xs font-bold text-[#17324D] dark:text-white">
                    Quality Self-Audit Checklist
                  </p>
                  <ul className="space-y-1.5 text-xs text-[#243B53] dark:text-[#CBDCEE] list-disc pl-4">
                    {activeAreaATemplate.checklist.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col gap-2">
                  <a
                    href={activeAreaATemplate.pdfUrl}
                    download
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#17324D] dark:bg-[#285F91] hover:opacity-90 text-white text-xs font-semibold transition-colors"
                  >
                    <FileDown className="w-4 h-4" />
                    {activeAreaATemplate.pdfLabel}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCreateFromAreaACategory(templateCategory)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-xs font-semibold text-[#17324D] dark:text-white hover:border-[#367FB8]"
                  >
                    <FilePlus2 className="w-4 h-4 text-[#367FB8] dark:text-[#5BA8E0]" />
                    Start Draft in Editor Below
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Student Document Draft Workspace */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#17324D] dark:text-white">
              Your Document Drafts & Editor
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setNewModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                New Document
              </button>
              <button
                type="button"
                onClick={() => setRightPanelOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] whitespace-nowrap shrink-0"
              >
                {rightPanelOpen ? (
                  <PanelRightClose className="w-3.5 h-3.5" />
                ) : (
                  <PanelRightOpen className="w-3.5 h-3.5" />
                )}
                <span>{rightPanelOpen ? 'Hide Guide' : 'Show Guide'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Document List */}
            <aside className="lg:col-span-3 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-4 space-y-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#71869A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={docSearch}
                  onChange={(e) => setDocSearch(e.target.value)}
                  placeholder="Filter documents..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#367FB8]"
                />
              </div>

              <div className="space-y-1.5 max-h-[520px] overflow-y-auto">
                {filteredDocs.length === 0 ? (
                  <p className="text-xs text-[#71869A] text-center py-6">
                    No matching documents.
                  </p>
                ) : (
                  filteredDocs.map((doc) => {
                    const selected = activeDoc?.id === doc.id;
                    return (
                      <div
                        key={doc.id}
                        className={`p-3 rounded-lg border transition-colors ${
                          selected
                            ? 'bg-[#E6F1FA]/80 dark:bg-[#285F91]/40 border-[#5BA8E0]'
                            : 'bg-[#F1F6FC]/50 dark:bg-[#132538] border-transparent hover:border-[#D2E2EF] dark:hover:border-[#26425E]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectDoc(doc.id)}
                          className="w-full text-left"
                        >
                          <p className="text-xs font-semibold text-[#17324D] dark:text-white truncate">
                            {doc.title}
                          </p>
                          <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7] mt-0.5">
                            {doc.docType} · {doc.wordCount}w
                          </p>
                        </button>
                        <div className="mt-2 flex items-center justify-between text-[11px]">
                          <span className="text-[#71869A] dark:text-[#98B0C7]">
                            {doc.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteDoc(doc.id)}
                            aria-label={`Delete ${doc.title}`}
                            className="text-[#71869A] hover:text-rose-600 p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Main Editor Workspace */}
            <section
              className={`${
                rightPanelOpen ? 'lg:col-span-5' : 'lg:col-span-9'
              } bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl overflow-hidden flex flex-col`}
            >
              {!activeDoc ? (
                <div className="p-8">
                  <EmptyState
                    icon={<FileText className="w-5 h-5" />}
                    title="No document selected"
                    description="Choose an existing draft on the left or create a structured academic document from a template."
                    actionLabel="Create from Template"
                    onAction={() => setNewModalOpen(true)}
                  />
                </div>
              ) : (
                <>
                  <div className="p-4 border-b border-[#D2E2EF] dark:border-[#26425E] space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label="Document title"
                      className="w-full text-base font-display font-bold text-[#17324D] dark:text-white bg-transparent focus:outline-none"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={editType}
                          onChange={(e) => setEditType(e.target.value)}
                          aria-label="Document type"
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
                        >
                          {DOCUMENT_TEMPLATES.map((t) => (
                            <option key={t.docType} value={t.docType}>
                              {t.docType}
                            </option>
                          ))}
                        </select>

                        <select
                          value={editStatus}
                          onChange={(e) =>
                            setEditStatus(e.target.value as DocumentStatus)
                          }
                          aria-label="Document status"
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
                        >
                          {(['Draft', 'In Review', 'Polished', 'Final'] as const).map(
                            (st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            )
                          )}
                        </select>

                        <span className="text-xs font-mono tabular-nums text-[#71869A] dark:text-[#98B0C7]">
                          {wordCount} words
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleExportMarkdown}
                          title="Export Markdown"
                          className="p-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE] hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => window.print()}
                          title="Print / Save PDF"
                          className="p-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE] hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleSaveCurrent}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17324D] dark:bg-[#367FB8] text-white text-xs font-semibold hover:opacity-90"
                        >
                          <Save className="w-3.5 h-3.5" />
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  </div>

                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={18}
                    placeholder="Begin writing your technical document, letter, email, or CV draft here..."
                    className="w-full p-5 text-sm leading-7 bg-white dark:bg-[#172C42] text-[#17324D] dark:text-[#EAF2FA] focus:outline-none resize-y min-h-[400px]"
                  />

                  <div className="px-4 py-3 border-t border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] flex flex-wrap items-center justify-between gap-3">
                    {aiSupportTypeForCurrentDoc === null ? (
                      <div className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
                        <Lock className="w-4 h-4 shrink-0" />
                        <span>
                          Engineering CVs use templates, PDF guides, and manual checklists only. AI mentoring is disabled for CVs.
                        </span>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-[#5E768D] dark:text-[#98B0C7]">
                          {editorDraftReadable
                            ? 'Ready for feedback? Open this draft in Area B Draft Mentor.'
                            : `Write at least ${requiredMinWords} words to enable Area B AI review.`}
                        </p>
                        <button
                          type="button"
                          disabled={!editorDraftReadable}
                          onClick={handleSendToDraftMentor}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-600 dark:disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Review Draft in Area B Mentor
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </section>

            {/* Right Academic Guidance Panel */}
            {rightPanelOpen && (
              <aside className="lg:col-span-4 bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl overflow-hidden">
                <div className="p-2 border-b border-[#D2E2EF] dark:border-[#26425E] grid grid-cols-3 gap-1 bg-[#F1F6FC] dark:bg-[#132538]">
                  {[
                    { id: 'structure', label: 'Structure', icon: BookMarked },
                    { id: 'vocabulary', label: 'Vocab & Cite', icon: FileText },
                    { id: 'checklist', label: 'Checklist', icon: ListChecks },
                  ].map((tab) => {
                    const Icon = tab.icon;
                    const active = guideTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setGuideTab(tab.id as typeof guideTab)}
                        className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white dark:bg-[#172C42] text-[#17324D] dark:text-white shadow-sm'
                            : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="p-4 space-y-5 max-h-[560px] overflow-y-auto">
                  {guideTab === 'structure' && (
                    <>
                      <div>
                        <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                          {activeTemplate.docType} Blueprint
                        </p>
                        <p className="text-xs text-[#5E768D] dark:text-[#98B0C7] mt-1 leading-relaxed">
                          {activeTemplate.summary}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE] mb-2">
                          Recommended Sections (click to insert)
                        </p>
                        <div className="space-y-1.5">
                          {activeTemplate.recommendedSections.map((sec) => (
                            <button
                              key={sec}
                              type="button"
                              onClick={() => insertSnippet(`## ${sec}\n`)}
                              className="w-full text-left px-3 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] text-xs text-[#243B53] dark:text-[#CBDCEE] transition-colors"
                            >
                              + {sec}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-[#D2E2EF] dark:border-[#26425E]">
                        <div>
                          <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                            Opening Guidance
                          </p>
                          <p className="text-xs text-[#5E768D] dark:text-[#98B0C7] mt-1 leading-relaxed">
                            {activeTemplate.introGuidance}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                            Closing Guidance
                          </p>
                          <p className="text-xs text-[#5E768D] dark:text-[#98B0C7] mt-1 leading-relaxed">
                            {activeTemplate.conclusionGuidance}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  {guideTab === 'vocabulary' && (
                    <>
                      <div className="space-y-4">
                        <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                          Academic Phrase Bank (click to insert)
                        </p>
                        {ACADEMIC_VOCABULARY_BANK.map((group) => (
                          <div key={group.category}>
                            <p className="text-[11px] font-semibold text-[#367FB8] dark:text-[#5BA8E0] mb-1.5">
                              {group.category}
                            </p>
                            <div className="space-y-1.5">
                              {group.phrases.map((phrase) => (
                                <button
                                  key={phrase}
                                  type="button"
                                  onClick={() => insertSnippet(phrase)}
                                  className="w-full text-left p-2.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] hover:border-[#367FB8] text-xs text-[#243B53] dark:text-[#CBDCEE] leading-relaxed"
                                >
                                  {phrase}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="pt-4 border-t border-[#D2E2EF] dark:border-[#26425E] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                            Reference Formatter (Verified Sources)
                          </p>
                          <div className="flex gap-1">
                            {(['IEEE', 'APA'] as const).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setCiteStyle(st)}
                                className={`px-2 py-0.5 text-[11px] rounded font-medium ${
                                  citeStyle === st
                                    ? 'bg-[#367FB8] text-white'
                                    : 'bg-[#F1F6FC] dark:bg-[#132538] text-[#5E768D] dark:text-[#CBDCEE]'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                        </div>

                        <input
                          type="text"
                          value={citeAuthor}
                          onChange={(e) => setCiteAuthor(e.target.value)}
                          placeholder="Author(s), e.g., J. Smith and K. Patel"
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
                        />
                        <input
                          type="text"
                          value={citeTitle}
                          onChange={(e) => setCiteTitle(e.target.value)}
                          placeholder="Exact paper or book title"
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
                        />
                        <div className="grid grid-cols-3 gap-2">
                          <input
                            type="text"
                            value={citeVenue}
                            onChange={(e) => setCiteVenue(e.target.value)}
                            placeholder="Journal / Conf."
                            className="col-span-2 px-2.5 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
                          />
                          <input
                            type="text"
                            value={citeYear}
                            onChange={(e) => setCiteYear(e.target.value)}
                            placeholder="Year"
                            className="px-2.5 py-1.5 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
                          />
                        </div>
                        <div className="p-2.5 rounded-lg bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-xs font-mono text-[#243B53] dark:text-[#CBDCEE]">
                          {formattedCitation}
                        </div>
                        <button
                          type="button"
                          onClick={() => insertSnippet(formattedCitation)}
                          className="w-full py-1.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                        >
                          Insert Formatted Reference
                        </button>
                      </div>
                    </>
                  )}

                  {guideTab === 'checklist' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                          Document Quality Checklist
                        </p>
                        <span className="text-xs font-mono tabular-nums text-[#367FB8] dark:text-[#5BA8E0]">
                          {
                            editChecklist.filter((i) =>
                              activeTemplate.checklist.includes(i)
                            ).length
                          }
                          /{activeTemplate.checklist.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {activeTemplate.checklist.map((item) => {
                          const checked = editChecklist.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleChecklistItem(item)}
                              className="w-full flex items-start gap-2.5 p-2.5 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] hover:bg-[#F1F6FC] dark:hover:bg-[#132538] text-left text-xs"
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
                  )}
                </div>
              </aside>
            )}
          </div>
        </div>
      )}

      {/* New Document Modal */}
      <Modal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        title="Create New Academic Document"
        subtitle="Start with a structured outline tailored to your document type"
      >
        <form onSubmit={handleCreateDocument} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1">
              Document Title
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Autonomous Battery Thermal Control — Capstone Report"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#132538] text-[#17324D] dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#243B53] dark:text-[#CBDCEE] mb-1.5">
              Document Type
            </label>
            <div className="grid sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
              {DOCUMENT_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.docType}
                  type="button"
                  onClick={() => setNewType(tpl.docType)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    newType === tpl.docType
                      ? 'border-[#367FB8] bg-[#E6F1FA] dark:bg-[#285F91]/40 dark:border-[#5BA8E0]'
                      : 'border-[#D2E2EF] dark:border-[#26425E] hover:bg-[#F1F6FC] dark:hover:bg-[#132538]'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#17324D] dark:text-white">
                    {tpl.docType}
                  </p>
                  <p className="text-[11px] text-[#71869A] dark:text-[#98B0C7] mt-0.5 line-clamp-2">
                    {tpl.summary}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#D2E2EF] dark:border-[#26425E]">
            <button
              type="button"
              onClick={() => setNewModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#243B53] dark:text-[#CBDCEE]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white text-xs font-semibold"
            >
              Create from Template
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
