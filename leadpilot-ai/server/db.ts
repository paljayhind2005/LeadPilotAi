import { User, Lead, Company, FollowUp, Task, Activity, Communication, Notification, AuditLog, LeadStatus, LeadSource } from './types.js';
import { INITIAL_USERS, INITIAL_COMPANIES, INITIAL_LEADS, INITIAL_FOLLOWUPS, INITIAL_TASKS, INITIAL_NOTIFICATIONS, INITIAL_AUDIT_LOGS } from './seedData.js';

class LeadPilotDatabase {
  public users: User[] = [];
  public companies: Company[] = [];
  public leads: Lead[] = [];
  public followUps: FollowUp[] = [];
  public tasks: Task[] = [];
  public activities: Activity[] = [];
  public communications: Communication[] = [];
  public notifications: Notification[] = [];
  public auditLogs: AuditLog[] = [];
  public settings: {
    leadSources: string[];
    leadStatuses: string[];
    industries: string[];
    aiModel: string;
    scoringWeights: {
      decisionMakerTitle: number;
      companySizeMatch: number;
      dealValueWeight: number;
      engagementRecency: number;
    };
    smtpConfigured: boolean;
  } = {
    leadSources: ['Website', 'LinkedIn', 'Referral', 'Email', 'WhatsApp', 'Cold Outreach', 'Event', 'Advertisement', 'Other'],
    leadStatuses: ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost', 'Nurture'],
    industries: [
      'Supply Chain & Logistics',
      'Cloud Software / DevOps',
      'Healthcare & MedTech',
      'Financial Services / FinTech',
      'Industrial Automation',
      'E-Commerce / Retail Tech',
      'Cybersecurity',
      'CleanTech / Renewable Energy',
      'Digital Media & AdTech'
    ],
    aiModel: 'gemini-3.7-flash',
    scoringWeights: {
      decisionMakerTitle: 25,
      companySizeMatch: 25,
      dealValueWeight: 25,
      engagementRecency: 25
    },
    smtpConfigured: true
  };

  constructor() {
    this.resetToSeed();
  }

  public resetToSeed() {
    this.users = JSON.parse(JSON.stringify(INITIAL_USERS));
    this.companies = JSON.parse(JSON.stringify(INITIAL_COMPANIES));
    this.leads = JSON.parse(JSON.stringify(INITIAL_LEADS));
    this.followUps = JSON.parse(JSON.stringify(INITIAL_FOLLOWUPS));
    this.tasks = JSON.parse(JSON.stringify(INITIAL_TASKS));
    this.notifications = JSON.parse(JSON.stringify(INITIAL_NOTIFICATIONS));
    this.auditLogs = JSON.parse(JSON.stringify(INITIAL_AUDIT_LOGS));
    
    // Seed initial activities
    this.activities = [
      {
        id: 'act-1',
        leadId: 'lead-101',
        leadName: 'David K. Reynolds',
        userId: 'user-sales',
        userName: 'Sarah Jenkins',
        type: 'status_change',
        title: 'Stage Moved to Negotiation',
        description: 'Advanced Apex Global Logistics to Negotiation stage following terms review.',
        createdAt: '2026-08-15T16:00:00Z'
      },
      {
        id: 'act-2',
        leadId: 'lead-102',
        leadName: 'Elena Rostova',
        userId: 'user-alex',
        userName: 'Alex Rivera',
        type: 'email_sent',
        title: 'Sent Proposal & Security Whitepaper',
        description: 'Delivered customized enterprise pricing proposal and architecture diagram.',
        createdAt: '2026-08-14T15:30:00Z'
      },
      {
        id: 'act-3',
        leadId: 'lead-103',
        leadName: 'Dr. Arthur Sterling',
        userId: 'user-sales',
        userName: 'Sarah Jenkins',
        type: 'call_logged',
        title: 'Clinical Operations Discovery Call',
        description: 'Detailed 45-minute discovery call covering triage backlog and SMS/WhatsApp follow-ups.',
        createdAt: '2026-08-13T11:00:00Z'
      },
      {
        id: 'act-4',
        leadId: 'lead-105',
        leadName: 'Julian Mercer',
        userId: 'user-alex',
        userName: 'Alex Rivera',
        type: 'deal_updated',
        title: 'Deal Won ($90,000 ARR)',
        description: 'Kinetics Robotics finalized 35-seat annual agreement.',
        createdAt: '2026-08-10T14:00:00Z'
      }
    ];

    // Seed communications
    this.communications = [
      {
        id: 'comm-1',
        leadId: 'lead-101',
        leadName: 'David K. Reynolds',
        companyName: 'Apex Global Logistics',
        channel: 'email',
        direction: 'outbound',
        subject: 'LeadPilot AI - Commercial Agreement Redlines & Execution Plan',
        content: 'Hi David,\n\nFollowing up on our review of the MSA. We have incorporated your team’s requested indemnity adjustments. Looking forward to our call tomorrow.\n\nBest regards,\nSarah Jenkins',
        status: 'replied',
        senderId: 'user-sales',
        senderName: 'Sarah Jenkins',
        sentAt: '2026-08-15T16:15:00Z',
        isSimulated: false
      },
      {
        id: 'comm-2',
        leadId: 'lead-104',
        leadName: 'Claire Abernathy',
        companyName: 'FinVantage Capital',
        channel: 'whatsapp',
        direction: 'outbound',
        content: 'Hi Claire! Hope you are having a productive week. Following up on your note regarding automating lead qualification for FinVantage’s wealth advisory team. Would tomorrow at 2 PM work for a 15-minute screen share?',
        status: 'opened',
        senderId: 'user-priya',
        senderName: 'Priya Sharma',
        sentAt: '2026-08-14T14:00:00Z',
        isSimulated: true
      },
      {
        id: 'comm-3',
        leadId: 'lead-102',
        leadName: 'Elena Rostova',
        companyName: 'Nexus Cloud Infrastructure',
        channel: 'linkedin',
        direction: 'outbound',
        content: 'Hi Elena, glad we connected after the DevOps Summit. Sharing the architecture overview we discussed for multi-tenant lead routing.',
        status: 'replied',
        senderId: 'user-alex',
        senderName: 'Alex Rivera',
        sentAt: '2026-08-12T10:00:00Z',
        isSimulated: true
      }
    ];
  }

  public clearAllData() {
    this.leads = [];
    this.companies = [];
    this.followUps = [];
    this.tasks = [];
    this.activities = [];
    this.communications = [];
    this.notifications = [
      {
        id: `notif-${Date.now()}`,
        title: 'Clean Workspace Ready',
        message: 'All dummy sample leads removed. You can now add your real business leads and customer accounts.',
        type: 'ai_insight',
        read: false,
        createdAt: new Date().toISOString()
      }
    ];
    this.auditLogs = [
      {
        id: `audit-${Date.now()}`,
        userId: 'system',
        userName: 'LeadPilot Admin',
        action: 'Workspace Cleared',
        entityType: 'setting',
        details: 'Cleared all dummy records for genuine business data management.',
        createdAt: new Date().toISOString()
      }
    ];
  }

  // --- Lead Queries & Mutations ---
  public getLeads(params?: {
    search?: string;
    status?: string;
    source?: string;
    priority?: string;
    assignedTo?: string;
    minScore?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    page?: number;
    limit?: number;
  }) {
    let filtered = [...this.leads];

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      filtered = filtered.filter(
        l =>
          l.fullName.toLowerCase().includes(q) ||
          l.company.toLowerCase().includes(q) ||
          l.email.toLowerCase().includes(q) ||
          l.jobTitle.toLowerCase().includes(q) ||
          l.industry.toLowerCase().includes(q) ||
          l.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (params?.status && params.status !== 'All') {
      filtered = filtered.filter(l => l.leadStatus.toLowerCase() === params.status?.toLowerCase());
    }

    if (params?.source && params.source !== 'All') {
      filtered = filtered.filter(l => l.leadSource.toLowerCase() === params.source?.toLowerCase());
    }

    if (params?.priority && params.priority !== 'All') {
      filtered = filtered.filter(l => l.aiScore?.priority === params.priority);
    }

    if (params?.assignedTo && params.assignedTo !== 'All') {
      filtered = filtered.filter(l => l.assignedToId === params.assignedTo);
    }

    if (params?.minScore !== undefined && !isNaN(params.minScore)) {
      filtered = filtered.filter(l => (l.aiScore?.score || 0) >= (params.minScore ?? 0));
    }

    // Sorting
    const sortBy = params?.sortBy || 'createdAt';
    const sortOrder = params?.sortOrder === 'asc' ? 1 : -1;

    filtered.sort((a: any, b: any) => {
      if (sortBy === 'aiScore' || sortBy === 'score') {
        const sa = a.aiScore?.score ?? 0;
        const sb = b.aiScore?.score ?? 0;
        return (sa - sb) * sortOrder;
      }
      if (sortBy === 'estimatedDealValue' || sortBy === 'dealValue') {
        return ((a.estimatedDealValue || 0) - (b.estimatedDealValue || 0)) * sortOrder;
      }
      if (sortBy === 'fullName' || sortBy === 'company') {
        return (a[sortBy] || '').localeCompare(b[sortBy] || '') * sortOrder;
      }
      const da = new Date(a[sortBy] || 0).getTime();
      const db = new Date(b[sortBy] || 0).getTime();
      return (da - db) * sortOrder;
    });

    const total = filtered.length;
    const page = Math.max(1, params?.page || 1);
    const limit = Math.max(1, params?.limit || 20);
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    return {
      leads: paginated,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      limit
    };
  }

  public getLeadById(id: string): Lead | undefined {
    return this.leads.find(l => l.id === id);
  }

  public createLead(leadData: Partial<Lead>, user?: User): Lead {
    const id = `lead-${Date.now()}`;
    const newLead: Lead = {
      id,
      fullName: leadData.fullName || 'New Lead',
      company: leadData.company || 'Unknown Org',
      companyId: leadData.companyId,
      jobTitle: leadData.jobTitle || 'Business Lead',
      email: leadData.email || '',
      phone: leadData.phone || '',
      website: leadData.website || '',
      industry: leadData.industry || 'Cloud Software / DevOps',
      companySize: leadData.companySize || '100-250',
      location: leadData.location || 'San Francisco, CA',
      leadSource: leadData.leadSource || 'Website',
      leadStatus: leadData.leadStatus || 'New',
      estimatedDealValue: Number(leadData.estimatedDealValue) || 25000,
      assignedToId: leadData.assignedToId || user?.id || 'user-sales',
      assignedToName: leadData.assignedToName || user?.name || 'Sarah Jenkins',
      tags: Array.isArray(leadData.tags) ? leadData.tags : ['Inbound'],
      notes: leadData.notes || '',
      aiScore: leadData.aiScore || {
        score: 70,
        priority: 'HIGH',
        conversionProbability: 65,
        reasons: ['New prospect with clear commercial opportunity', 'Decision-maker profile match'],
        riskFactors: [],
        recommendedAction: 'Schedule initial introductory discovery session',
        recommendedTimeframe: 'Within 24 hours',
        calculatedAt: new Date().toISOString()
      },
      lastContactedAt: leadData.lastContactedAt,
      nextFollowUpAt: leadData.nextFollowUpAt,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.leads.unshift(newLead);

    // Track activity & audit
    this.addActivity({
      leadId: newLead.id,
      leadName: newLead.fullName,
      userId: user?.id || 'user-admin',
      userName: user?.name || 'System',
      type: 'lead_created',
      title: 'Lead Created',
      description: `Created new lead ${newLead.fullName} (${newLead.company}) with $${newLead.estimatedDealValue.toLocaleString()} deal estimate.`
    });

    this.addAuditLog({
      userId: user?.id || 'user-admin',
      userName: user?.name || 'System',
      action: 'Created Lead',
      entityType: 'lead',
      entityId: newLead.id,
      details: `Created lead ${newLead.fullName} at ${newLead.company}.`
    });

    return newLead;
  }

  public updateLead(id: string, updates: Partial<Lead>, user?: User): Lead | null {
    const idx = this.leads.findIndex(l => l.id === id);
    if (idx === -1) return null;

    const old = this.leads[idx];
    const updated: Lead = {
      ...old,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.leads[idx] = updated;

    if (updates.leadStatus && updates.leadStatus !== old.leadStatus) {
      this.addActivity({
        leadId: updated.id,
        leadName: updated.fullName,
        userId: user?.id || 'user-sales',
        userName: user?.name || 'Sales Representative',
        type: 'status_change',
        title: `Status Changed to ${updates.leadStatus}`,
        description: `Lead status updated from ${old.leadStatus} to ${updates.leadStatus}.`
      });

      this.addAuditLog({
        userId: user?.id || 'user-sales',
        userName: user?.name || 'Sales Representative',
        action: 'Lead Status Changed',
        entityType: 'lead',
        entityId: updated.id,
        details: `Updated status of ${updated.fullName} from ${old.leadStatus} to ${updates.leadStatus}.`
      });
    }

    if (updates.assignedToId && updates.assignedToId !== old.assignedToId) {
      this.addActivity({
        leadId: updated.id,
        leadName: updated.fullName,
        userId: user?.id || 'user-manager',
        userName: user?.name || 'Sales Manager',
        type: 'lead_assigned',
        title: `Lead Assigned to ${updated.assignedToName}`,
        description: `Reassigned from ${old.assignedToName} to ${updated.assignedToName}.`
      });
    }

    return updated;
  }

  public deleteLead(id: string, user?: User): boolean {
    const lead = this.leads.find(l => l.id === id);
    if (!lead) return false;

    this.leads = this.leads.filter(l => l.id !== id);

    this.addAuditLog({
      userId: user?.id || 'user-admin',
      userName: user?.name || 'System Admin',
      action: 'Deleted Lead',
      entityType: 'lead',
      entityId: id,
      details: `Deleted lead ${lead.fullName} (${lead.company}).`
    });

    return true;
  }

  // --- Bulk Operations ---
  public bulkAssignLeads(leadIds: string[], assignedToId: string, assignedToName: string, user?: User) {
    let count = 0;
    leadIds.forEach(id => {
      const l = this.leads.find(item => item.id === id);
      if (l) {
        l.assignedToId = assignedToId;
        l.assignedToName = assignedToName;
        l.updatedAt = new Date().toISOString();
        count++;
      }
    });

    this.addAuditLog({
      userId: user?.id || 'user-manager',
      userName: user?.name || 'Sales Manager',
      action: 'Bulk Assigned Leads',
      entityType: 'lead',
      details: `Assigned ${count} leads to ${assignedToName}.`
    });

    return { count };
  }

  public bulkUpdateStatus(leadIds: string[], status: LeadStatus, user?: User) {
    let count = 0;
    leadIds.forEach(id => {
      const l = this.leads.find(item => item.id === id);
      if (l) {
        l.leadStatus = status;
        l.updatedAt = new Date().toISOString();
        count++;
      }
    });

    this.addAuditLog({
      userId: user?.id || 'user-manager',
      userName: user?.name || 'Sales Manager',
      action: 'Bulk Status Update',
      entityType: 'lead',
      details: `Updated ${count} leads to status ${status}.`
    });

    return { count };
  }

  public bulkDeleteLeads(leadIds: string[], user?: User) {
    const prevCount = this.leads.length;
    this.leads = this.leads.filter(l => !leadIds.includes(l.id));
    const deletedCount = prevCount - this.leads.length;

    this.addAuditLog({
      userId: user?.id || 'user-admin',
      userName: user?.name || 'Admin',
      action: 'Bulk Deleted Leads',
      entityType: 'lead',
      details: `Deleted ${deletedCount} leads.`
    });

    return { deletedCount };
  }

  // --- Activities & Logs ---
  public addActivity(activityData: Omit<Activity, 'id' | 'createdAt'>) {
    const activity: Activity = {
      id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
      ...activityData
    };
    this.activities.unshift(activity);
    return activity;
  }

  public addAuditLog(logData: Omit<AuditLog, 'id' | 'createdAt'>) {
    const log: AuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
      ...logData
    };
    this.auditLogs.unshift(log);
    return log;
  }

  // --- Analytics Aggregators ---
  public getDashboardStats() {
    const totalLeads = this.leads.length;
    const newLeads = this.leads.filter(l => l.leadStatus === 'New').length;
    const qualifiedLeads = this.leads.filter(l => ['Qualified', 'Proposal', 'Negotiation'].includes(l.leadStatus)).length;
    const wonLeads = this.leads.filter(l => l.leadStatus === 'Won');
    const wonRevenue = wonLeads.reduce((acc, curr) => acc + (curr.estimatedDealValue || 0), 0);
    const pipelineLeads = this.leads.filter(l => ['Qualified', 'Proposal', 'Negotiation'].includes(l.leadStatus));
    const pipelineValue = pipelineLeads.reduce((acc, curr) => acc + (curr.estimatedDealValue || 0), 0);
    const conversionRate = totalLeads > 0 ? Math.round((wonLeads.length / totalLeads) * 100) : 0;
    
    // Follow ups due today or overdue
    const todayStr = new Date().toISOString().split('T')[0];
    const followUpsDueToday = this.followUps.filter(f => f.dueDate <= todayStr && f.status !== 'completed').length;
    const priorityLeadsCount = this.leads.filter(l => l.aiScore?.score >= 80).length;

    // Funnel counts
    const funnel = [
      { stage: 'New', count: this.leads.filter(l => l.leadStatus === 'New').length, value: this.sumValue('New') },
      { stage: 'Contacted', count: this.leads.filter(l => l.leadStatus === 'Contacted').length, value: this.sumValue('Contacted') },
      { stage: 'Qualified', count: this.leads.filter(l => l.leadStatus === 'Qualified').length, value: this.sumValue('Qualified') },
      { stage: 'Proposal', count: this.leads.filter(l => l.leadStatus === 'Proposal').length, value: this.sumValue('Proposal') },
      { stage: 'Negotiation', count: this.leads.filter(l => l.leadStatus === 'Negotiation').length, value: this.sumValue('Negotiation') },
      { stage: 'Won', count: wonLeads.length, value: wonRevenue },
      { stage: 'Lost', count: this.leads.filter(l => l.leadStatus === 'Lost').length, value: this.sumValue('Lost') }
    ];

    // Source performance
    const sourceBreakdown: Record<string, { total: number; won: number; value: number }> = {};
    this.leads.forEach(l => {
      const src = l.leadSource || 'Other';
      if (!sourceBreakdown[src]) {
        sourceBreakdown[src] = { total: 0, won: 0, value: 0 };
      }
      sourceBreakdown[src].total += 1;
      sourceBreakdown[src].value += l.estimatedDealValue || 0;
      if (l.leadStatus === 'Won') {
        sourceBreakdown[src].won += 1;
      }
    });

    const leadSources = Object.keys(sourceBreakdown).map(k => ({
      source: k,
      count: sourceBreakdown[k].total,
      won: sourceBreakdown[k].won,
      value: sourceBreakdown[k].value,
      conversionRate: sourceBreakdown[k].total > 0 ? Math.round((sourceBreakdown[k].won / sourceBreakdown[k].total) * 100) : 0
    })).sort((a, b) => b.count - a.count);

    // Sales rep performance
    const repMap: Record<string, { name: string; leads: number; wonCount: number; wonValue: number; pipelineValue: number }> = {};
    this.leads.forEach(l => {
      const repId = l.assignedToId || 'unassigned';
      const repName = l.assignedToName || 'Unassigned';
      if (!repMap[repId]) {
        repMap[repId] = { name: repName, leads: 0, wonCount: 0, wonValue: 0, pipelineValue: 0 };
      }
      repMap[repId].leads += 1;
      if (l.leadStatus === 'Won') {
        repMap[repId].wonCount += 1;
        repMap[repId].wonValue += l.estimatedDealValue || 0;
      } else if (['Qualified', 'Proposal', 'Negotiation'].includes(l.leadStatus)) {
        repMap[repId].pipelineValue += l.estimatedDealValue || 0;
      }
    });

    const repLeaderboard = Object.values(repMap).map(r => ({
      ...r,
      winRate: r.leads > 0 ? Math.round((r.wonCount / r.leads) * 100) : 0
    })).sort((a, b) => b.wonValue - a.wonValue);

    return {
      kpi: {
        totalLeads,
        newLeads,
        qualifiedLeads,
        conversionRate,
        pipelineValue,
        wonRevenue,
        followUpsDueToday,
        priorityLeadsCount
      },
      funnel,
      leadSources,
      repLeaderboard,
      recentPriorityLeads: this.leads.filter(l => l.aiScore?.score >= 80).slice(0, 6)
    };
  }

  private sumValue(status: LeadStatus): number {
    return this.leads
      .filter(l => l.leadStatus === status)
      .reduce((acc, curr) => acc + (curr.estimatedDealValue || 0), 0);
  }
}

export const db = new LeadPilotDatabase();
