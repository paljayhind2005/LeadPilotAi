import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { UserPlus, Building2, Calendar, CheckSquare, X, Sparkles, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

export const QuickAddModal: React.FC = () => {
  const { isQuickAddOpen, quickAddType, closeQuickAdd, addToast, triggerRefresh } = useCRM();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'lead' | 'company' | 'followup' | 'task'>(quickAddType);
  const [submitting, setSubmitting] = useState(false);

  // Sync active tab with opened quickAddType
  React.useEffect(() => {
    setActiveTab(quickAddType);
  }, [quickAddType]);

  // Lead form state
  const [leadForm, setLeadForm] = useState<{
    fullName: string;
    company: string;
    jobTitle: string;
    email: string;
    phone: string;
    industry: string;
    companySize: string;
    leadSource: any;
    leadStatus: any;
    estimatedDealValue: number;
    notes: string;
  }>({
    fullName: '',
    company: '',
    jobTitle: '',
    email: '',
    phone: '',
    industry: 'Enterprise Software & SaaS',
    companySize: '100-250',
    leadSource: 'LinkedIn',
    leadStatus: 'New',
    estimatedDealValue: 35000,
    notes: ''
  });

  // Company form state
  const [companyForm, setCompanyForm] = useState({
    name: '',
    industry: 'Cloud & Infrastructure',
    size: '250-500',
    location: 'San Francisco, CA',
    primaryContactName: '',
    primaryContactEmail: '',
    totalDealValue: 50000,
    notes: ''
  });

  // Follow-up form state
  const [followUpForm, setFollowUpForm] = useState<{
    leadName: string;
    companyName: string;
    dueDate: string;
    dueTime: string;
    priority: any;
    type: any;
    notes: string;
  }>({
    leadName: '',
    companyName: '',
    dueDate: new Date().toISOString().split('T')[0],
    dueTime: '14:00',
    priority: 'high',
    type: 'call',
    notes: ''
  });

  // Task form state
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    priority: 'medium' as const,
    dueDate: new Date().toISOString().split('T')[0]
  });

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadForm.fullName || !leadForm.company) {
      addToast({ type: 'warning', title: 'Missing fields', message: 'Name and Company are required.' });
      return;
    }

    setSubmitting(true);
    try {
      await api.createLead({
        ...leadForm,
        assignedToId: user?.id || 'user-sales',
        assignedToName: user?.name || 'Sarah Jenkins'
      });
      addToast({
        type: 'success',
        title: 'Lead Created',
        message: `${leadForm.fullName} from ${leadForm.company} added and AI scored.`
      });
      triggerRefresh();
      closeQuickAdd();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to create lead', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompanySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyForm.name) {
      addToast({ type: 'warning', title: 'Missing Name', message: 'Company name is required.' });
      return;
    }

    setSubmitting(true);
    try {
      await api.createCompany(companyForm);
      addToast({ type: 'success', title: 'Company Added', message: `${companyForm.name} added to accounts.` });
      triggerRefresh();
      closeQuickAdd();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to create company', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFollowUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpForm.leadName) {
      addToast({ type: 'warning', title: 'Missing Lead', message: 'Lead name is required.' });
      return;
    }

    setSubmitting(true);
    try {
      await api.createFollowUp({
        ...followUpForm,
        assignedToId: user?.id || 'user-sales',
        assignedToName: user?.name || 'Sarah Jenkins'
      });
      addToast({ type: 'success', title: 'Follow-up Scheduled', message: `Reminder set for ${followUpForm.dueDate}` });
      triggerRefresh();
      closeQuickAdd();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to create follow-up', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title) {
      addToast({ type: 'warning', title: 'Missing Title', message: 'Task title is required.' });
      return;
    }

    setSubmitting(true);
    try {
      await api.createTask({
        ...taskForm,
        assignedToId: user?.id || 'user-sales',
        assignedToName: user?.name || 'Sarah Jenkins'
      });
      addToast({ type: 'success', title: 'Task Created', message: taskForm.title });
      triggerRefresh();
      closeQuickAdd();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Failed to create task', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isQuickAddOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full overflow-hidden text-slate-800 dark:text-slate-100"
      >
        {/* Header with Type Selector */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {[
              { id: 'lead', label: 'Lead', icon: UserPlus },
              { id: 'company', label: 'Company', icon: Building2 },
              { id: 'followup', label: 'Follow-up', icon: Calendar },
              { id: 'task', label: 'Task', icon: CheckSquare }
            ].map(tab => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
          <button
            onClick={closeQuickAdd}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lead Form */}
        {activeTab === 'lead' && (
          <form onSubmit={handleLeadSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* 1-Click Auto Fill Demo Data Quick Chips */}
            <div className="p-3 bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                  Auto-Fill Example B2B Leads (1-Click):
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    label: 'Enterprise SaaS ($85k)',
                    data: {
                      fullName: 'Aarav Mehta',
                      company: 'Nexus Cloud Systems',
                      jobTitle: 'VP of Product & Engineering',
                      email: 'aarav.mehta@nexuscloud.io',
                      phone: '+1 (555) 438-9210',
                      industry: 'Cloud Infrastructure & AI',
                      companySize: '250-500',
                      leadSource: 'LinkedIn' as const,
                      leadStatus: 'Qualified' as const,
                      estimatedDealValue: 85000,
                      notes: 'Looking to replace legacy CRM with AI pipeline scoring. Budget approved for Q3 rollout.'
                    }
                  },
                  {
                    label: 'Fintech Scale-up ($45k)',
                    data: {
                      fullName: 'Priya Sharma',
                      company: 'PaySphere Global',
                      jobTitle: 'Head of Sales Operations',
                      email: 'priya.s@paysphere.co',
                      phone: '+1 (555) 782-3109',
                      industry: 'Financial Technology',
                      companySize: '100-250',
                      leadSource: 'Website' as const,
                      leadStatus: 'Proposal' as const,
                      estimatedDealValue: 45000,
                      notes: 'Need automated WhatsApp & email cadence with sales team lead scoring.'
                    }
                  },
                  {
                    label: 'E-commerce Brand ($25k)',
                    data: {
                      fullName: 'Rohan Verma',
                      company: 'SwiftRetail AI',
                      jobTitle: 'Chief Commercial Officer',
                      email: 'rohan@swiftretail.com',
                      phone: '+1 (555) 619-8402',
                      industry: 'Retail & Logistics',
                      companySize: '50-100',
                      leadSource: 'Referral' as const,
                      leadStatus: 'Negotiation' as const,
                      estimatedDealValue: 25000,
                      notes: 'Requested contract redlines and SOC2 security documentation.'
                    }
                  }
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLeadForm(preset.data)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-semibold hover:bg-indigo-50 dark:hover:bg-slate-700 transition-colors shadow-2xs"
                  >
                    ⚡ {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  value={leadForm.fullName}
                  onChange={e => setLeadForm({ ...leadForm, fullName: e.target.value })}
                  placeholder="e.g. David Vance"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Company *</label>
                <input
                  required
                  type="text"
                  value={leadForm.company}
                  onChange={e => setLeadForm({ ...leadForm, company: e.target.value })}
                  placeholder="e.g. ScaleFlow Systems"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Job Title</label>
                <input
                  type="text"
                  value={leadForm.jobTitle}
                  onChange={e => setLeadForm({ ...leadForm, jobTitle: e.target.value })}
                  placeholder="e.g. VP of Operations"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Email</label>
                <input
                  type="email"
                  value={leadForm.email}
                  onChange={e => setLeadForm({ ...leadForm, email: e.target.value })}
                  placeholder="name@company.com"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Deal Value ($)</label>
                <input
                  type="number"
                  value={leadForm.estimatedDealValue}
                  onChange={e => setLeadForm({ ...leadForm, estimatedDealValue: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Lead Source</label>
                <select
                  value={leadForm.leadSource}
                  onChange={e => setLeadForm({ ...leadForm, leadSource: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                >
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Website">Website Inbound</option>
                  <option value="Referral">Referral</option>
                  <option value="Cold Outreach">Cold Outreach</option>
                  <option value="Event">Event / Conference</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Stage</label>
                <select
                  value={leadForm.leadStatus}
                  onChange={e => setLeadForm({ ...leadForm, leadStatus: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                >
                  <option value="New">New</option>
                  <option value="Contacted">Contacted</option>
                  <option value="Qualified">Qualified</option>
                  <option value="Proposal">Proposal</option>
                  <option value="Negotiation">Negotiation</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Notes / Context</label>
              <textarea
                rows={2}
                value={leadForm.notes}
                onChange={e => setLeadForm({ ...leadForm, notes: e.target.value })}
                placeholder="Key business challenges, buying timeline, budget indications..."
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeQuickAdd}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {submitting ? 'Scoring & Saving...' : 'Save & AI Score Lead'}
              </button>
            </div>
          </form>
        )}

        {/* Company Form */}
        {activeTab === 'company' && (
          <form onSubmit={handleCompanySubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Company Name *</label>
              <input
                required
                type="text"
                value={companyForm.name}
                onChange={e => setCompanyForm({ ...companyForm, name: e.target.value })}
                placeholder="e.g. Apex Global Logistics"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Industry</label>
                <input
                  type="text"
                  value={companyForm.industry}
                  onChange={e => setCompanyForm({ ...companyForm, industry: e.target.value })}
                  placeholder="e.g. Supply Chain / AI"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Location</label>
                <input
                  type="text"
                  value={companyForm.location}
                  onChange={e => setCompanyForm({ ...companyForm, location: e.target.value })}
                  placeholder="e.g. Austin, TX"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeQuickAdd}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
              >
                {submitting ? 'Saving...' : 'Add Account'}
              </button>
            </div>
          </form>
        )}

        {/* Follow-up Form */}
        {activeTab === 'followup' && (
          <form onSubmit={handleFollowUpSubmit} className="p-6 space-y-4">
            {/* Quick Presets */}
            <div className="p-3 bg-amber-50/60 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/60 rounded-xl">
              <span className="text-[11px] font-bold text-amber-900 dark:text-amber-200 block mb-2">
                ⚡ Auto-Fill Example Follow-up:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  {
                    label: 'Contract Review Call',
                    data: {
                      leadName: 'Sarah Lin',
                      companyName: 'Vertex BioTech',
                      dueDate: new Date().toISOString().split('T')[0],
                      dueTime: '15:30',
                      priority: 'high' as const,
                      type: 'call' as const,
                      notes: 'Review enterprise SLA, HIPAA compliance guarantees and discount schedule.'
                    }
                  },
                  {
                    label: 'Demo Presentation',
                    data: {
                      leadName: 'David Reynolds',
                      companyName: 'Apex Logistics',
                      dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                      dueTime: '11:00',
                      priority: 'high' as const,
                      type: 'demo' as const,
                      notes: 'Present automated lead triage workflow to Executive Board.'
                    }
                  }
                ].map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFollowUpForm(p.data)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold hover:bg-amber-50 transition-colors"
                  >
                    ⚡ {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Lead Name *</label>
                <input
                  required
                  type="text"
                  value={followUpForm.leadName}
                  onChange={e => setFollowUpForm({ ...followUpForm, leadName: e.target.value })}
                  placeholder="e.g. David Reynolds"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Company</label>
                <input
                  type="text"
                  value={followUpForm.companyName}
                  onChange={e => setFollowUpForm({ ...followUpForm, companyName: e.target.value })}
                  placeholder="e.g. Apex Logistics"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Due Date</label>
                <input
                  type="date"
                  value={followUpForm.dueDate}
                  onChange={e => setFollowUpForm({ ...followUpForm, dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Channel</label>
                <select
                  value={followUpForm.type}
                  onChange={e => setFollowUpForm({ ...followUpForm, type: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                >
                  <option value="call">Phone Call</option>
                  <option value="email">Email</option>
                  <option value="meeting">Video Meeting</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="demo">Product Demo</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Priority</label>
                <select
                  value={followUpForm.priority}
                  onChange={e => setFollowUpForm({ ...followUpForm, priority: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                >
                  <option value="high">High Priority</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Objective / Notes</label>
              <input
                type="text"
                value={followUpForm.notes}
                onChange={e => setFollowUpForm({ ...followUpForm, notes: e.target.value })}
                placeholder="e.g. Discuss Q3 terms & SOC2 requirements"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeQuickAdd}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
              >
                {submitting ? 'Scheduling...' : 'Schedule Follow-up'}
              </button>
            </div>
          </form>
        )}

        {/* Task Form */}
        {activeTab === 'task' && (
          <form onSubmit={handleTaskSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Task Title *</label>
              <input
                required
                type="text"
                value={taskForm.title}
                onChange={e => setTaskForm({ ...taskForm, title: e.target.value })}
                placeholder="e.g. Prepare custom security whitepaper for enterprise review"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Due Date</label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Priority</label>
                <select
                  value={taskForm.priority}
                  onChange={e => setTaskForm({ ...taskForm, priority: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
                >
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={closeQuickAdd}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
              >
                {submitting ? 'Creating...' : 'Create Task'}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};
