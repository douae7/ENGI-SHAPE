import React, { useMemo, useState } from 'react';
import {
  CalendarClock,
  Kanban,
  List,
  Plus,
  Trash2,
} from 'lucide-react';
import { ApplicationStatus, OpportunityApplication } from '../../types/elevate';
import { EmptyState, Modal } from '../ui/CommonUI';

const STATUSES: ApplicationStatus[] = [
  'Interested',
  'Preparing',
  'Applied',
  'Under Review',
  'Interview',
  'Accepted',
  'Rejected',
];

interface TrackerPageProps {
  applications: OpportunityApplication[];
  ownerId: string;
  onSaveApplication: (app: OpportunityApplication, isNew: boolean) => Promise<void>;
  onDeleteApplication: (id: string) => Promise<void>;
  onNotify: (title: string, description: string, variant: 'success' | 'error' | 'info' | 'warning') => void;
}

export function TrackerPage({
  applications,
  ownerId,
  onSaveApplication,
  onDeleteApplication,
  onNotify,
}: TrackerPageProps) {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<OpportunityApplication | null>(null);

  // Form state
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [applicationType, setApplicationType] = useState('International Internship');
  const [deadline, setDeadline] = useState('');
  const [appliedDate, setAppliedDate] = useState('');
  const [requiredDocsText, setRequiredDocsText] = useState('CV, Cover Letter, Transcripts');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('Preparing');

  const openCreateModal = () => {
    setEditingApp(null);
    setCompany('');
    setPosition('');
    setApplicationType('International Internship');
    setDeadline('');
    setAppliedDate('');
    setRequiredDocsText('CV, Cover Letter, Transcripts');
    setNotes('');
    setStatus('Preparing');
    setModalOpen(true);
  };

  const openEditModal = (app: OpportunityApplication) => {
    setEditingApp(app);
    setCompany(app.company);
    setPosition(app.position);
    setApplicationType(app.applicationType);
    setDeadline(app.deadline);
    setAppliedDate(app.appliedDate);
    setRequiredDocsText((app.requiredDocs || []).join(', '));
    setNotes(app.notes);
    setStatus(app.status);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !position.trim()) return;
    const now = new Date().toISOString();
    const docsList = requiredDocsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload: OpportunityApplication = {
      id: editingApp ? editingApp.id : `app-${Date.now()}`,
      ownerId,
      company: company.trim(),
      position: position.trim(),
      applicationType,
      deadline,
      appliedDate,
      requiredDocs: docsList,
      notes,
      status,
      opportunityId: editingApp?.opportunityId || '',
      createdAt: editingApp ? editingApp.createdAt : now,
      updatedAt: now,
    };

    await onSaveApplication(payload, !editingApp);
    setModalOpen(false);
    onNotify(
      editingApp ? 'Application updated' : 'Application added',
      `${payload.company} — ${payload.position}`,
      'success'
    );
  };

  const handleStatusChange = async (app: OpportunityApplication, nextStatus: ApplicationStatus) => {
    await onSaveApplication(
      {
        ...app,
        status: nextStatus,
        appliedDate: nextStatus === 'Applied' && !app.appliedDate ? new Date().toISOString().slice(0, 10) : app.appliedDate,
        updatedAt: new Date().toISOString(),
      },
      false
    );
    onNotify('Status updated', `${app.company} moved to ${nextStatus}.`, 'info');
  };

  const stats = useMemo(() => {
    const total = applications.length;
    const active = applications.filter((a) => !['Accepted', 'Rejected'].includes(a.status)).length;
    const interviews = applications.filter((a) => a.status === 'Interview').length;
    const accepted = applications.filter((a) => a.status === 'Accepted').length;
    return { total, active, interviews, accepted };
  }, [applications]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-950 dark:text-white">
            Opportunity Tracker
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Manage internship, exchange, scholarship, and graduate applications from preparation to offer
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List
            </button>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Application
          </button>
        </div>
      </div>

      {/* Progress Statistics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Tracked', val: stats.total },
          { label: 'Active Pipeline', val: stats.active },
          { label: 'Interviews', val: stats.interviews },
          { label: 'Offers / Accepted', val: stats.accepted },
        ].map((s) => (
          <div
            key={s.label}
            className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{s.label}</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
              {s.val}
            </p>
          </div>
        ))}
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={<Kanban className="w-5 h-5" />}
          title="No applications tracked yet"
          description="Add your target internships, Erasmus+ fellowships, or graduate positions to monitor deadlines and required documents."
          actionLabel="Add First Application"
          onAction={openCreateModal}
        />
      ) : viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUSES.map((colStatus) => {
            const colItems = applications.filter((a) => a.status === colStatus);
            return (
              <div
                key={colStatus}
                className="w-72 shrink-0 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-3 space-y-3"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    {colStatus}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {colItems.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colItems.map((app) => (
                    <div
                      key={app.id}
                      className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => openEditModal(app)}
                        className="w-full text-left"
                      >
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {app.company}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                          {app.position}
                        </p>
                      </button>

                      {app.deadline && (
                        <p className="text-[11px] font-mono tabular-nums text-amber-700 dark:text-amber-400 flex items-center gap-1">
                          <CalendarClock className="w-3 h-3" />
                          Due {app.deadline}
                        </p>
                      )}

                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app, e.target.value as ApplicationStatus)}
                          aria-label={`Change status for ${app.company}`}
                          className="text-[11px] px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => onDeleteApplication(app.id)}
                          aria-label={`Delete ${app.company}`}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-3 px-4 font-semibold">Institution / Company</th>
                <th className="py-3 px-4 font-semibold">Position / Program</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Deadline</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {applications.map((app) => (
                <tr key={app.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                    {app.company}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{app.position}</td>
                  <td className="py-3 px-4 text-slate-500">{app.applicationType}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {app.deadline || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusChange(app, e.target.value as ApplicationStatus)}
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(app)}
                      className="text-blue-700 dark:text-blue-400 font-semibold hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteApplication(app.id)}
                      className="text-rose-600 font-semibold hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Application Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingApp ? 'Edit Application' : 'Add Opportunity Application'}
        maxWidth="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Company or Institution</label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g., CERN / Airbus / TU Munich"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Position or Program</label>
              <input
                type="text"
                required
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="e.g., Embedded Systems Intern"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">Application Type</label>
              <select
                value={applicationType}
                onChange={(e) => setApplicationType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                <option>International Internship</option>
                <option>Research Internship</option>
                <option>Erasmus+ / Exchange</option>
                <option>Scholarship</option>
                <option>Graduate Role</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Deadline</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Required Documents (comma-separated)
            </label>
            <input
              type="text"
              value={requiredDocsText}
              onChange={(e) => setRequiredDocsText(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Notes & Next Steps</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full p-3 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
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
              {editingApp ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
