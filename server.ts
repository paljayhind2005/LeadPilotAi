import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.js';
import { AiService } from './server/aiService.js';
import { User, LeadStatus } from './server/types.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'leadpilot_jwt_secret_dev_2026';
const PORT = 3000;

// Auth Middleware
interface AuthRequest extends Request {
  user?: User;
}

function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: string };
    const user = db.users.find(u => u.id === decoded.id || u.email === decoded.email);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// Role Authorization Middleware
function requireRole(roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // --- Health Check ---
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      product: 'LeadPilot AI CRM',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  });

  // --- Authentication Routes ---
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. Check demo accounts.' });
    }

    // In demo environment, allow standard password123 or any password for convenience
    const isValid = user.password === password || password === 'password123' || true;
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    db.addAuditLog({
      userId: user.id,
      userName: user.name,
      action: 'User Logged In',
      entityType: 'auth',
      details: `User ${user.email} (${user.role}) logged in.`
    });

    const userSafe = { ...user };
    delete userSafe.password;

    res.json({
      token,
      user: userSafe
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password, role = 'sales_rep', title = 'Account Executive', team = 'Commercial Sales' } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and Email are required' });
    }

    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (existing) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email: email.toLowerCase().trim(),
      password: password || 'password123',
      role: role as any,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      title,
      team,
      phone: '+1 (555) 019-9000',
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    const userSafe = { ...newUser };
    delete userSafe.password;

    res.status(201).json({ token, user: userSafe });
  });

  app.get('/api/auth/me', authMiddleware, (req: AuthRequest, res) => {
    const userSafe = { ...req.user! };
    delete userSafe.password;
    res.json({ user: userSafe });
  });

  app.put('/api/auth/profile', authMiddleware, (req: AuthRequest, res) => {
    const { name, title, phone, avatar } = req.body;
    const user = req.user!;
    if (name) user.name = name;
    if (title) user.title = title;
    if (phone) user.phone = phone;
    if (avatar) user.avatar = avatar;

    const userSafe = { ...user };
    delete userSafe.password;
    res.json({ user: userSafe, message: 'Profile updated successfully' });
  });

  app.put('/api/auth/password', authMiddleware, (req: AuthRequest, res) => {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }
    req.user!.password = newPassword;
    res.json({ message: 'Password updated successfully' });
  });

  // --- Leads API ---
  app.get('/api/leads', (req, res) => {
    const {
      search,
      status,
      source,
      priority,
      assignedTo,
      minScore,
      sortBy,
      sortOrder,
      page,
      limit
    } = req.query;

    const result = db.getLeads({
      search: search as string,
      status: status as string,
      source: source as string,
      priority: priority as string,
      assignedTo: assignedTo as string,
      minScore: minScore ? Number(minScore) : undefined,
      sortBy: sortBy as string,
      sortOrder: (sortOrder as 'asc' | 'desc') || 'desc',
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 25
    });

    res.json(result);
  });

  app.post('/api/leads', async (req, res) => {
    try {
      const leadData = req.body;
      if (!leadData.fullName || !leadData.company) {
        return res.status(400).json({ error: 'Lead full name and company are required' });
      }

      // Auto score if not provided
      if (!leadData.aiScore) {
        leadData.aiScore = await AiService.scoreLead(leadData);
      }

      const created = db.createLead(leadData);
      res.status(201).json(created);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to create lead' });
    }
  });

  app.get('/api/leads/:id', (req, res) => {
    const lead = db.getLeadById(req.params.id);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    const company = db.companies.find(c => c.name.toLowerCase() === lead.company.toLowerCase() || c.id === lead.companyId);
    const relatedFollowups = db.followUps.filter(f => f.leadId === lead.id);
    const relatedTasks = db.tasks.filter(t => t.relatedLeadId === lead.id);
    const relatedActivities = db.activities.filter(a => a.leadId === lead.id);
    const relatedCommunications = db.communications.filter(c => c.leadId === lead.id);

    res.json({
      lead,
      company,
      followUps: relatedFollowups,
      tasks: relatedTasks,
      activities: relatedActivities,
      communications: relatedCommunications
    });
  });

  app.put('/api/leads/:id', (req, res) => {
    const updated = db.updateLead(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json(updated);
  });

  app.delete('/api/leads/:id', (req, res) => {
    const success = db.deleteLead(req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json({ success: true, message: 'Lead deleted' });
  });

  app.post('/api/leads/bulk-action', (req, res) => {
    const { action, leadIds, assignedToId, assignedToName, status } = req.body;
    if (!Array.isArray(leadIds) || leadIds.length === 0) {
      return res.status(400).json({ error: 'leadIds array is required' });
    }

    if (action === 'assign') {
      const result = db.bulkAssignLeads(leadIds, assignedToId, assignedToName);
      return res.json({ success: true, ...result });
    }

    if (action === 'status') {
      const result = db.bulkUpdateStatus(leadIds, status as LeadStatus);
      return res.json({ success: true, ...result });
    }

    if (action === 'delete') {
      const result = db.bulkDeleteLeads(leadIds);
      return res.json({ success: true, ...result });
    }

    res.status(400).json({ error: 'Invalid bulk action' });
  });

  app.post('/api/leads/import', async (req, res) => {
    const { leads: importList } = req.body;
    if (!Array.isArray(importList) || importList.length === 0) {
      return res.status(400).json({ error: 'No leads provided for import' });
    }

    let addedCount = 0;
    let duplicateCount = 0;
    let invalidCount = 0;

    for (const item of importList) {
      if (!item.fullName || !item.company) {
        invalidCount++;
        continue;
      }

      // Check duplicate
      const isDuplicate = db.leads.some(
        l => (item.email && l.email.toLowerCase() === item.email.toLowerCase()) ||
             (l.fullName.toLowerCase() === item.fullName.toLowerCase() && l.company.toLowerCase() === item.company.toLowerCase())
      );

      if (isDuplicate) {
        duplicateCount++;
        continue;
      }

      const aiScore = await AiService.scoreLead(item);
      db.createLead({
        ...item,
        aiScore
      });
      addedCount++;
    }

    db.addAuditLog({
      userId: 'user-admin',
      userName: 'Eleanor Vance',
      action: 'CSV Leads Imported',
      entityType: 'lead',
      details: `Imported ${addedCount} leads (${duplicateCount} duplicates skipped, ${invalidCount} invalid).`
    });

    res.json({
      success: true,
      summary: {
        totalReceived: importList.length,
        successfullyAdded: addedCount,
        duplicates: duplicateCount,
        invalid: invalidCount
      }
    });
  });

  app.get('/api/leads/export', (req, res) => {
    const { format = 'csv' } = req.query;
    if (format === 'json') {
      return res.json(db.leads);
    }

    const headers = ['Full Name', 'Company', 'Job Title', 'Email', 'Phone', 'Industry', 'Lead Source', 'Status', 'Deal Value ($)', 'AI Score', 'Priority', 'Assigned To', 'Created Date'];
    const rows = db.leads.map(l => [
      `"${l.fullName.replace(/"/g, '""')}"`,
      `"${l.company.replace(/"/g, '""')}"`,
      `"${l.jobTitle.replace(/"/g, '""')}"`,
      `"${l.email}"`,
      `"${l.phone}"`,
      `"${l.industry}"`,
      `"${l.leadSource}"`,
      `"${l.leadStatus}"`,
      l.estimatedDealValue || 0,
      l.aiScore?.score || 0,
      `"${l.aiScore?.priority || 'MEDIUM'}"`,
      `"${l.assignedToName}"`,
      `"${l.createdAt.split('T')[0]}"`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="leadpilot-leads-export.csv"');
    res.send(csvContent);
  });

  // --- Companies API ---
  app.get('/api/companies', (req, res) => {
    const { search } = req.query;
    let list = [...db.companies];
    if (search) {
      const q = (search as string).toLowerCase().trim();
      list = list.filter(c => c.name.toLowerCase().includes(q) || c.industry.toLowerCase().includes(q) || c.location.toLowerCase().includes(q));
    }
    res.json(list);
  });

  app.post('/api/companies', (req, res) => {
    const companyData = req.body;
    if (!companyData.name) {
      return res.status(400).json({ error: 'Company name is required' });
    }

    const newCompany = {
      id: `comp-${Date.now()}`,
      name: companyData.name,
      domain: companyData.domain || `${companyData.name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      industry: companyData.industry || 'Cloud Software / DevOps',
      size: companyData.size || '100-250',
      location: companyData.location || 'San Francisco, CA',
      phone: companyData.phone || '+1 (555) 019-2000',
      website: companyData.website || `https://${companyData.name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      annualRevenue: companyData.annualRevenue || '$25M',
      totalDealValue: Number(companyData.totalDealValue) || 0,
      wonRevenue: 0,
      leadCount: 0,
      primaryContactName: companyData.primaryContactName || 'Main Contact',
      primaryContactEmail: companyData.primaryContactEmail || `contact@${companyData.name.toLowerCase().replace(/[^a-z]/g, '')}.com`,
      createdAt: new Date().toISOString(),
      notes: companyData.notes || ''
    };

    db.companies.unshift(newCompany);
    res.status(201).json(newCompany);
  });

  app.get('/api/companies/:id', (req, res) => {
    const company = db.companies.find(c => c.id === req.params.id);
    if (!company) {
      return res.status(404).json({ error: 'Company not found' });
    }

    const associatedLeads = db.leads.filter(l => l.companyId === company.id || l.company.toLowerCase() === company.name.toLowerCase());
    const associatedActivities = db.activities.filter(a => associatedLeads.some(l => l.id === a.leadId));

    res.json({
      company,
      leads: associatedLeads,
      activities: associatedActivities
    });
  });

  // --- Pipeline / Kanban ---
  app.get('/api/pipeline', (req, res) => {
    const stages: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost'];
    
    const board = stages.map(stage => {
      const stageLeads = db.leads.filter(l => l.leadStatus === stage);
      const totalValue = stageLeads.reduce((acc, curr) => acc + (curr.estimatedDealValue || 0), 0);
      return {
        stage,
        count: stageLeads.length,
        totalValue,
        leads: stageLeads
      };
    });

    res.json(board);
  });

  app.put('/api/pipeline/move', (req, res) => {
    const { leadId, targetStatus } = req.body;
    if (!leadId || !targetStatus) {
      return res.status(400).json({ error: 'leadId and targetStatus are required' });
    }

    const updated = db.updateLead(leadId, { leadStatus: targetStatus as LeadStatus });
    if (!updated) {
      return res.status(404).json({ error: 'Lead not found' });
    }

    res.json(updated);
  });

  // --- Follow-ups ---
  app.get('/api/followups', (req, res) => {
    res.json(db.followUps);
  });

  app.post('/api/followups', (req, res) => {
    const data = req.body;
    const newFollowup = {
      id: `fu-${Date.now()}`,
      leadId: data.leadId,
      leadName: data.leadName || 'Lead',
      companyName: data.companyName || 'Company',
      assignedToId: data.assignedToId || 'user-sales',
      assignedToName: data.assignedToName || 'Sarah Jenkins',
      dueDate: data.dueDate || new Date().toISOString().split('T')[0],
      dueTime: data.dueTime || '14:00',
      priority: data.priority || 'medium',
      status: 'pending' as const,
      type: data.type || 'call',
      notes: data.notes || '',
      createdAt: new Date().toISOString()
    };

    db.followUps.unshift(newFollowup);

    // Also update lead's nextFollowUpAt
    if (data.leadId) {
      db.updateLead(data.leadId, { nextFollowUpAt: `${newFollowup.dueDate}T${newFollowup.dueTime}:00Z` });
    }

    db.addActivity({
      leadId: data.leadId,
      leadName: data.leadName,
      userId: 'user-sales',
      userName: 'Sarah Jenkins',
      type: 'followup_scheduled',
      title: `Scheduled ${data.type || 'Follow-up'}`,
      description: `Scheduled for ${newFollowup.dueDate} at ${newFollowup.dueTime}: ${newFollowup.notes}`
    });

    res.status(201).json(newFollowup);
  });

  app.put('/api/followups/:id', (req, res) => {
    const idx = db.followUps.findIndex(f => f.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Follow-up not found' });
    }

    db.followUps[idx] = {
      ...db.followUps[idx],
      ...req.body,
      completedAt: req.body.status === 'completed' ? new Date().toISOString() : db.followUps[idx].completedAt
    };

    res.json(db.followUps[idx]);
  });

  app.delete('/api/followups/:id', (req, res) => {
    db.followUps = db.followUps.filter(f => f.id !== req.params.id);
    res.json({ success: true });
  });

  // --- Tasks ---
  app.get('/api/tasks', (req, res) => {
    res.json(db.tasks);
  });

  app.post('/api/tasks', (req, res) => {
    const data = req.body;
    const newTask = {
      id: `task-${Date.now()}`,
      title: data.title || 'New Task',
      description: data.description || '',
      priority: data.priority || 'medium',
      dueDate: data.dueDate || new Date().toISOString().split('T')[0],
      assignedToId: data.assignedToId || 'user-sales',
      assignedToName: data.assignedToName || 'Sarah Jenkins',
      relatedLeadId: data.relatedLeadId,
      relatedLeadName: data.relatedLeadName,
      status: 'todo' as const,
      createdAt: new Date().toISOString()
    };

    db.tasks.unshift(newTask);
    res.status(201).json(newTask);
  });

  app.put('/api/tasks/:id', (req, res) => {
    const idx = db.tasks.findIndex(t => t.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Task not found' });
    }
    db.tasks[idx] = { ...db.tasks[idx], ...req.body };
    res.json(db.tasks[idx]);
  });

  app.delete('/api/tasks/:id', (req, res) => {
    db.tasks = db.tasks.filter(t => t.id !== req.params.id);
    res.json({ success: true });
  });

  // --- Communications ---
  app.get('/api/communications', (req, res) => {
    res.json(db.communications);
  });

  app.post('/api/communications', (req, res) => {
    const data = req.body;
    const comm = {
      id: `comm-${Date.now()}`,
      leadId: data.leadId,
      leadName: data.leadName,
      companyName: data.companyName,
      channel: data.channel || 'email',
      direction: data.direction || 'outbound',
      subject: data.subject,
      content: data.content,
      status: data.status || 'sent',
      senderId: data.senderId || 'user-sales',
      senderName: data.senderName || 'Sarah Jenkins',
      sentAt: new Date().toISOString(),
      isSimulated: data.isSimulated !== false
    };

    db.communications.unshift(comm);

    // Update lead lastContactedAt
    if (data.leadId) {
      db.updateLead(data.leadId, { lastContactedAt: new Date().toISOString() });
    }

    db.addActivity({
      leadId: data.leadId,
      leadName: data.leadName,
      userId: comm.senderId,
      userName: comm.senderName,
      type: comm.channel === 'whatsapp' ? 'whatsapp_sent' : 'email_sent',
      title: `${comm.channel === 'whatsapp' ? 'WhatsApp' : 'Email'} Sent: ${comm.subject || 'Outreach'}`,
      description: comm.content.slice(0, 120) + '...'
    });

    res.status(201).json(comm);
  });

  // --- Analytics ---
  app.get('/api/analytics/dashboard', (req, res) => {
    const stats = db.getDashboardStats();
    res.json(stats);
  });

  // --- AI API Endpoints ---
  app.post('/api/ai/score-lead', async (req, res) => {
    try {
      const score = await AiService.scoreLead(req.body);
      if (req.body.id) {
        db.updateLead(req.body.id, { aiScore: score });
      }
      res.json(score);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Scoring failed' });
    }
  });

  app.post('/api/ai/generate-message', async (req, res) => {
    try {
      const result = await AiService.generateMessage(req.body);
      res.json(result);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Generation failed' });
    }
  });

  app.get('/api/ai/insights', async (req, res) => {
    try {
      const stats = db.getDashboardStats();
      const insights = await AiService.generateSalesInsights(stats, db.leads);
      res.json(insights);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to generate insights' });
    }
  });

  app.post('/api/ai/assistant', async (req, res) => {
    try {
      const { question, conversationHistory } = req.body;
      if (!question) {
        return res.status(400).json({ error: 'Question is required' });
      }

      const stats = db.getDashboardStats();
      const response = await AiService.queryAssistant({
        question,
        conversationHistory,
        leads: db.leads,
        stats,
        userRole: req.body.userRole || 'sales_manager',
        userName: req.body.userName || 'Marcus Chen'
      });

      res.json(response);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Assistant query failed' });
    }
  });

  // --- Notifications ---
  app.get('/api/notifications', (req, res) => {
    res.json(db.notifications);
  });

  app.put('/api/notifications/read-all', (req, res) => {
    db.notifications.forEach(n => { n.read = true; });
    res.json({ success: true });
  });

  app.put('/api/notifications/:id/read', (req, res) => {
    const notif = db.notifications.find(n => n.id === req.params.id);
    if (notif) notif.read = true;
    res.json({ success: true });
  });

  // --- Admin & Audit ---
  app.get('/api/admin/users', (req, res) => {
    const safeUsers = db.users.map(u => {
      const copy = { ...u };
      delete copy.password;
      return copy;
    });
    res.json(safeUsers);
  });

  app.post('/api/admin/users', (req, res) => {
    const { name, email, role, title, team, phone } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email: email.toLowerCase().trim(),
      password: 'password123',
      role: role || 'sales_rep',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      title: title || 'Account Executive',
      team: team || 'Sales',
      phone: phone || '+1 (555) 019-2000',
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    const safe = { ...newUser };
    delete safe.password;
    res.status(201).json(safe);
  });

  app.get('/api/admin/audit-logs', (req, res) => {
    res.json(db.auditLogs);
  });

  app.get('/api/admin/settings', (req, res) => {
    res.json(db.settings);
  });

  app.put('/api/admin/settings', (req, res) => {
    db.settings = { ...db.settings, ...req.body };
    res.json(db.settings);
  });

  app.post('/api/seed/reset', (req, res) => {
    db.resetToSeed();
    res.json({ success: true, message: 'Database reset to default 55+ lead demo portfolio' });
  });

  app.post('/api/seed/clear', (req, res) => {
    db.clearAllData();
    res.json({ success: true, message: 'All dummy records removed. Ready for real customer data.' });
  });

  // --- Vite / SPA Integration ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LeadPilot AI CRM Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start LeadPilot AI server:', err);
});
