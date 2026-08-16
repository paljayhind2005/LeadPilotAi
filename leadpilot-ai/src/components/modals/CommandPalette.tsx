import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../../context/CRMContext';
import { api } from '../../lib/api';
import { Lead, Company, Task } from '../../types';
import { Search, User, Building2, CheckSquare, Sparkles, Plus, ArrowRight, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CommandPalette: React.FC = () => {
  const { isCommandPaletteOpen, closeCommandPalette, openQuickAdd } = useCRM();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [leads, setLeads] = useState<Lead[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setQuery('');
      loadData();
    }
  }, [isCommandPaletteOpen]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [leadsRes, compRes, tasksRes] = await Promise.all([
        api.getLeads({ limit: 100 }),
        api.getCompanies(),
        api.getTasks()
      ]);
      setLeads(leadsRes.leads || []);
      setCompanies(compRes || []);
      setTasks(tasksRes || []);
    } catch (err) {
      console.warn('Failed to load command palette data:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLeads = query.trim()
    ? leads.filter(
        l =>
          l.fullName.toLowerCase().includes(query.toLowerCase()) ||
          l.company.toLowerCase().includes(query.toLowerCase()) ||
          l.jobTitle.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5)
    : leads.slice(0, 4);

  const filteredCompanies = query.trim()
    ? companies.filter(
        c =>
          c.name.toLowerCase().includes(query.toLowerCase()) ||
          c.industry.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 4)
    : companies.slice(0, 3);

  const filteredTasks = query.trim()
    ? tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase())).slice(0, 3)
    : [];

  const handleSelectLead = (id: string) => {
    closeCommandPalette();
    navigate(`/leads/${id}`);
  };

  const handleSelectCompany = (id: string) => {
    closeCommandPalette();
    navigate(`/companies/${id}`);
  };

  const handleNavigate = (path: string) => {
    closeCommandPalette();
    navigate(path);
  };

  if (!isCommandPaletteOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full overflow-hidden text-slate-800 dark:text-slate-100"
      >
        {/* Search Input */}
        <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-slate-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search leads, companies, tasks, or actions... (Ctrl+K)"
            className="w-full bg-transparent text-sm focus:outline-hidden placeholder:text-slate-400"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded text-slate-500">
            ESC
          </kbd>
        </div>

        {/* Results Container */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-4">
          {/* Quick Actions */}
          <div>
            <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              Quick Actions
            </div>
            <div className="grid grid-cols-2 gap-1 mt-1">
              <button
                onClick={() => {
                  closeCommandPalette();
                  openQuickAdd('lead');
                }}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
              >
                <Plus className="w-4 h-4 text-indigo-500" />
                <span>Add New Lead</span>
              </button>
              <button
                onClick={() => handleNavigate('/ai-assistant')}
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors"
              >
                <Sparkles className="w-4 h-4 text-violet-500" />
                <span>Ask AI Assistant</span>
              </button>
            </div>
          </div>

          {/* Leads */}
          {filteredLeads.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                <span>Leads</span>
                <span className="text-[10px] lowercase opacity-70">enter to open</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {filteredLeads.map(lead => (
                  <button
                    key={lead.id}
                    onClick={() => handleSelectLead(lead.id)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
                        {lead.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center gap-1.5">
                          {lead.fullName}
                          <span className="text-[10px] font-normal px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                            {lead.leadStatus}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {lead.jobTitle} • {lead.company}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        ${lead.estimatedDealValue.toLocaleString()}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-500" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Companies */}
          {filteredCompanies.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Companies
              </div>
              <div className="space-y-0.5 mt-1">
                {filteredCompanies.map(comp => (
                  <button
                    key={comp.id}
                    onClick={() => handleSelectCompany(comp.id)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                        <Building2 className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {comp.name}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {comp.industry} • {comp.location}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-500" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          {filteredTasks.length > 0 && (
            <div>
              <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Tasks
              </div>
              <div className="space-y-0.5 mt-1">
                {filteredTasks.map(t => (
                  <button
                    key={t.id}
                    onClick={() => handleNavigate('/tasks')}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckSquare className="w-4 h-4 text-slate-400" />
                      <span className="font-medium text-slate-800 dark:text-slate-200">{t.title}</span>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {t.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Search 55+ realistic B2B accounts</span>
          <div className="flex items-center gap-3">
            <span>Navigation: ↑ ↓</span>
            <span>Select: ↵</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
