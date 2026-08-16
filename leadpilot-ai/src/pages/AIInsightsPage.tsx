import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { AIInsight } from '../types';
import {
  Sparkles,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Target,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Bot
} from 'lucide-react';
import { motion } from 'motion/react';

export const AIInsightsPage: React.FC = () => {
  const { addToast } = useCRM();
  const navigate = useNavigate();

  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const data = await api.getAIInsights();
      setInsights(data);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to load AI insights', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const data = await api.getAIInsights();
      setInsights(data);
      addToast({
        type: 'success',
        title: 'AI Intelligence Recalculated',
        message: 'Fresh tactical recommendations updated.'
      });
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to refresh', message: err.message });
    } finally {
      setRefreshing(false);
    }
  };

  const handleAction = (insight: AIInsight) => {
    if (insight.leadId) {
      navigate(`/leads/${insight.leadId}`);
    } else {
      navigate('/leads');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              AI Sales Intelligence Command Center
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300">
              {insights.length} Active Directives
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time pipeline diagnostics, stalled proposal alerts, and predictive deal prioritization
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('/ai-assistant')}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50 transition-colors"
          >
            <Bot className="w-4 h-4 text-violet-500" />
            <span>Open Assistant</span>
          </button>

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Recalculate Intelligence</span>
          </button>
        </div>
      </div>

      {/* Model explanation banner */}
      <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/60 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
        <div className="text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed">
          <span className="font-bold">Grounded Pipeline Intelligence: </span>
          LeadPilot AI synthesizes CRM engagement signals, deal values, decision-maker seniority, and dormant stage periods to surface these high-impact revenue directives.
        </div>
      </div>

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {insights.map((insight, idx) => {
          const isRisk = insight.type === 'risk';
          const isOpportunity = insight.type === 'opportunity';

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`p-6 rounded-3xl border shadow-xs flex flex-col justify-between space-y-4 transition-all ${
                isRisk
                  ? 'bg-rose-50/30 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60 hover:border-rose-400'
                  : isOpportunity
                  ? 'bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60 hover:border-emerald-400'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md ${
                      isRisk
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : isOpportunity
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300'
                    }`}
                  >
                    {insight.type}
                  </span>

                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {insight.metricBadge}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 leading-snug">
                  {insight.title}
                </h3>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {insight.whyItMatters}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Directive: </span>
                  {insight.recommendedAction}
                </div>

                <button
                  onClick={() => handleAction(insight)}
                  className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>{insight.actionButtonText || 'Review Account'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
