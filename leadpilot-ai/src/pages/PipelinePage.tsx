import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { Lead, LeadStatus } from '../types';
import { LeadScoreBadge } from '../components/leads/LeadScoreBadge';
import { AIMessageModal } from '../components/leads/AIMessageModal';
import {
  KanbanSquare,
  Plus,
  Search,
  Filter,
  DollarSign,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  MoreHorizontal,
  Building2,
  Send,
  CheckCircle2
} from 'lucide-react';
import { motion } from 'motion/react';

interface StageColumn {
  stage: LeadStatus;
  count: number;
  totalValue: number;
  leads: Lead[];
}

export const PipelinePage: React.FC = () => {
  const { addToast, openQuickAdd, globalRefreshTrigger, triggerRefresh } = useCRM();
  const navigate = useNavigate();

  const [pipeline, setPipeline] = useState<StageColumn[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [repFilter, setRepFilter] = useState('');

  // Selected lead for outreach modal
  const [activeMessageLead, setActiveMessageLead] = useState<Lead | null>(null);

  const STAGES: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won'];

  useEffect(() => {
    loadPipeline();
  }, [globalRefreshTrigger]);

  const loadPipeline = async () => {
    setLoading(true);
    try {
      const data = await api.getPipeline();
      // Filter to the primary 6 pipeline stages
      const filtered = STAGES.map(stage => {
        const found = data.find(col => col.stage === stage);
        return {
          stage,
          count: found?.count || 0,
          totalValue: found?.totalValue || 0,
          leads: found?.leads || []
        };
      });
      setPipeline(filtered);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to load pipeline', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleMoveStage = async (leadId: string, currentStage: LeadStatus, direction: 'next' | 'prev') => {
    const currentIndex = STAGES.indexOf(currentStage);
    const targetIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;

    if (targetIndex < 0 || targetIndex >= STAGES.length) return;
    const targetStatus = STAGES[targetIndex];

    try {
      await api.movePipelineStage(leadId, targetStatus);
      addToast({
        type: 'success',
        title: 'Deal Advanced',
        message: `Moved to ${targetStatus} stage.`
      });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to move deal', message: err.message });
    }
  };

  const totalPipelineRevenue = pipeline.reduce((acc, col) => acc + col.totalValue, 0);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Visual Sales Pipeline
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              ${(totalPipelineRevenue / 1000).toFixed(0)}k Total Active Value
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Drag, click, and monitor deal velocity across active sales qualification stages
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Data Mode Action Pill */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            {totalPipelineRevenue > 0 ? (
              <button
                type="button"
                onClick={async () => {
                  if (window.confirm('Clear all dummy pipeline deals to enter your real customer pipeline?')) {
                    try {
                      await api.clearDatabase();
                      addToast({ type: 'success', title: 'Clean Pipeline Ready', message: 'All dummy sample deals cleared.' });
                      triggerRefresh();
                    } catch (e: any) {
                      addToast({ type: 'error', title: 'Action Failed', message: e.message });
                    }
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-[11px] font-semibold flex items-center gap-1 transition-all border border-slate-200 dark:border-slate-700"
              >
                <span>Clear Dummy Deals</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await api.resetDemoDatabase();
                    addToast({ type: 'success', title: 'Sample Pipeline Loaded', message: 'Loaded 55+ qualified enterprise demo leads.' });
                    triggerRefresh();
                  } catch (e: any) {
                    addToast({ type: 'error', title: 'Action Failed', message: e.message });
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-[11px] font-semibold flex items-center gap-1 transition-all border border-slate-200 dark:border-slate-700"
              >
                <span>Load Sample Template</span>
              </button>
            )}
          </div>

          <button
            onClick={() => openQuickAdd('lead')}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Real Deal</span>
          </button>
        </div>
      </div>

      {/* Filter controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter pipeline by lead or company..."
            className="w-full bg-transparent focus:outline-hidden text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-400">Rep:</span>
          <select
            value={repFilter}
            onChange={e => setRepFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden"
          >
            <option value="">All Sales Reps</option>
            <option value="Sarah Jenkins">Sarah Jenkins</option>
            <option value="Marcus Chen">Marcus Chen</option>
            <option value="Eleanor Vance">Eleanor Vance</option>
          </select>
        </div>
      </div>

      {/* Kanban Board Container */}
      <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-6 gap-4 overflow-x-auto pb-4 items-start">
        {pipeline.map(col => {
          let stageLeads = col.leads;
          if (search) {
            stageLeads = stageLeads.filter(
              l =>
                l.fullName.toLowerCase().includes(search.toLowerCase()) ||
                l.company.toLowerCase().includes(search.toLowerCase())
            );
          }
          if (repFilter) {
            stageLeads = stageLeads.filter(l => l.assignedToName === repFilter);
          }

          const colValue = stageLeads.reduce((acc, curr) => acc + (curr.estimatedDealValue || 0), 0);

          return (
            <div
              key={col.stage}
              className="rounded-3xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-3 min-w-[240px] flex flex-col"
            >
              {/* Column Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800/80">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100">
                      {col.stage}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                      {stageLeads.length}
                    </span>
                  </div>
                  <div className="text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
                    ${(colValue / 1000).toFixed(0)}k
                  </div>
                </div>
              </div>

              {/* Column Lead Cards */}
              <div className="space-y-2.5 max-h-[72vh] overflow-y-auto pr-1">
                {stageLeads.length === 0 ? (
                  <div className="py-8 text-center border-2 border-dashed border-slate-200/80 dark:border-slate-800/80 rounded-2xl text-[11px] text-slate-400">
                    Empty Stage
                  </div>
                ) : (
                  stageLeads.map(lead => {
                    const currentIndex = STAGES.indexOf(col.stage);
                    const canMovePrev = currentIndex > 0;
                    const canMoveNext = currentIndex < STAGES.length - 1;

                    return (
                      <motion.div
                        key={lead.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-indigo-400 dark:hover:border-indigo-600 transition-all cursor-pointer space-y-2.5 group"
                        onClick={() => navigate(`/leads/${lead.id}`)}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <div>
                            <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 leading-snug">
                              {lead.fullName}
                            </h4>
                            <p className="text-[11px] text-slate-500 font-medium">
                              {lead.company}
                            </p>
                          </div>
                          <LeadScoreBadge scoreDetails={lead.aiScore} size="sm" />
                        </div>

                        <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                          <span className="font-black text-slate-900 dark:text-slate-100">
                            ${lead.estimatedDealValue.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {lead.assignedToName.split(' ')[0]}
                          </span>
                        </div>

                        {/* Card footer with rapid stage movement controls */}
                        <div
                          className="flex items-center justify-between pt-1 text-[11px] text-slate-400"
                          onClick={e => e.stopPropagation()}
                        >
                          <button
                            onClick={() => setActiveMessageLead(lead)}
                            className="p-1 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-950 text-indigo-600 dark:text-indigo-400"
                            title="AI Draft"
                          >
                            <Send className="w-3 h-3" />
                          </button>

                          <div className="flex items-center gap-1">
                            {canMovePrev && (
                              <button
                                onClick={() => handleMoveStage(lead.id, col.stage, 'prev')}
                                className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
                                title="Move back"
                              >
                                <ChevronLeft className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canMoveNext && (
                              <button
                                onClick={() => handleMoveStage(lead.id, col.stage, 'next')}
                                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950 text-[10px] font-bold flex items-center gap-0.5 transition-colors"
                                title="Advance deal"
                              >
                                <span>Advance</span>
                                <ChevronRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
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
    </div>
  );
};
