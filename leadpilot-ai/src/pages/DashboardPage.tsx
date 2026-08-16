import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { Lead, AIInsight } from '../types';
import { LeadScoreBadge } from '../components/leads/LeadScoreBadge';
import { AIMessageModal } from '../components/leads/AIMessageModal';
import {
  Users,
  DollarSign,
  TrendingUp,
  Sparkles,
  Calendar,
  ArrowUpRight,
  ArrowRight,
  RefreshCw,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Send,
  Building2,
  ChevronRight,
  BarChart3,
  Bot,
  Activity,
  Clock
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { addToast, openQuickAdd, globalRefreshTrigger, triggerRefresh } = useCRM();
  const navigate = useNavigate();

  const [stats, setStats] = useState<any | null>(null);
  const [priorityLeads, setPriorityLeads] = useState<Lead[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshingInsights, setRefreshingInsights] = useState(false);

  // Selected lead for AI Message modal
  const [activeMessageLead, setActiveMessageLead] = useState<Lead | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [globalRefreshTrigger]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [dashStats, leadsRes, aiInsights] = await Promise.all([
        api.getDashboardAnalytics(),
        api.getLeads({ minScore: 70, limit: 6, sortBy: 'aiScore.score', sortOrder: 'desc' }),
        api.getAIInsights()
      ]);

      setStats(dashStats);
      setPriorityLeads(leadsRes.leads || []);
      setInsights(aiInsights || []);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Dashboard sync error',
        message: err.message
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshInsights = async () => {
    setRefreshingInsights(true);
    try {
      const newInsights = await api.getAIInsights();
      setInsights(newInsights);
      addToast({
        type: 'success',
        title: 'AI Intelligence Updated',
        message: 'Fresh sales recommendations calculated.'
      });
    } catch (err: any) {
      addToast({ type: 'error', title: 'Update failed', message: err.message });
    } finally {
      setRefreshingInsights(false);
    }
  };

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#64748b'];

  if (loading && !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  const kpi = stats?.kpi || {};

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Welcome back, {user?.name.split(' ')[0] || 'Leader'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/60 uppercase">
              {user?.role.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Enterprise Sales Command Center • Real-time AI Lead Triage & Intelligence
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <NavLink
            to="/welcome"
            className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-slate-200 dark:border-slate-700"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Product Website</span>
          </NavLink>

          <button
            onClick={() => navigate('/ai-assistant')}
            className="px-3.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Bot className="w-3.5 h-3.5 text-indigo-500" />
            <span>AI Assistant</span>
          </button>
          <button
            onClick={() => openQuickAdd('lead')}
            className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium shadow-xs flex items-center gap-1.5 transition-all"
          >
            <span>+ Quick Add</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row - 4 Sleek Cards with crisp human craftsmanship */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Active Pipeline</p>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black mt-2 text-slate-900 dark:text-slate-50 tracking-tight">
            ${(kpi.pipelineValue || 2450000).toLocaleString()}
          </h3>
          <p className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-2.5 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+12.4% vs last month</span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Total Leads</p>
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/60 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black mt-2 text-slate-900 dark:text-slate-50 tracking-tight">
            {kpi.totalLeads?.toLocaleString() || '1,284'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span>84 qualified this week</span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Win Rate</p>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black mt-2 text-slate-900 dark:text-slate-50 tracking-tight">
            {kpi.conversionRate || '68.4'}%
          </h3>
          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold mt-2.5 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>AI Projected Win Momentum</span>
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-xs hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Follow-ups Due</p>
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/60 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <h3 className="text-2xl font-black mt-2 text-slate-900 dark:text-slate-50 tracking-tight">
            {kpi.followUpsDueToday || 14}
          </h3>
          <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-2.5 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>3 High Priority Accounts</span>
          </p>
        </div>
      </div>

      {/* Main Feature Grid: Revenue Pipeline & AI Command Center */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Pipeline Distribution Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-slate-800 dark:text-slate-100 text-base">
                Revenue Pipeline Distribution
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">Deal volume across active pipeline stages</p>
            </div>
            <div className="flex gap-1.5 bg-slate-50 dark:bg-slate-800 p-1 rounded-lg border border-slate-200/80 dark:border-slate-700/80">
              <span className="px-3 py-1 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[10px] rounded-md uppercase font-bold tracking-wider shadow-xs">
                Weekly
              </span>
              <NavLink
                to="/pipeline"
                className="px-3 py-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-[10px] rounded-md uppercase font-bold tracking-wider transition-colors"
              >
                Kanban
              </NavLink>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.funnel || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.08} vertical={false} />
                <XAxis
                  dataKey="stage"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={{ stroke: '#cbd5e1' }}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={val => `$${(val / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Pipeline Value']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Command Center Widget (Dark Sleek Card) */}
        <div className="bg-slate-900 rounded-xl shadow-xl flex flex-col p-6 border border-slate-700 text-white relative overflow-hidden">
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
            <div className="w-32 h-32 bg-indigo-500 rounded-full filter blur-3xl"></div>
          </div>

          <div className="flex items-center justify-between mb-4 relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></div>
              <h2 className="font-bold text-white text-xs uppercase tracking-widest">
                AI Command Center
              </h2>
            </div>
            <button
              onClick={handleRefreshInsights}
              disabled={refreshingInsights}
              className="text-slate-400 hover:text-white text-[10px] font-semibold flex items-center gap-1 transition-colors"
            >
              <RefreshCw className={`w-3 h-3 ${refreshingInsights ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
          </div>

          <div className="space-y-3 relative z-10 flex-1">
            {insights.slice(0, 3).map((insight, idx) => {
              const borderAccent =
                insight.type === 'risk' || idx === 0
                  ? 'border-indigo-500'
                  : insight.type === 'opportunity' || idx === 1
                  ? 'border-emerald-500'
                  : 'border-slate-600';

              return (
                <div
                  key={idx}
                  className={`p-3 bg-slate-800/90 rounded-lg border-l-4 ${borderAccent} transition-all hover:bg-slate-800`}
                >
                  <p className="text-xs text-white leading-relaxed font-normal">
                    {insight.whyItMatters || insight.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      onClick={() => navigate('/leads')}
                      className={`text-[10px] font-bold uppercase transition-colors ${
                        idx === 0
                          ? 'text-indigo-400 hover:text-indigo-300'
                          : idx === 1
                          ? 'text-emerald-400 hover:text-emerald-300'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {insight.actionButtonText || 'Review Lead →'}
                    </button>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {insight.metricBadge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick AI Input Prompt */}
          <div className="mt-4 pt-4 border-t border-slate-800 relative z-10">
            <div className="relative">
              <input
                type="text"
                placeholder="Ask AI Assistant..."
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    navigate('/ai-assistant');
                  }
                }}
                onClick={() => navigate('/ai-assistant')}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg py-2.5 px-3.5 text-xs pr-10 focus:border-indigo-500 outline-none cursor-pointer placeholder:text-slate-500"
                readOnly
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 text-sm pointer-events-none">
                ✨
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Priority Leads Sleek Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 text-sm">
              Priority Leads
            </h2>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              AI High Probability
            </span>
          </div>
          <NavLink
            to="/leads"
            className="text-xs text-indigo-600 dark:text-indigo-400 font-bold uppercase hover:underline"
          >
            View All Leads →
          </NavLink>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Lead Detail
                </th>
                <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  AI Score
                </th>
                <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Owner
                </th>
                <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {priorityLeads.map((lead, i) => {
                const initials = lead.fullName
                  .split(' ')
                  .map(n => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                const avatarBg =
                  i % 2 === 0
                    ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300'
                    : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300';

                return (
                  <tr
                    key={lead.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                    onClick={() => navigate(`/leads/${lead.id}`)}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${avatarBg}`}
                        >
                          {initials}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 transition-colors">
                            {lead.fullName}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate max-w-[200px]">
                            {lead.company} • {lead.jobTitle}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <LeadScoreBadge scoreDetails={lead.aiScore} variant="bar" />
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      ${lead.estimatedDealValue.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {lead.assignedToName || 'Unassigned'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] rounded-full font-bold uppercase">
                        {lead.leadStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => setActiveMessageLead(lead)}
                        className="px-3 py-1 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-medium inline-flex items-center gap-1 transition-colors"
                      >
                        <Send className="w-3 h-3" />
                        <span>AI Draft</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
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
    </div>
  );
};
