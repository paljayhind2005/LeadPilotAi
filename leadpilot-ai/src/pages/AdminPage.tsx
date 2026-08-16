import React, { useState, useEffect } from 'react';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { ShieldCheck, Users, Activity, RotateCcw, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const AdminPage: React.FC = () => {
  const { addToast, triggerRefresh } = useCRM();
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [u, l] = await Promise.all([api.getUsers(), api.getAuditLogs()]);
      setUsers(u);
      setLogs(l);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Admin Data Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('Reset the database back to clean enterprise demo seed data?')) return;
    setResetting(true);
    try {
      await api.resetDemoDatabase();
      addToast({ type: 'success', title: 'Database Reset', message: 'Demo data restored successfully.' });
      triggerRefresh();
      loadData();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Reset Failed', message: err.message });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Admin & Governance Console
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
              Super Admin
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage sales team roles, view security audit logs, and control demo database state
          </p>
        </div>

        <button
          onClick={handleResetDatabase}
          disabled={resetting}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
          <span>{resetting ? 'Resetting DB...' : 'Reset Demo Seed Data'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Team Members */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Team & Roles</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">{users.length} Active Reps</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {users.map(u => (
              <div key={u.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100">{u.name}</p>
                  <p className="text-[11px] text-slate-400">{u.email} • {u.title || 'Sales Executive'}</p>
                </div>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {u.role.replace('_', ' ')}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Logs */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-indigo-600" />
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">Audit Logs & Actions</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">Real-time</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-96 overflow-y-auto">
            {logs.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">No audit events recorded yet.</div>
            ) : (
              logs.slice(0, 15).map(log => (
                <div key={log.id} className="py-2.5 text-xs flex items-start justify-between gap-3">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">{log.userName || 'System'}</span>
                    <span className="text-slate-500 dark:text-slate-400 ml-1.5">{log.action}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0 font-mono">
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
