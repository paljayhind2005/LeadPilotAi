export type UserRole = 'super_admin' | 'sales_manager' | 'sales_rep';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  title: string;
  team: string;
  phone: string;
  createdAt: string;
}

export type LeadStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Proposal'
  | 'Negotiation'
  | 'Won'
  | 'Lost'
  | 'Nurture';

export type LeadSource =
  | 'Website'
  | 'LinkedIn'
  | 'Referral'
  | 'Email'
  | 'WhatsApp'
  | 'Cold Outreach'
  | 'Event'
  | 'Advertisement'
  | 'Other';

export type LeadPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface LeadScoreDetails {
  score: number;
  priority: LeadPriority;
  conversionProbability: number;
  reasons: string[];
  riskFactors: string[];
  recommendedAction: string;
  recommendedTimeframe: string;
  calculatedAt: string;
}

export interface Lead {
  id: string;
  fullName: string;
  company: string;
  companyId?: string;
  jobTitle: string;
  email: string;
  phone: string;
  website: string;
  industry: string;
  companySize: string;
  location: string;
  leadSource: LeadSource;
  leadStatus: LeadStatus;
  estimatedDealValue: number;
  assignedToId: string;
  assignedToName: string;
  tags: string[];
  notes: string;
  aiScore: LeadScoreDetails;
  lastContactedAt?: string;
  nextFollowUpAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  industry: string;
  size: string;
  location: string;
  phone: string;
  website: string;
  annualRevenue?: string;
  totalDealValue: number;
  wonRevenue: number;
  leadCount: number;
  primaryContactName: string;
  primaryContactEmail: string;
  createdAt: string;
  notes?: string;
}

export interface FollowUp {
  id: string;
  leadId: string;
  leadName: string;
  companyName: string;
  assignedToId: string;
  assignedToName: string;
  dueDate: string;
  dueTime?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'completed' | 'overdue';
  type: 'call' | 'email' | 'meeting' | 'whatsapp' | 'demo';
  notes: string;
  completedAt?: string;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  assignedToId: string;
  assignedToName: string;
  relatedLeadId?: string;
  relatedLeadName?: string;
  status: 'todo' | 'in_progress' | 'completed';
  createdAt: string;
}

export interface Activity {
  id: string;
  leadId?: string;
  leadName?: string;
  companyId?: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  type:
    | 'lead_created'
    | 'status_change'
    | 'email_sent'
    | 'whatsapp_sent'
    | 'call_logged'
    | 'note_added'
    | 'followup_scheduled'
    | 'followup_completed'
    | 'lead_assigned'
    | 'deal_updated'
    | 'ai_score_updated';
  title: string;
  description: string;
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface Communication {
  id: string;
  leadId: string;
  leadName: string;
  companyName: string;
  channel: 'email' | 'whatsapp' | 'linkedin';
  direction: 'outbound' | 'inbound';
  subject?: string;
  content: string;
  status: 'draft' | 'sent' | 'opened' | 'replied' | 'failed';
  senderId: string;
  senderName: string;
  sentAt: string;
  isSimulated: boolean;
}

export interface Notification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: 'followup_due' | 'lead_assigned' | 'high_priority' | 'status_change' | 'ai_insight';
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  entityType: 'lead' | 'company' | 'user' | 'pipeline' | 'setting' | 'auth';
  entityId?: string;
  details: string;
  ipAddress?: string;
  createdAt: string;
}

export interface AIInsight {
  id: string;
  leadId?: string;
  type: 'opportunity' | 'risk' | 'velocity' | 'source' | 'team';
  title: string;
  whyItMatters: string;
  metricBadge: string;
  recommendedAction: string;
  actionButtonText: string;
}
