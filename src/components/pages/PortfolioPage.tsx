import React, { useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  Code2,
  Download,
  Eye,
  FolderGit2,
  Globe,
  Pencil,
  Plus,
  Printer,
  Share2,
  Trash2,
} from 'lucide-react';
import { PortfolioEntry, PortfolioItemKind, StudentProfile } from '../../types/elevate';
import { EmptyState, Modal } from '../ui/CommonUI';

const KIND_LABELS: { kind: PortfolioItemKind; label: string }[] = [
  { kind: 'project', label: 'Academic Projects' },
  { kind: 'internship', label: 'Internships' },
  { kind: 'experience', label: 'Professional Experiences' },
  { kind: 'skill', label: 'Technical Skills' },
  { kind: 'certification', label: 'Certifications' },
  { kind: 'achievement', label: 'Achievements' },
  { kind: 'language', label: 'Languages' },
];

interface PortfolioPageProps {
  profile: StudentProfile;
  entries: PortfolioEntry[];
  onSaveProfile: (updated: StudentProfile) => Promise<void>;
  onSaveEntry: (entry: PortfolioEntry, isNew: boolean) => Promise<void>;
  onDeleteEntry: (id: string) => Promise<void>;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

export function PortfolioPage({
  profile,
  entries,
  onSaveProfile,
  onSaveEntry,
  onDeleteEntry,
  onNotify,
}: PortfolioPageProps) {
  const [previewMode, setPreviewMode] = useState(false);
  const [filterKind, setFilterKind] = useState<'all' | PortfolioItemKind>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [headerModalOpen, setHeaderModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PortfolioEntry | null>(null);

  // Entry form
  const [kind, setKind] = useState<PortfolioItemKind>('project');
  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [period, setPeriod] = useState('');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [link, setLink] = useState('');

  // Profile header edit form
  const [headline, setHeadline] = useState(
    profile.headline || `${profile.specialization || 'Engineering'} Student at ${profile.university || 'University'}`
  );
  const [bio, setBio] = useState(
    profile.bio || 'Focused on rigorous engineering design, technical writing, and applied research.'
  );
  const [location, setLocation] = useState(profile.location || '');
  const [github, setGithub] = useState(profile.github || '');
  const [linkedin, setLinkedin] = useState(profile.linkedin || '');

  const openCreateModal = (defaultKind: PortfolioItemKind = 'project') => {
    setEditingEntry(null);
    setKind(defaultKind);
    setTitle('');
    setOrganization('');
    setPeriod('');
    setDescription('');
    setTagsText('');
    setLink('');
    setModalOpen(true);
  };

  const openEditModal = (item: PortfolioEntry) => {
    setEditingEntry(item);
    setKind(item.kind);
    setTitle(item.title);
    setOrganization(item.organization);
    setPeriod(item.period);
    setDescription(item.description);
    setTagsText((item.tags || []).join(', '));
    setLink(item.link || '');
    setModalOpen(true);
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const now = new Date().toISOString();
    const payload: PortfolioEntry = {
      id: editingEntry ? editingEntry.id : `port-${Date.now()}`,
      ownerId: profile.uid,
      kind,
      title: title.trim(),
      organization: organization.trim(),
      period: period.trim(),
      description: description.trim(),
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 12),
      link: link.trim(),
      createdAt: editingEntry ? editingEntry.createdAt : now,
      updatedAt: now,
    };
    await onSaveEntry(payload, !editingEntry);
    setModalOpen(false);
    onNotify('Portfolio updated', `"${payload.title}" saved to your portfolio.`, 'success');
  };

  const handleSaveHeader = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSaveProfile({
      ...profile,
      headline: headline.trim(),
      bio: bio.trim(),
      location: location.trim(),
      github: github.trim(),
      linkedin: linkedin.trim(),
    });
    setHeaderModalOpen(false);
    onNotify('Portfolio header updated', 'Saved headline, bio, and links.', 'success');
  };

  const handleExportJson = () => {
    const data = {
      student: {
        fullName: profile.fullName,
        university: profile.university,
        specialization: profile.specialization,
        academicYear: profile.academicYear,
        headline,
        bio,
        location,
        github,
        linkedin,
      },
      entries,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-portfolio.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Portfolio exported', 'Downloaded structured portfolio JSON.', 'success');
  };

  const handleCopyShareSummary = async () => {
    const summary = [
      `${profile.fullName} — ${headline}`,
      `${profile.university} | ${profile.specialization}`,
      '',
      bio,
      '',
      ...entries.map((e) => `• [${e.kind.toUpperCase()}] ${e.title} (${e.organization}${e.period ? `, ${e.period}` : ''}): ${e.description}`),
    ].join('\n');
    await navigator.clipboard.writeText(summary);
    onNotify('Portfolio summary copied', 'Ready to paste into an email, application, or LinkedIn message.', 'success');
  };

  const visibleEntries = useMemo(() => {
    if (filterKind === 'all') return entries;
    return entries.filter((e) => e.kind === filterKind);
  }, [entries, filterKind]);

  const iconForKind = (k: PortfolioItemKind) => {
    if (k === 'project') return FolderGit2;
    if (k === 'internship' || k === 'experience') return Briefcase;
    if (k === 'skill') return Code2;
    if (k === 'language') return Globe;
    return Award;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Personal Engineering Portfolio
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Curate your projects, internships, certifications, skills, and languages for applications
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-semibold ${
              previewMode
                ? 'bg-slate-900 dark:bg-blue-700 text-white border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {previewMode ? 'Back to Edit Mode' : 'Preview Portfolio'}
          </button>
          <button
            type="button"
            onClick={handleCopyShareSummary}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <Share2 className="w-3.5 h-3.5" />
            Share Text
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / PDF
          </button>
          {!previewMode && (
            <button
              type="button"
              onClick={() => openCreateModal('project')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Entry
            </button>
          )}
        </div>
      </div>

      {/* Portfolio Profile Banner */}
      <section className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
              {profile.fullName}
            </h2>
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mt-1">
              {headline}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {profile.university || 'Engineering University'} · {profile.academicYear || 'Student'}
              {location ? ` · ${location}` : ''}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 leading-relaxed">
              {bio}
            </p>
            {(github || linkedin) && (
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                {github && <span>GitHub: {github}</span>}
                {linkedin && <span>LinkedIn: {linkedin}</span>}
              </div>
            )}
          </div>

          {!previewMode && (
            <button
              type="button"
              onClick={() => setHeaderModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 no-print"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Header
            </button>
          )}
        </div>
      </section>

      {/* Filter Tabs */}
      {!previewMode && (
        <div className="flex flex-wrap gap-1.5 no-print">
          <button
            type="button"
            onClick={() => setFilterKind('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filterKind === 'all'
                ? 'bg-slate-900 dark:bg-blue-700 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            All ({entries.length})
          </button>
          {KIND_LABELS.map((k) => {
            const count = entries.filter((e) => e.kind === k.kind).length;
            return (
              <button
                key={k.kind}
                type="button"
                onClick={() => setFilterKind(k.kind)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  filterKind === k.kind
                    ? 'bg-slate-900 dark:bg-blue-700 text-white'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {k.label} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Entries */}
      {visibleEntries.length === 0 ? (
        <EmptyState
          icon={<FolderGit2 className="w-5 h-5" />}
          title="No portfolio entries in this category"
          description="Document your engineering projects, internships, certifications, or technical skills."
          actionLabel="Add Portfolio Entry"
          onAction={() => openCreateModal(filterKind === 'all' ? 'project' : filterKind)}
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {visibleEntries.map((item) => {
            const Icon = iconForKind(item.kind);
            return (
              <div
                key={item.id}
                className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-[11px] font-semibold text-blue-700 dark:text-blue-400">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.kind.toUpperCase()}</span>
                      {item.period && (
                        <span className="text-slate-400 font-normal">· {item.period}</span>
                      )}
                    </div>

                    {!previewMode && (
                      <div className="flex items-center gap-1 no-print">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          aria-label={`Edit ${item.title}`}
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-white"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(item.id)}
                          aria-label={`Delete ${item.title}`}
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-2">
                    {item.title}
                  </h3>
                  {item.organization && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.organization}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {item.tags.length > 0 && (
                  <p className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                    {item.tags.join(' · ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Entry Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEntry ? 'Edit Portfolio Entry' : 'Add Portfolio Entry'}
      >
        <form onSubmit={handleSaveEntry} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                value={kind}
                onChange={(e) => setKind(e.target.value as PortfolioItemKind)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {KIND_LABELS.map((k) => (
                  <option key={k.kind} value={k.kind}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Period / Level</label>
              <input
                type="text"
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                placeholder="e.g., Summer 2026 / C1"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Autonomous Solar MPPT Controller"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Organization / Lab / Stack</label>
            <input
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="e.g., Power Electronics Lab"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Description & Verified Impact</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Keywords / Tools (comma-separated)</label>
            <input
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="e.g., C++, STM32, Simulink"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              Save Entry
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Header Modal */}
      <Modal
        open={headerModalOpen}
        onClose={() => setHeaderModalOpen(false)}
        title="Edit Portfolio Profile Header"
      >
        <form onSubmit={handleSaveHeader} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Headline</label>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Short Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, Country"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">GitHub URL</label>
              <input
                type="text"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="github.com/username"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">LinkedIn URL</label>
            <input
              type="text"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="linkedin.com/in/username"
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setHeaderModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              Save Header
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
