import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { FollowUp } from '../types';
import {
  Calendar,
  Clock,
  Plus,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  Video,
  ChevronRight,
  Filter
} from 'lucide-react';

export const FollowUpsPage: React.FC = () => {
  const { addToast, openQuickAdd, globalRefreshTrigger, triggerRefresh } = useCRM();
  const navigate = useNavigate();

  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');

  useEffect(() => {
    loadFollowUps();
  }, [globalRefreshTrigger]);

  const loadFollowUps = async () => {
    setLoading(true);
    try {
      const data = await api.getFollowUps();
      setFollowUps(data);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to load follow-ups', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (fu: FollowUp) => {
    const nextStatus = fu.status === 'completed' ? 'pending' : 'completed';
    try {
      await api.updateFollowUp(fu.id, { status: nextStatus });
      addToast({
        type: 'success',
        title: nextStatus === 'completed' ? 'Follow-up Finished' : 'Follow-up Reopened',
        message: `Status updated for ${fu.leadName}.`
      });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to update', message: err.message });
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const overdue = followUps.filter(f => f.status === 'pending' && f.dueDate < todayStr);
  const dueToday = followUps.filter(f => f.status === 'pending' && f.dueDate === todayStr);
  const upcoming = followUps.filter(f => f.status === 'pending' && f.dueDate > todayStr);
  const completed = followUps.filter(f => f.status === 'completed');

  const renderList = (items: FollowUp[], title: string, badgeColor: string) => {
    if (items.length === 0) return null;

    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${badgeColor}`}>
            {title} ({items.length})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {items.map(fu => {
            const isDone = fu.status === 'completed';
            return (
              <div
                key={fu.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isDone
                    ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-400 shadow-xs'
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => handleToggleComplete(fu)}
                    className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                      isDone
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-indigo-600'
                    }`}
                  >
                    {isDone && <CheckCircle2 className="w-4 h-4" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4
                        className={`font-bold text-xs text-slate-900 dark:text-slate-100 truncate ${
                          isDone ? 'line-through' : ''
                        }`}
                      >
                        {fu.leadName} • {fu.companyName}
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-md font-bold uppercase bg-slate-100 dark:bg-slate-800">
                        {fu.type}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {fu.notes || 'Routine follow-up check-in'}
                    </p>

                    <div className="flex items-center justify-between pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {fu.dueDate} {fu.dueTime ? `at ${fu.dueTime}` : ''}
                        </span>
                      </div>

                      <button
                        onClick={() => navigate(`/leads/${fu.leadId}`)}
                        className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                      >
                        <span>View Profile</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Follow-up Reminders
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              {dueToday.length} Due Today
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Ensure zero deal slippage by executing scheduled calls, emails, and meetings on time
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('followup')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Follow-up</span>
        </button>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      ) : (
        <div className="space-y-8">
          {overdue.length > 0 &&
            renderList(overdue, 'Overdue Attention Required', 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300')}
          {dueToday.length > 0 &&
            renderList(dueToday, 'Due Today', 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300')}
          {upcoming.length > 0 &&
            renderList(upcoming, 'Upcoming Scheduled', 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300')}
          {completed.length > 0 &&
            renderList(completed, 'Completed', 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300')}

          {followUps.length === 0 && (
            <div className="text-center py-16 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-400">
              <Calendar className="w-8 h-8 mx-auto text-slate-300 mb-2" />
              <p className="font-semibold text-sm text-slate-600 dark:text-slate-300">
                No follow-ups scheduled
              </p>
              <p className="text-xs mt-1">Add follow-up reminders to keep your pipeline moving.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
