import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { Lead, LeadStatus, LeadPriority } from '../types';
import { LeadScoreBadge } from '../components/leads/LeadScoreBadge';
import { AIMessageModal } from '../components/leads/AIMessageModal';
import { ImportCsvModal } from '../components/modals/ImportCsvModal';
import {
  Search,
  Filter,
  Download,
  UploadCloud,
  Plus,
  Trash2,
  UserCheck,
  Sparkles,
  ArrowUpDown,
  Send,
  MoreHorizontal,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
  Phone,
  Mail,
  Building2,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const LeadsPage: React.FC = () => {
  const { addToast, openQuickAdd, globalRefreshTrigger, triggerRefresh } = useCRM();
  const { user, isManager } = useAuth();
  const navigate = useNavigate();

  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sourceFilter, setSourceFilter] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('');
  const [assignedFilter, setAssignedFilter] = useState<string>('');
  const [minScoreFilter, setMinScoreFilter] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('aiScore.score');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkActionType, setBulkActionType] = useState<string>('');

  // Modals
  const [activeMessageLead, setActiveMessageLead] = useState<Lead | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  useEffect(() => {
    fetchLeads();
  }, [
    page,
    search,
    statusFilter,
    sourceFilter,
    priorityFilter,
    assignedFilter,
    minScoreFilter,
    sortBy,
    sortOrder,
    globalRefreshTrigger
  ]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await api.getLeads({
        search,
        status: statusFilter,
        source: sourceFilter,
        priority: priorityFilter,
        assignedTo: assignedFilter,
        minScore: minScoreFilter > 0 ? minScoreFilter : undefined,
        sortBy,
        sortOrder,
        page,
        limit: 15
      });

      setLeads(res.leads);
      setTotal(res.total);
      setTotalPages(res.totalPages);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to load leads', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(leads.map(l => l.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleBulkAssign = async (repId: string, repName: string) => {
    if (selectedIds.length === 0) return;
    try {
      await api.bulkAction({
        action: 'assign',
        leadIds: selectedIds,
        assignedToId: repId,
        assignedToName: repName
      });
      addToast({
        type: 'success',
        title: 'Bulk Assignment Complete',
        message: `Assigned ${selectedIds.length} leads to ${repName}.`
      });
      setSelectedIds([]);
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Bulk action failed', message: err.message });
    }
  };

  const handleBulkStatusChange = async (status: LeadStatus) => {
    if (selectedIds.length === 0) return;
    try {
      await api.bulkAction({
        action: 'status',
        leadIds: selectedIds,
        status
      });
      addToast({
        type: 'success',
        title: 'Bulk Stage Update',
        message: `Updated ${selectedIds.length} leads to ${status}.`
      });
      setSelectedIds([]);
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Bulk update failed', message: err.message });
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to delete ${selectedIds.length} selected leads?`)) return;

    try {
      await api.bulkAction({
        action: 'delete',
        leadIds: selectedIds
      });
      addToast({
        type: 'success',
        title: 'Leads Deleted',
        message: `Removed ${selectedIds.length} leads from CRM.`
      });
      setSelectedIds([]);
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Bulk delete failed', message: err.message });
    }
  };

  const handleExportCsv = () => {
    window.location.href = '/api/leads/export';
    addToast({
      type: 'info',
      title: 'Exporting Leads',
      message: 'Downloading lead database in CSV format.'
    });
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setSourceFilter('');
    setPriorityFilter('');
    setAssignedFilter('');
    setMinScoreFilter(0);
    setSortBy('aiScore.score');
    setSortOrder('desc');
    setPage(1);
  };

  const hasActiveFilters =
    search || statusFilter || sourceFilter || priorityFilter || assignedFilter || minScoreFilter > 0;

  return (
    <div className="space-y-6">
      {/* Header with Title & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Leads Directory
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {total} Total
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage, triage, score, and engage B2B accounts across all sales channels
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Data Mode Action Pill */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            {total > 0 ? (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm('Are you sure you want to clear all dummy sample data? This gives you a clean CRM for real customer entries.')) {
                    try {
                      await api.clearDatabase();
                      addToast({ type: 'success', title: 'Real Data Workspace Ready', message: 'All dummy sample leads removed.' });
                      triggerRefresh();
                    } catch (e: any) {
                      addToast({ type: 'error', title: 'Action Failed', message: e.message });
                    }
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-[11px] font-semibold flex items-center gap-1 transition-all border border-slate-200 dark:border-slate-700"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear Dummy Data</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await api.resetDemoDatabase();
                    addToast({ type: 'success', title: 'Sample Data Loaded', message: 'Loaded 55+ qualified enterprise demo leads.' });
                    triggerRefresh();
                  } catch (e: any) {
                    addToast({ type: 'error', title: 'Action Failed', message: e.message });
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold flex items-center gap-1 transition-all border border-slate-200 dark:border-slate-700"
              >
                <Sparkles className="w-3 h-3" />
                <span>Load Sample Template</span>
              </button>
            )}
          </div>

          <button
            onClick={() => setIsImportModalOpen(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5 text-indigo-500" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export</span>
          </button>

          <button
            onClick={() => openQuickAdd('lead')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Real Lead</span>
          </button>
        </div>
      </div>

      {/* Search, Filter Bar & Sorting */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, company, email, or job title..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Filter Pill Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <select
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden shrink-0"
            >
              <option value="">All Stages</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Proposal">Proposal</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
            </select>

            <select
              value={priorityFilter}
              onChange={e => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden shrink-0"
            >
              <option value="">All Priorities</option>
              <option value="CRITICAL">Critical (85+)</option>
              <option value="HIGH">High (65+)</option>
              <option value="MEDIUM">Medium (40+)</option>
              <option value="LOW">Low (&lt;40)</option>
            </select>

            <button
              onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
              className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0 ${
                filterDrawerOpen || minScoreFilter > 0 || sourceFilter
                  ? 'bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>More Filters</span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
              )}
            </button>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-2 py-1"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Expandable Advanced Filters Drawer */}
        <AnimatePresence>
          {filterDrawerOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="pt-3 border-t border-slate-100 dark:border-slate-800 overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pb-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                    Acquisition Channel
                  </label>
                  <select
                    value={sourceFilter}
                    onChange={e => setSourceFilter(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  >
                    <option value="">All Sources</option>
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Website">Website</option>
                    <option value="Referral">Referral</option>
                    <option value="Cold Outreach">Cold Outreach</option>
                    <option value="Event">Event</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                    Minimum AI Score: <span className="font-bold text-indigo-600">{minScoreFilter}</span>
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="90"
                    step="10"
                    value={minScoreFilter}
                    onChange={e => setMinScoreFilter(Number(e.target.value))}
                    className="w-full accent-indigo-600 mt-1.5"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                    Sort By
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={sortBy}
                      onChange={e => setSortBy(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                    >
                      <option value="aiScore.score">AI Score</option>
                      <option value="estimatedDealValue">Deal Value</option>
                      <option value="createdAt">Creation Date</option>
                      <option value="fullName">Lead Name</option>
                    </select>
                    <button
                      onClick={() => setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'))}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 hover:bg-slate-100"
                    >
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bulk Action Banner (when rows selected) */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-2xl bg-indigo-600 text-white flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-indigo-600/20"
          >
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center font-bold">
                {selectedIds.length}
              </span>
              <span>leads selected for bulk operation</span>
            </div>

            <div className="flex items-center gap-2">
              <select
                onChange={e => {
                  if (e.target.value) {
                    const [id, name] = e.target.value.split('|');
                    handleBulkAssign(id, name);
                  }
                }}
                defaultValue=""
                className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-semibold outline-hidden"
              >
                <option value="" disabled>
                  Assign to Rep...
                </option>
                <option value="user-admin|Eleanor Vance">Eleanor Vance</option>
                <option value="user-manager|Marcus Chen">Marcus Chen</option>
                <option value="user-sales|Sarah Jenkins">Sarah Jenkins</option>
              </select>

              <select
                onChange={e => {
                  if (e.target.value) {
                    handleBulkStatusChange(e.target.value as LeadStatus);
                  }
                }}
                defaultValue=""
                className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-semibold outline-hidden"
              >
                <option value="" disabled>
                  Change Stage...
                </option>
                <option value="Qualified">Mark Qualified</option>
                <option value="Proposal">Move to Proposal</option>
                <option value="Negotiation">Move to Negotiation</option>
                <option value="Won">Mark Closed Won</option>
              </select>

              <button
                onClick={handleBulkDelete}
                className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>

              <button
                onClick={() => setSelectedIds([])}
                className="p-1.5 text-white/80 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Leads Table */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === leads.length && leads.length > 0}
                    className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                </th>
                <th className="py-3 px-4">Lead Contact & Company</th>
                <th className="py-3 px-4">AI Score & Priority</th>
                <th className="py-3 px-4">Stage</th>
                <th className="py-3 px-4">Deal Value</th>
                <th className="py-3 px-4">Channel</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 text-center text-slate-400">
                    {hasActiveFilters ? (
                      <div className="space-y-2 max-w-sm mx-auto">
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                          No leads match your filter criteria
                        </p>
                        <p className="text-xs text-slate-400">Try adjusting your filters or search keywords.</p>
                        <button
                          onClick={clearFilters}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs mt-2"
                        >
                          Reset All Filters
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3 max-w-md mx-auto">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 mx-auto flex items-center justify-center">
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div>
                          <p className="text-base font-bold text-slate-800 dark:text-slate-100">
                            Your Real CRM Workspace is Clean
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                            No dummy records. Start entering your real sales prospects, import from CSV, or test with sample templates.
                          </p>
                        </div>
                        <div className="flex items-center justify-center gap-2 pt-2">
                          <button
                            onClick={() => openQuickAdd('lead')}
                            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Add Your First Real Lead</span>
                          </button>
                          <button
                            onClick={() => setIsImportModalOpen(true)}
                            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-xs text-slate-700 dark:text-slate-300"
                          >
                            Import CSV List
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                leads.map(lead => {
                  const isSelected = selectedIds.includes(lead.id);
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => navigate(`/leads/${lead.id}`)}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group ${
                        isSelected ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4" onClick={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(lead.id)}
                          className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </td>

                      {/* Lead info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                            {lead.fullName
                              .split(' ')
                              .map(n => n[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {lead.fullName}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate max-w-[200px]">
                              {lead.company} • {lead.jobTitle}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* AI Score Badge */}
                      <td className="py-3.5 px-4">
                        <LeadScoreBadge scoreDetails={lead.aiScore} variant="bar" />
                      </td>

                      {/* Stage Pill */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            lead.leadStatus === 'Won'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : lead.leadStatus === 'Lost'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              : lead.leadStatus === 'Negotiation' || lead.leadStatus === 'Proposal'
                              ? 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {lead.leadStatus}
                        </span>
                      </td>

                      {/* Deal value */}
                      <td className="py-3.5 px-4 font-black text-slate-800 dark:text-slate-100">
                        ${lead.estimatedDealValue.toLocaleString()}
                      </td>

                      {/* Channel */}
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                          {lead.leadSource}
                        </span>
                      </td>

                      {/* Owner */}
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 font-medium">
                        {lead.assignedToName.split(' ')[0]}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setActiveMessageLead(lead)}
                            title="Generate AI Outreach"
                            className="p-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 transition-colors"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => navigate(`/leads/${lead.id}`)}
                            title="View Full Profile"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-800 dark:text-slate-200">{(page - 1) * 15 + 1}</span> to{' '}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {Math.min(page * 15, total)}
            </span>{' '}
            of <span className="font-semibold text-slate-800 dark:text-slate-200">{total}</span> leads
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-medium text-xs">
              Page {page} of {totalPages || 1}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages || totalPages === 0}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Message Modal */}
      {activeMessageLead && (
        <AIMessageModal
          isOpen={!!activeMessageLead}
          onClose={() => setActiveMessageLead(null)}
          lead={activeMessageLead}
          onMessageLogged={triggerRefresh}
        />
      )}

      {/* CSV Import Modal */}
      <ImportCsvModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onSuccess={() => {
          setIsImportModalOpen(false);
          triggerRefresh();
        }}
      />
    </div>
  );
};
