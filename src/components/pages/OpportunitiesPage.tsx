import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Info,
  Plus,
  Search,
} from 'lucide-react';
import { SAMPLE_OPPORTUNITIES } from '../../data/sampleData';
import { GlobalOpportunity, OpportunityCategory } from '../../types/elevate';
import { EmptyState, Modal } from '../ui/CommonUI';

const CATEGORIES: ('All' | OpportunityCategory)[] = [
  'All',
  'International Internships',
  'Research Internships',
  'Erasmus+ Opportunities',
  'Student Exchange Programs',
  'Scholarships',
  'Summer Schools',
  'International Competitions',
  'Graduate Programs',
];

const DEADLINE_FILTERS = [
  { id: 'all', label: 'All Deadlines' },
  { id: 'early', label: 'Due Through Jan 2027' },
  { id: 'mid', label: 'Feb – Mar 2027 Cycles' },
  { id: 'late', label: 'Apr 2027 & Later' },
] as const;

type DeadlineFilterId = (typeof DEADLINE_FILTERS)[number]['id'];

interface OpportunitiesPageProps {
  savedIds: string[];
  trackedOpportunityIds: string[];
  onToggleSave: (opp: GlobalOpportunity) => Promise<void>;
  onAddToTracker: (opp: GlobalOpportunity) => Promise<void>;
  onStartMotivationDraft: (opp: GlobalOpportunity) => Promise<void>;
  onOpenTracker?: () => void;
}

export function OpportunitiesPage({
  savedIds,
  trackedOpportunityIds,
  onToggleSave,
  onAddToTracker,
  onStartMotivationDraft,
  onOpenTracker,
}: OpportunitiesPageProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | OpportunityCategory>('All');
  const [countryFilter, setCountryFilter] = useState('All');
  const [fieldFilter, setFieldFilter] = useState('All');
  const [deadlineFilter, setDeadlineFilter] = useState<DeadlineFilterId>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<GlobalOpportunity | null>(null);

  const countryOptions = useMemo(
    () => ['All', ...Array.from(new Set(SAMPLE_OPPORTUNITIES.map((o) => o.country)))],
    []
  );

  const fieldOptions = useMemo(
    () => ['All', ...Array.from(new Set(SAMPLE_OPPORTUNITIES.map((o) => o.field)))],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SAMPLE_OPPORTUNITIES.filter((o) => {
      if (category !== 'All' && o.category !== category) return false;
      if (countryFilter !== 'All' && o.country !== countryFilter) return false;
      if (fieldFilter !== 'All' && o.field !== fieldFilter) return false;
      if (deadlineFilter === 'early' && o.deadline > '2027-01-31') return false;
      if (
        deadlineFilter === 'mid' &&
        (o.deadline < '2027-02-01' || o.deadline > '2027-03-31')
      ) {
        return false;
      }
      if (deadlineFilter === 'late' && o.deadline < '2027-04-01') return false;
      if (savedOnly && !savedIds.includes(o.id)) return false;
      if (!q) return true;
      return (
        o.title.toLowerCase().includes(q) ||
        o.organization.toLowerCase().includes(q) ||
        o.country.toLowerCase().includes(q) ||
        o.field.toLowerCase().includes(q) ||
        o.summary.toLowerCase().includes(q)
      );
    });
  }, [
    search,
    category,
    countryFilter,
    fieldFilter,
    deadlineFilter,
    savedOnly,
    savedIds,
  ]);

  const resetFilters = () => {
    setSearch('');
    setCategory('All');
    setCountryFilter('All');
    setFieldFilter('All');
    setDeadlineFilter('all');
    setSavedOnly(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#17324D] dark:text-white">
            Global Opportunities Discovery
          </h1>
          <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
            Filter engineering internships, scholarships, exchange programs, and competitions by country, field, type, and deadline
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenTracker && (
            <button
              type="button"
              onClick={onOpenTracker}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-white dark:bg-[#172C42] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#1E3650] whitespace-nowrap shrink-0"
            >
              Opportunity Tracker
            </button>
          )}
          <button
            type="button"
            onClick={() => setSavedOnly((s) => !s)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              savedOnly
                ? 'bg-[#367FB8] border-[#367FB8] text-white'
                : 'bg-white dark:bg-[#172C42] border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            Saved ({savedIds.length})
          </button>
        </div>
      </div>

      {/* Clear Verification & Sample Notice */}
      <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
        <Info className="w-4 h-4 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Sample Opportunity Directory — Live Verification Required:</strong>{' '}
          Live external program feeds are not connected in this demonstration workspace. Dates, funding figures, and eligibility requirements shown below are sample references only—always verify official terms directly on each organization&rsquo;s portal before applying.
        </p>
      </div>

      {/* Search + Country / Field / Deadline / Type Filters */}
      <div className="bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] rounded-xl p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#71869A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search program or host..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
            />
          </div>

          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filter by country"
            className="px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
          >
            {countryOptions.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Countries / Regions' : c}
              </option>
            ))}
          </select>

          <select
            value={fieldFilter}
            onChange={(e) => setFieldFilter(e.target.value)}
            aria-label="Filter by engineering field"
            className="px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
          >
            {fieldOptions.map((f) => (
              <option key={f} value={f}>
                {f === 'All' ? 'All Engineering Fields' : f}
              </option>
            ))}
          </select>

          <select
            value={deadlineFilter}
            onChange={(e) => setDeadlineFilter(e.target.value as DeadlineFilterId)}
            aria-label="Filter by deadline window"
            className="px-3 py-2 text-xs rounded-lg border border-[#D2E2EF] dark:border-[#26425E] bg-[#F1F6FC] dark:bg-[#132538] text-[#17324D] dark:text-white"
          >
            {DEADLINE_FILTERS.map((df) => (
              <option key={df.id} value={df.id}>
                {df.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#367FB8] text-white'
                  : 'bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E] text-[#243B53] dark:text-[#CBDCEE] hover:border-[#367FB8]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Opportunities Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<Globe className="w-5 h-5" />}
          title="No matching sample listings"
          description="Adjust your country, field, deadline, or category filters to view opportunities."
          actionLabel="Reset All Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((opp) => {
            const isSaved = savedIds.includes(opp.id);
            const isTracked = trackedOpportunityIds.includes(opp.id);
            return (
              <div
                key={opp.id}
                className="p-5 rounded-xl bg-white dark:bg-[#172C42] border border-[#D2E2EF] dark:border-[#26425E] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[11px] font-bold text-[#367FB8] dark:text-[#5BA8E0]">
                      {opp.category} · Sample Listing
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleSave(opp)}
                      aria-label={
                        isSaved ? 'Remove bookmark' : 'Bookmark opportunity'
                      }
                      className={`p-1 rounded-md transition-colors ${
                        isSaved
                          ? 'text-[#367FB8] dark:text-[#5BA8E0]'
                          : 'text-[#71869A] hover:text-[#17324D] dark:hover:text-white'
                      }`}
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>

                  <h2 className="text-sm font-bold text-[#17324D] dark:text-white mt-1.5 leading-snug">
                    {opp.title}
                  </h2>
                  <p className="text-xs text-[#71869A] dark:text-[#98B0C7] mt-1">
                    {opp.organization} · {opp.country}
                  </p>
                  <p className="text-[11px] font-medium text-[#5E768D] dark:text-[#98B0C7] mt-1">
                    Field: {opp.field}
                  </p>
                  <p className="text-xs text-[#243B53] dark:text-[#CBDCEE] mt-3 leading-relaxed line-clamp-3">
                    {opp.summary}
                  </p>
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 mt-2.5 leading-snug">
                    {opp.verificationNote}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#D2E2EF] dark:border-[#26425E] space-y-3">
                  <div className="flex items-center justify-between text-[11px] text-[#71869A] dark:text-[#98B0C7]">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Calendar className="w-3.5 h-3.5" />
                      Ref. Deadline {opp.deadline}
                    </span>
                    <span>{opp.duration}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOpp(opp)}
                      className="flex-1 py-2 px-3 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] text-xs font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                    >
                      Details & Links
                    </button>
                    <button
                      type="button"
                      disabled={isTracked}
                      onClick={() => onAddToTracker(opp)}
                      className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 ${
                        isTracked
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-[#367FB8] hover:bg-[#285F91] text-white'
                      }`}
                    >
                      {isTracked ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Tracked
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          Track
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Opportunity Detail Modal */}
      <Modal
        open={Boolean(selectedOpp)}
        onClose={() => setSelectedOpp(null)}
        title={selectedOpp?.title || ''}
        subtitle={
          selectedOpp
            ? `${selectedOpp.organization} · ${selectedOpp.country} · ${selectedOpp.field}`
            : ''
        }
        maxWidth="lg"
      >
        {selectedOpp && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200">
              {selectedOpp.verificationNote}
            </div>

            <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#F1F6FC] dark:bg-[#132538] border border-[#D2E2EF] dark:border-[#26425E]">
              <div>
                <p className="text-[#71869A] dark:text-[#98B0C7]">
                  Funding & Benefits (Sample)
                </p>
                <p className="font-semibold text-[#17324D] dark:text-white mt-0.5">
                  {selectedOpp.funding}
                </p>
              </div>
              <div>
                <p className="text-[#71869A] dark:text-[#98B0C7]">
                  Reference Deadline & Duration
                </p>
                <p className="font-semibold font-mono tabular-nums text-[#17324D] dark:text-white mt-0.5">
                  {selectedOpp.deadline} · {selectedOpp.duration}
                </p>
              </div>
            </div>

            <div>
              <p className="font-bold text-[#17324D] dark:text-white mb-1">
                Eligibility Overview
              </p>
              <p className="text-[#243B53] dark:text-[#CBDCEE] leading-relaxed">
                {selectedOpp.eligibility}
              </p>
            </div>

            <div>
              <p className="font-bold text-[#17324D] dark:text-white mb-1.5">
                Typical Application Dossier Checklist
              </p>
              <ul className="space-y-1.5">
                {selectedOpp.requiredDocs.map((docName) => (
                  <li
                    key={docName}
                    className="flex items-center gap-2 text-[#243B53] dark:text-[#CBDCEE]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#367FB8] dark:text-[#5BA8E0] shrink-0" />
                    <span>{docName}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#D2E2EF] dark:border-[#26425E] flex flex-wrap justify-between gap-2">
              {selectedOpp.officialUrl && (
                <a
                  href={selectedOpp.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] font-semibold text-[#367FB8] dark:text-[#5BA8E0] hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Official Portal
                </a>
              )}

              <div className="flex flex-wrap gap-2 ml-auto">
                <button
                  type="button"
                  onClick={async () => {
                    await onStartMotivationDraft(selectedOpp);
                    setSelectedOpp(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D2E2EF] dark:border-[#26425E] font-semibold text-[#17324D] dark:text-white hover:bg-[#F1F6FC] dark:hover:bg-[#132538]"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Create Motivation Outline in Writing Lab
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await onAddToTracker(selectedOpp);
                    setSelectedOpp(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#367FB8] hover:bg-[#285F91] text-white font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add to Tracker
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
