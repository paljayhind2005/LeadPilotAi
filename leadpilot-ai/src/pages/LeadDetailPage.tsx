import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import { useCRM } from '../context/CRMContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { Lead, Company, FollowUp, Task, Activity, Communication, LeadStatus } from '../types';
import { LeadScoreBadge } from '../components/leads/LeadScoreBadge';
import { AIMessageModal } from '../components/leads/AIMessageModal';
import {
  ArrowLeft,
  Sparkles,
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Send,
  Plus,
  Trash2,
  Edit3,
  MessageSquare,
  TrendingUp,
  History,
  FileText,
  CheckSquare,
  RefreshCw,
  X
} from 'lucide-react';
import { motion } from 'motion/react';

export const LeadDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToast, openQuickAdd, globalRefreshTrigger, triggerRefresh } = useCRM();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [lead, setLead] = useState<Lead | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [loading, setLoading] = useState(true);

  // Tab navigation inside 360 profile
  const [activeTab, setActiveTab] = useState<'timeline' | 'notes' | 'followups' | 'tasks' | 'comms'>('timeline');
  
  // Note addition state
  const [newNote, setNewNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  // AI message modal
  const [isAiMessageOpen, setIsAiMessageOpen] = useState(false);
  const [isRecalculatingScore, setIsRecalculatingScore] = useState(false);

  // Edit lead modal state
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    if (id) {
      loadLeadDetail(id);
    }
  }, [id, globalRefreshTrigger]);

  const loadLeadDetail = async (leadId: string) => {
    setLoading(true);
    try {
      const res = await api.getLead(leadId);
      setLead(res.lead);
      setCompany(res.company);
      setFollowUps(res.followUps || []);
      setTasks(res.tasks || []);
      setActivities(res.activities || []);
      setCommunications(res.communications || []);
      setEditForm(res.lead);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Error loading lead profile', message: err.message });
      navigate('/leads');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: LeadStatus) => {
    if (!lead) return;
    try {
      const updated = await api.updateLead(lead.id, { leadStatus: newStatus });
      setLead(updated);
      addToast({ type: 'success', title: 'Stage Updated', message: `Lead moved to ${newStatus}` });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to update stage', message: err.message });
    }
  };

  const handleRecalculateScore = async () => {
    if (!lead) return;
    setIsRecalculatingScore(true);
    try {
      const newScore = await api.scoreLead(lead);
      setLead(prev => (prev ? { ...prev, aiScore: newScore } : null));
      addToast({
        type: 'success',
        title: 'AI Score Refreshed',
        message: `New qualification score: ${newScore.score}/100.`
      });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Scoring failed', message: err.message });
    } finally {
      setIsRecalculatingScore(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead || !newNote.trim()) return;

    setIsAddingNote(true);
    try {
      const updatedNotes = lead.notes ? `${lead.notes}\n\n[${new Date().toLocaleDateString()}] ${newNote}` : newNote;
      const updated = await api.updateLead(lead.id, { notes: updatedNotes });
      setLead(updated);
      setNewNote('');
      addToast({ type: 'success', title: 'Note Logged', message: 'Activity recorded in history.' });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to log note', message: err.message });
    } finally {
      setIsAddingNote(false);
    }
  };

  const handleCompleteFollowup = async (fId: string) => {
    try {
      await api.updateFollowUp(fId, { status: 'completed' });
      addToast({ type: 'success', title: 'Follow-up Completed', message: 'Marked as finished.' });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to complete', message: err.message });
    }
  };

  const handleCompleteTask = async (tId: string) => {
    try {
      await api.updateTask(tId, { status: 'completed' });
      addToast({ type: 'success', title: 'Task Completed', message: 'Updated status.' });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to complete task', message: err.message });
    }
  };

  const handleDeleteLead = async () => {
    if (!lead) return;
    if (!window.confirm(`Are you sure you want to delete ${lead.fullName}? This cannot be undone.`)) return;

    try {
      await api.deleteLead(lead.id);
      addToast({ type: 'success', title: 'Lead Deleted', message: 'Removed from database.' });
      triggerRefresh();
      navigate('/leads');
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to delete lead', message: err.message });
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lead) return;
    try {
      const updated = await api.updateLead(lead.id, editForm);
      setLead(updated);
      setIsEditModalOpen(false);
      addToast({ type: 'success', title: 'Lead Updated', message: 'Profile details saved.' });
      triggerRefresh();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to save', message: err.message });
    }
  };

  if (loading || !lead) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  const aiScore = lead.aiScore || {
    score: 50,
    priority: 'MEDIUM',
    conversionProbability: 50,
    reasons: ['Standard profile'],
    riskFactors: [],
    recommendedAction: 'Engage for discovery call',
    recommendedTimeframe: 'Within 3 days'
  };

  return (
    <div className="space-y-6">
      {/* Back Button & Top Action Bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/leads')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Leads</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAiMessageOpen(true)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate AI Outreach</span>
          </button>

          <button
            onClick={() => setIsEditModalOpen(true)}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            onClick={handleDeleteLead}
            className="p-2 rounded-xl border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Profile Header Banner */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Avatar & Contact Info */}
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800/60 flex items-center justify-center font-black text-2xl shrink-0">
              {lead.fullName.charAt(0)}
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                  {lead.fullName}
                </h1>
                <LeadScoreBadge scoreDetails={lead.aiScore} showDetails={true} />
              </div>

              <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
                <span className="font-semibold text-slate-700 dark:text-slate-200">{lead.jobTitle}</span>
                <span>•</span>
                <NavLink
                  to={company ? `/companies/${company.id}` : '#'}
                  className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  {lead.company}
                </NavLink>
                <span>•</span>
                <span>{lead.industry}</span>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                {lead.email && (
                  <a
                    href={`mailto:${lead.email}`}
                    className="flex items-center gap-1.5 hover:text-indigo-600"
                  >
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{lead.email}</span>
                  </a>
                )}
                {lead.phone && (
                  <a
                    href={`tel:${lead.phone}`}
                    className="flex items-center gap-1.5 hover:text-indigo-600"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{lead.phone}</span>
                  </a>
                )}
                {lead.location && (
                  <div className="flex items-center gap-1 text-slate-400">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{lead.location}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Deal Value & Stage Selector */}
          <div className="flex flex-wrap lg:flex-col items-start lg:items-end justify-between gap-4 p-4 lg:p-0 rounded-2xl bg-slate-50 dark:bg-slate-800/40 lg:bg-transparent border lg:border-none border-slate-200 dark:border-slate-800">
            <div className="lg:text-right">
              <div className="text-[10px] font-bold text-slate-400 uppercase">Estimated Deal Value</div>
              <div className="text-2xl font-black text-slate-900 dark:text-slate-50">
                ${lead.estimatedDealValue.toLocaleString()}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Stage:</span>
              <select
                value={lead.leadStatus}
                onChange={e => handleStatusChange(e.target.value as LeadStatus)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold focus:ring-2 focus:ring-indigo-500 outline-hidden"
              >
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified">Qualified</option>
                <option value="Proposal">Proposal</option>
                <option value="Negotiation">Negotiation</option>
                <option value="Won">Closed Won</option>
                <option value="Lost">Closed Lost</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* AI Qualification & Win Probability Insights Box */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-900/10 via-slate-900/5 to-violet-900/10 dark:from-indigo-950/40 dark:via-slate-900/60 dark:to-violet-950/40 border border-indigo-200 dark:border-indigo-800/60 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Gemini AI Predictive Qualification Model
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Evaluated based on executive authority, company profile match, and sales signals
              </p>
            </div>
          </div>

          <button
            onClick={handleRecalculateScore}
            disabled={isRecalculatingScore}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isRecalculatingScore ? 'animate-spin' : ''}`} />
            <span>Recalculate AI Score</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Positive reasons */}
          <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Positive ICP Signals</span>
            </div>
            <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {aiScore.reasons.map((r, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-emerald-500">•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Risk Factors */}
          <div className="p-4 rounded-2xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Risk & Attention Flags</span>
            </div>
            <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
              {aiScore.riskFactors.length === 0 ? (
                <li className="text-slate-400 text-xs italic">No critical risks flagged</li>
              ) : (
                aiScore.riskFactors.map((r, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-amber-700 dark:text-amber-300">
                    <span>⚠️</span>
                    <span>{r}</span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Recommended Next Action */}
          <div className="p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900 space-y-2">
            <div className="text-[11px] font-bold uppercase text-indigo-700 dark:text-indigo-300 flex items-center justify-between">
              <span>Next Best Action</span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                {aiScore.recommendedTimeframe}
              </span>
            </div>
            <p className="text-xs text-indigo-950 dark:text-indigo-100 font-medium leading-relaxed">
              {aiScore.recommendedAction}
            </p>
            <button
              onClick={() => setIsAiMessageOpen(true)}
              className="mt-2 w-full py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 shadow-xs"
            >
              <Send className="w-3 h-3" />
              <span>Launch AI Outreach</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs Layout */}
      <div className="space-y-4">
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
          {[
            { id: 'timeline', label: 'Activity Timeline', icon: History, count: activities.length },
            { id: 'notes', label: 'Customer Notes', icon: FileText },
            { id: 'followups', label: 'Follow-ups', icon: Calendar, count: followUps.length },
            { id: 'tasks', label: 'Tasks', icon: CheckSquare, count: tasks.length },
            { id: 'comms', label: 'Message History', icon: MessageSquare, count: communications.length }
          ].map(tab => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                      isSelected
                        ? 'bg-white/20 text-white dark:bg-slate-900/20 dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Activity Timeline */}
        {activeTab === 'timeline' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Interaction & Status History
            </h3>

            <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {activities.length === 0 ? (
                <p className="text-xs text-slate-400">No activity recorded yet.</p>
              ) : (
                activities.map(act => (
                  <div key={act.id} className="relative space-y-1">
                    <div className="absolute -left-6 top-1 w-4 h-4 rounded-full bg-white dark:bg-slate-900 border-2 border-indigo-600 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-slate-100">{act.title}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(act.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {act.description}
                    </p>
                    <div className="text-[10px] text-slate-400 font-medium">Logged by {act.userName}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Notes */}
        {activeTab === 'notes' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Account Notes & Context
            </h3>

            <form onSubmit={handleAddNote} className="space-y-3">
              <textarea
                rows={3}
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                placeholder="Log a call summary, budget update, or objection note..."
                className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNote.trim() || isAddingNote}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs disabled:opacity-40"
                >
                  {isAddingNote ? 'Saving...' : 'Add Note to Account'}
                </button>
              </div>
            </form>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Stored History</h4>
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 font-mono whitespace-pre-line leading-relaxed">
                {lead.notes || 'No notes currently recorded.'}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Follow-ups */}
        {activeTab === 'followups' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Scheduled Follow-up Reminders
              </h3>
              <button
                onClick={() => openQuickAdd('followup')}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule Follow-up</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {followUps.length === 0 ? (
                <p className="py-6 text-xs text-slate-400 text-center">No scheduled follow-ups.</p>
              ) : (
                followUps.map(fu => (
                  <div key={fu.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleCompleteFollowup(fu.id)}
                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center ${
                          fu.status === 'completed'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                        }`}
                      >
                        {fu.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <div className={`font-semibold ${fu.status === 'completed' ? 'line-through opacity-50' : ''}`}>
                          {fu.type.toUpperCase()}: {fu.notes || 'Follow-up call'}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Due: {fu.dueDate} at {fu.dueTime || '14:00'} • Assigned: {fu.assignedToName}
                        </div>
                      </div>
                    </div>

                    <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                      {fu.priority}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Tasks */}
        {activeTab === 'tasks' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Action Tasks
              </h3>
              <button
                onClick={() => openQuickAdd('task')}
                className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Task</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {tasks.length === 0 ? (
                <p className="py-6 text-xs text-slate-400 text-center">No open tasks for this account.</p>
              ) : (
                tasks.map(t => (
                  <div key={t.id} className="py-3 flex items-center justify-between text-xs">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleCompleteTask(t.id)}
                        className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center ${
                          t.status === 'completed'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 dark:border-slate-600 hover:border-indigo-500'
                        }`}
                      >
                        {t.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <div className={`font-semibold ${t.status === 'completed' ? 'line-through opacity-50' : ''}`}>
                          {t.title}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Due: {t.dueDate} • Assigned to {t.assignedToName}
                        </div>
                      </div>
                    </div>

                    <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-slate-100 dark:bg-slate-800 uppercase">
                      {t.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Communications History */}
        {activeTab === 'comms' && (
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                Dispatched Multi-Channel Communications
              </h3>
              <button
                onClick={() => setIsAiMessageOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                <span>Compose Outreach</span>
              </button>
            </div>

            <div className="space-y-3">
              {communications.length === 0 ? (
                <p className="py-6 text-xs text-slate-400 text-center">No outbound communications sent yet.</p>
              ) : (
                communications.map(c => (
                  <div
                    key={c.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold uppercase tracking-wider text-[10px] px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {c.channel}
                        </span>
                        {c.subject && <span className="font-bold text-slate-900 dark:text-slate-100">{c.subject}</span>}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(c.sentAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed font-mono">
                      {c.content}
                    </p>

                    <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Sender: {c.senderName}</span>
                      <span className="text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Dispatched (Simulated)
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* AI Message Modal */}
      {isAiMessageOpen && (
        <AIMessageModal
          isOpen={isAiMessageOpen}
          onClose={() => setIsAiMessageOpen(false)}
          lead={lead}
          onMessageLogged={triggerRefresh}
        />
      )}

      {/* Edit Lead Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full p-6 space-y-4 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-base">Edit Lead Profile</h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editForm.fullName || ''}
                  onChange={e => setEditForm({ ...editForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-500 mb-1">Job Title</label>
                <input
                  type="text"
                  value={editForm.jobTitle || ''}
                  onChange={e => setEditForm({ ...editForm, jobTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-500 mb-1">Email</label>
                  <input
                    type="email"
                    value={editForm.email || ''}
                    onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-500 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editForm.phone || ''}
                    onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-500 mb-1">Estimated Deal Value ($)</label>
                  <input
                    type="number"
                    value={editForm.estimatedDealValue || 0}
                    onChange={e => setEditForm({ ...editForm, estimatedDealValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-500 mb-1">Industry</label>
                  <input
                    type="text"
                    value={editForm.industry || ''}
                    onChange={e => setEditForm({ ...editForm, industry: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};
