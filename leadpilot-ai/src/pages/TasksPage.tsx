import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { Task } from '../types';
import {
  CheckSquare,
  Plus,
  Clock,
  ChevronRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const TasksPage: React.FC = () => {
  const { addToast, openQuickAdd, globalRefreshTrigger, triggerRefresh } = useCRM();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, [globalRefreshTrigger]);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const data = await api.getTasks();
      setTasks(data);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to load tasks', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId: string, newStatus: Task['status']) => {
    try {
      await api.updateTask(taskId, { status: newStatus });
      addToast({ type: 'success', title: 'Task Updated', message: `Status changed to ${newStatus}.` });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to update task', message: err.message });
    }
  };

  const todo = tasks.filter(t => t.status === 'todo');
  const inProgress = tasks.filter(t => t.status === 'in_progress');
  const completed = tasks.filter(t => t.status === 'completed');

  const renderColumn = (items: Task[], title: string, statusKey: Task['status']) => (
    <div className="rounded-3xl bg-slate-100/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
        <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100">{title}</h3>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
          {items.length}
        </span>
      </div>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            No tasks in {title}
          </div>
        ) : (
          items.map(t => (
            <div
              key={t.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 leading-snug">
                  {t.title}
                </h4>
                <span
                  className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    t.priority === 'high'
                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      : t.priority === 'medium'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {t.priority}
                </span>
              </div>

              {t.description && (
                <p className="text-[11px] text-slate-500 leading-relaxed">{t.description}</p>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>{t.dueDate}</span>
                </div>

                {t.relatedLeadId && (
                  <button
                    onClick={() => navigate(`/leads/${t.relatedLeadId}`)}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                  >
                    <span>{t.relatedLeadName || 'Lead'}</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Status advancement buttons */}
              <div className="pt-2 flex items-center justify-end gap-1.5 text-[10px]">
                {statusKey !== 'todo' && (
                  <button
                    onClick={() => handleStatusChange(t.id, 'todo')}
                    className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-semibold"
                  >
                    To Do
                  </button>
                )}
                {statusKey !== 'in_progress' && (
                  <button
                    onClick={() => handleStatusChange(t.id, 'in_progress')}
                    className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 font-semibold"
                  >
                    In Progress
                  </button>
                )}
                {statusKey !== 'completed' && (
                  <button
                    onClick={() => handleStatusChange(t.id, 'completed')}
                    className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 font-semibold"
                  >
                    Complete
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Tasks & Action Items
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {tasks.length} Total
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track tactical account actions, contract preparations, and sales tasks
          </p>
        </div>

        <button
          onClick={() => openQuickAdd('task')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {renderColumn(todo, 'To Do', 'todo')}
        {renderColumn(inProgress, 'In Progress', 'in_progress')}
        {renderColumn(completed, 'Completed', 'completed')}
      </div>
    </div>
  );
};
