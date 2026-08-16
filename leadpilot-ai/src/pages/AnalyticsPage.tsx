import React, { useState, useEffect } from 'react';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Target,
  ArrowUpRight,
  PieChart as PieIcon,
  Calendar
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const { addToast } = useCRM();
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await api.getDashboardAnalytics();
      setAnalytics(data);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to load analytics', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#64748b'];

  if (loading || !analytics) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          ))}
        </div>
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
      </div>
    );
  }

  const kpi = analytics.kpi || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Executive Revenue & Pipeline Analytics
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Deep-dive conversion metrics, stage velocity, acquisition channels, and rep leaderboard
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Total Won Revenue</div>
          <div className="text-3xl font-black text-emerald-600 dark:text-emerald-400">
            ${(kpi.wonRevenue / 1000).toFixed(0)}k
          </div>
          <div className="text-[11px] text-slate-400 font-medium">100% realized ARR</div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Active Deal Pipeline</div>
          <div className="text-3xl font-black text-slate-900 dark:text-slate-50">
            ${(kpi.pipelineValue / 1000).toFixed(0)}k
          </div>
          <div className="text-[11px] text-slate-400 font-medium">Across active negotiations</div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase">Overall Win Rate</div>
          <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
            {kpi.conversionRate}%
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-0.5">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+4.2% QoQ improvement</span>
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
          <div className="text-[11px] font-bold text-slate-400 uppercase">High Intent Lead Pool</div>
          <div className="text-3xl font-black text-violet-600 dark:text-violet-400">
            {kpi.priorityLeadsCount}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">Score &gt;= 80 qualification</div>
        </div>
      </div>

      {/* Funnel Stage Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Pipeline Stage Deal Volume ($)
            </h2>
            <p className="text-xs text-slate-400">Aggregate value across each stage of sales cycle</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.funnel || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                <YAxis
                  tickFormatter={val => `$${(val / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Pipeline Value']}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="value" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Source Distribution */}
        <div className="lg:col-span-4 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div>
            <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Source Channel Distribution
            </h2>
            <p className="text-xs text-slate-400">Where top enterprise leads originate</p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics.leadSources || []}
                  dataKey="count"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {(analytics.leadSources || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any, name: any) => [`${val} Leads`, name]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#1e293b',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs max-h-28 overflow-y-auto">
            {(analytics.leadSources || []).map((s: any, i: number) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: COLORS[i % COLORS.length] }}
                  />
                  <span className="text-slate-700 dark:text-slate-300 font-medium">{s.source}</span>
                </div>
                <span className="font-bold">{s.count} leads</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Rep Leaderboard Detailed */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
          Sales Representative Quota & Performance Matrix
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 text-slate-400 uppercase text-[10px] font-bold">
              <tr>
                <th className="py-3 px-4">Sales Rep</th>
                <th className="py-3 px-4">Assigned Accounts</th>
                <th className="py-3 px-4">Closed Deals</th>
                <th className="py-3 px-4">Won Revenue</th>
                <th className="py-3 px-4">Conversion Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {(analytics.salesReps || []).map((rep: any, i: number) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">
                    {rep.name}
                  </td>
                  <td className="py-3.5 px-4">{rep.assignedLeads} leads</td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-600 dark:text-emerald-400">
                    {rep.wonDeals} won
                  </td>
                  <td className="py-3.5 px-4 font-black">
                    ${rep.wonRevenue.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                    {rep.winRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
