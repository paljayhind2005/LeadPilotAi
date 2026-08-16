import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { Company, Lead } from '../types';
import {
  Building2,
  Search,
  Plus,
  Globe,
  Phone,
  Mail,
  MapPin,
  DollarSign,
  Users,
  ChevronRight,
  TrendingUp,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CompaniesPage: React.FC = () => {
  const { addToast, openQuickAdd, globalRefreshTrigger, triggerRefresh } = useCRM();
  const navigate = useNavigate();

  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<{ company: Company; leads: Lead[] } | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    loadCompanies();
  }, [globalRefreshTrigger]);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const data = await api.getCompanies();
      setCompanies(data);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to load companies', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectCompany = async (company: Company) => {
    setLoadingDetails(true);
    try {
      const res = await api.getCompany(company.id);
      setSelectedCompany(res);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Error loading details', message: err.message });
    } finally {
      setLoadingDetails(false);
    }
  };

  const filtered = companies.filter(
    c =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.industry.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Accounts & Companies
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {companies.length} Accounts
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Enterprise organization profiles, associated contacts, and total deal valuations
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('company')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Account</span>
        </button>
      </div>

      {/* Search Input */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by company name, industry, or headquarters city..."
          className="w-full bg-transparent text-xs focus:outline-hidden"
        />
        {search && (
          <button onClick={() => setSearch('')} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(comp => (
          <div
            key={comp.id}
            onClick={() => handleSelectCompany(comp)}
            className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-600 transition-all cursor-pointer space-y-4 group"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center font-bold shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600">
                    {comp.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">{comp.industry}</p>
                </div>
              </div>

              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-300">
                {comp.size}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Total Pipeline</div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  ${comp.totalDealValue.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase">Won Revenue</div>
                <div className="font-bold text-emerald-600 dark:text-emerald-400">
                  ${comp.wonRevenue.toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1 text-slate-500">
              <div className="flex items-center gap-1 text-[11px]">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                <span>{comp.location}</span>
              </div>
              <div className="flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 text-xs">
                <span>View Contacts</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Account Detail Drawer */}
      <AnimatePresence>
        {selectedCompany && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-900/60 backdrop-blur-xs">
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-xl h-full flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
            >
              {/* Drawer Header */}
              <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">{selectedCompany.company.name}</h2>
                    <p className="text-xs text-slate-400">{selectedCompany.company.industry}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedCompany(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="p-6 overflow-y-auto flex-1 space-y-6">
                {/* Meta details */}
                <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Headquarters</div>
                    <div className="font-medium mt-0.5">{selectedCompany.company.location}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Company Size</div>
                    <div className="font-medium mt-0.5">{selectedCompany.company.size} employees</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Primary Contact</div>
                    <div className="font-medium mt-0.5">{selectedCompany.company.primaryContactName}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">Website</div>
                    <div className="font-medium text-indigo-600 mt-0.5 truncate">{selectedCompany.company.website}</div>
                  </div>
                </div>

                {/* Associated Leads in this Account */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <Users className="w-4 h-4 text-indigo-500" />
                      <span>Associated Contacts & Leads ({selectedCompany.leads.length})</span>
                    </h3>
                  </div>

                  <div className="space-y-2">
                    {selectedCompany.leads.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">No individual leads mapped yet.</p>
                    ) : (
                      selectedCompany.leads.map(l => (
                        <div
                          key={l.id}
                          onClick={() => {
                            setSelectedCompany(null);
                            navigate(`/leads/${l.id}`);
                          }}
                          className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors cursor-pointer flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900 dark:text-slate-100">{l.fullName}</div>
                            <div className="text-[11px] text-slate-400">{l.jobTitle}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-slate-900 dark:text-slate-100">
                              ${l.estimatedDealValue.toLocaleString()}
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-semibold">
                              {l.leadStatus}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
