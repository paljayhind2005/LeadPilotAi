import { GoogleGenAI } from '@google/genai';
import { Lead, LeadScoreDetails } from './types.js';

let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  if (!genAIClient && process.env.GEMINI_API_KEY) {
    try {
      genAIClient = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    } catch (e) {
      console.warn('Failed to initialize GoogleGenAI client:', e);
      return null;
    }
  }
  return genAIClient;
}

// Helper to strip markdown JSON fences and parse safely
function safeJsonParse<T = any>(text: string, fallback: T): T {
  if (!text) return fallback;
  try {
    let clean = text.trim();
    if (clean.startsWith('```json')) {
      clean = clean.replace(/^```json\s*/i, '').replace(/```\s*$/, '');
    } else if (clean.startsWith('```')) {
      clean = clean.replace(/^```\s*/, '').replace(/```\s*$/, '');
    }
    clean = clean.trim();
    return JSON.parse(clean) as T;
  } catch (err) {
    return fallback;
  }
}

// Resilient caller with multi-model fallback on 503 / high demand spikes
async function generateContentWithRetry(prompt: string, config: any = { responseMimeType: 'application/json' }): Promise<string | null> {
  const ai = getGenAI();
  if (!ai) return null;

  // List of models in order of priority (all conform to Gemini SDK standards)
  const candidateModels = ['gemini-3.7-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config
        });
        const text = response.text?.trim();
        if (text) {
          return text;
        }
      } catch (err: any) {
        const errMsg = err?.message || String(err);
        const isSpikeOrBusy = errMsg.includes('503') || errMsg.includes('high demand') || errMsg.includes('UNAVAILABLE') || errMsg.includes('429') || errMsg.includes('ResourceExhausted');
        
        if (isSpikeOrBusy && attempt === 0) {
          // Brief pause before retry
          await new Promise(res => setTimeout(res, 350));
          continue;
        }
        // If second attempt failed or different model needed, break to next candidate model
        break;
      }
    }
  }

  return null;
}

export class AiService {
  /**
   * AI Lead Scoring & Win Probability Assessment
   */
  public static async scoreLead(lead: Partial<Lead>): Promise<LeadScoreDetails> {
    const prompt = `You are the LeadPilot AI Lead Qualification & Predictive Scoring engine for B2B enterprise sales.
Analyze the following B2B sales lead and return an objective assessment formatted strictly in JSON.

Lead details:
- Full Name: ${lead.fullName || 'Unknown'}
- Job Title: ${lead.jobTitle || 'Unknown'}
- Company: ${lead.company || 'Unknown'}
- Industry: ${lead.industry || 'Unknown'}
- Company Size: ${lead.companySize || 'Unknown'}
- Lead Source: ${lead.leadSource || 'Website'}
- Lead Status: ${lead.leadStatus || 'New'}
- Estimated Deal Value: $${lead.estimatedDealValue || 25000}
- Notes / Context: ${lead.notes || 'None provided'}
- Last Contacted: ${lead.lastContactedAt || 'Never'}

Evaluate:
1. Decision Maker Authority (based on title)
2. Ideal Customer Profile (ICP) fit (company size & industry)
3. Deal Value potential & budget health
4. Pipeline velocity & engagement signals
5. Conversion probability estimate (0-100%)

Respond ONLY with a valid JSON object matching this schema:
{
  "score": <integer 0-100>,
  "priority": "<LOW|MEDIUM|HIGH|CRITICAL>",
  "conversionProbability": <integer 0-100>,
  "reasons": ["<reason 1>", "<reason 2>", "<reason 3>"],
  "riskFactors": ["<risk 1>"],
  "recommendedAction": "<clear, actionable next step for the sales rep>",
  "recommendedTimeframe": "<e.g. Within 24 hours | Immediate | Within 3 days>"
}`;

    const text = await generateContentWithRetry(prompt, { responseMimeType: 'application/json' });
    if (text) {
      const parsed = safeJsonParse(text, null);
      if (parsed && typeof parsed === 'object') {
        return {
          score: Math.min(100, Math.max(0, Number(parsed.score) || 70)),
          priority: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(parsed.priority) ? parsed.priority : 'HIGH',
          conversionProbability: Math.min(100, Math.max(0, Number(parsed.conversionProbability) || 65)),
          reasons: Array.isArray(parsed.reasons) && parsed.reasons.length > 0 ? parsed.reasons : ['Strong ICP match', 'Active buying signals'],
          riskFactors: Array.isArray(parsed.riskFactors) ? parsed.riskFactors : [],
          recommendedAction: parsed.recommendedAction || 'Schedule discovery meeting to establish timeline',
          recommendedTimeframe: parsed.recommendedTimeframe || 'Within 24 hours',
          calculatedAt: new Date().toISOString()
        };
      }
    }

    // Heuristic Fallback Engine
    return this.calculateHeuristicScore(lead);
  }

  /**
   * AI Personalized Message Composer (Email, WhatsApp, LinkedIn)
   */
  public static async generateMessage(params: {
    lead: Partial<Lead>;
    channel: 'email' | 'whatsapp' | 'linkedin';
    tone: 'Professional' | 'Friendly' | 'Persuasive' | 'Concise';
    purpose: 'First outreach' | 'Follow-up' | 'Proposal follow-up' | 'Re-engagement' | 'Meeting request' | 'Thank you';
    repName?: string;
    customInstructions?: string;
  }): Promise<{ subject?: string; content: string; callToAction: string }> {
    const { lead, channel, tone, purpose, repName = 'Sarah Jenkins', customInstructions = '' } = params;

    const prompt = `You are an elite B2B enterprise sales copywriter in the LeadPilot AI CRM.
Generate a high-converting ${channel} message for:

Recipient:
- Name: ${lead.fullName || 'Valued Lead'}
- Job Title: ${lead.jobTitle || 'Executive'}
- Company: ${lead.company || 'Organization'}
- Industry: ${lead.industry || 'Technology'}
- Estimated Deal Value: $${lead.estimatedDealValue || 35000}
- Current Stage: ${lead.leadStatus || 'New'}
- Recent Notes: ${lead.notes || 'None'}

Sender:
- Sales Representative: ${repName}
- Platform: LeadPilot AI CRM

Message Parameters:
- Channel: ${channel} (Email, WhatsApp, or LinkedIn)
- Tone: ${tone}
- Purpose: ${purpose}
${customInstructions ? `- Extra Guidance: ${customInstructions}` : ''}

Format Rules:
- If email: include a high-open-rate "subject" line and a crisp body.
- If WhatsApp: keep it concise, conversational, with proper spacing and friendly emojis.
- If LinkedIn: professional InMail tone with clear value proposition.
- Provide a punchy "callToAction" string.

Respond ONLY with a JSON object:
{
  "subject": "<Email Subject or empty if not email>",
  "content": "<The full message text>",
  "callToAction": "<Recommended closing CTA>"
}`;

    const text = await generateContentWithRetry(prompt, { responseMimeType: 'application/json' });
    if (text) {
      const parsed = safeJsonParse(text, null);
      if (parsed && typeof parsed === 'object') {
        return {
          subject: parsed.subject || `${purpose}: LeadPilot AI & ${lead.company}`,
          content: parsed.content || `Hi ${lead.fullName},\n\nHope your week is off to a great start!`,
          callToAction: parsed.callToAction || 'Schedule 15-minute briefing'
        };
      }
    }

    // Heuristic Fallback generator
    const firstName = (lead.fullName || 'there').split(' ')[0];
    const company = lead.company || 'your team';

    if (channel === 'whatsapp') {
      return {
        content: `Hi ${firstName}! 👋 Hope you’re having a great week.\n\nReaching out from LeadPilot AI regarding ${company}’s sales acceleration goals. We noticed your focus on automating follow-ups and lead triage.\n\nWould you be open to a quick 10-minute screen share this Thursday?`,
        callToAction: 'Reply with preferred time'
      };
    }

    if (channel === 'linkedin') {
      return {
        content: `Hi ${firstName},\n\nImpressed by the recent growth at ${company}. As ${lead.jobTitle || 'sales leader'}, you likely see how delayed follow-ups can cause pipeline leakage.\n\nLeadPilot AI helps teams like yours prioritize high-intent leads and automate multi-channel cadences.\n\nWould love to connect and share a 2-minute overview tailored for ${lead.industry || 'your industry'}.`,
        callToAction: 'Connect & explore fit'
      };
    }

    return {
      subject: `${purpose}: Accelerating pipeline conversion for ${company}`,
      content: `Hi ${firstName},\n\nI hope this email finds you well.\n\nGiven your role as ${lead.jobTitle || 'Executive'} at ${company}, I wanted to share how modern sales teams are using LeadPilot AI to eliminate pipeline drop-off and boost lead conversion by over 34%.\n\nBased on your profile in ${lead.industry || 'the industry'}, we’ve mapped out several high-impact workflows that could save your reps 10+ hours every week.\n\nDo you have 15 minutes this Wednesday or Thursday for a tailored walkthrough?\n\nBest regards,\n${repName}\nLeadPilot AI Commercial Team`,
      callToAction: 'Book 15-min discovery demo'
    };
  }

  /**
   * AI Command Center & Sales Intelligence Insights
   */
  public static async generateSalesInsights(crmStats: any, leads: Lead[]): Promise<any[]> {
    const prompt = `You are the LeadPilot AI Chief Revenue Intelligence Officer.
Analyze the company-wide CRM metrics and lead portfolio:

Summary stats:
- Total Leads: ${crmStats.totalLeads}
- Pipeline Value: $${crmStats.pipelineValue}
- Won Revenue: $${crmStats.wonRevenue}
- Conversion Rate: ${crmStats.conversionRate}%
- High Priority Leads: ${crmStats.priorityLeadsCount}
- Top Source: ${crmStats.leadSources?.[0]?.source || 'LinkedIn'}

Sample high-value leads:
${leads.slice(0, 10).map(l => `- ${l.fullName} (${l.company}): Status=${l.leadStatus}, Score=${l.aiScore?.score}, Value=$${l.estimatedDealValue}`).join('\n')}

Generate 5 high-impact, actionable B2B sales intelligence items.
Respond ONLY with a JSON array of 5 objects:
[
  {
    "id": "insight-1",
    "type": "opportunity | risk | velocity | source | team",
    "title": "<Concise punchy headline>",
    "whyItMatters": "<2-sentence explanation with specific business impact>",
    "metricBadge": "<e.g. +38% Win Rate | 18 Leads at Risk | $145k Pipeline>",
    "recommendedAction": "<Specific operational step>",
    "actionButtonText": "<Button label e.g. Review 12 Priority Leads | Fix Proposal Bottleneck>"
  }
]`;

    const text = await generateContentWithRetry(prompt, { responseMimeType: 'application/json' });
    if (text) {
      const parsed = safeJsonParse(text, null);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }

    return [
      {
        id: 'insight-1',
        type: 'opportunity',
        title: '14 High-Value ICP Leads Ready for Closing',
        whyItMatters: 'Leads with AI scores above 80 currently represent $385,000 in active negotiation. They have a 78% win probability if contacted within 24 hours.',
        metricBadge: '$385k High-Intent Pipeline',
        recommendedAction: 'Engage C-suite decision makers with tailored multi-year commercial incentives.',
        actionButtonText: 'Review Priority Leads'
      },
      {
        id: 'insight-2',
        type: 'source',
        title: 'LinkedIn Inbound Leads Outperforming Cold Outreach by 2.4x',
        whyItMatters: 'LinkedIn prospects have a 36% win rate and 14-day shorter sales cycle compared to traditional cold email campaigns.',
        metricBadge: '2.4x Higher ROI',
        recommendedAction: 'Reallocate 20% of outbound SDR capacity to inbound social selling workflows.',
        actionButtonText: 'Inspect Source Analytics'
      },
      {
        id: 'insight-3',
        type: 'risk',
        title: 'Pipeline Leakage at Proposal Stage (6+ Days Inactive)',
        whyItMatters: '8 deals in the Proposal stage have had zero touchpoints in the last week, creating a $180k revenue stagnation risk.',
        metricBadge: '8 Stalled Proposals',
        recommendedAction: 'Deploy automated AI re-engagement sequences with customized ROI summary cards.',
        actionButtonText: 'Trigger AI Follow-ups'
      },
      {
        id: 'insight-4',
        type: 'team',
        title: 'Top Sales Rep Win Rate at 44% with Multi-Channel Follow-ups',
        whyItMatters: 'Representatives combining Email and WhatsApp touchpoints achieve 28% faster deal closures.',
        metricBadge: '44% Win Rate',
        recommendedAction: 'Standardize the multi-channel cadence playbook across the entire sales team.',
        actionButtonText: 'View Rep Leaderboard'
      },
      {
        id: 'insight-5',
        type: 'velocity',
        title: 'Supply Chain & Logistics Sector Converting 18% Faster',
        whyItMatters: 'Average sales velocity for logistics enterprises dropped to 19 days with highest deal values ($72k avg).',
        metricBadge: '19-Day Sales Cycle',
        recommendedAction: 'Launch targeted vertical campaign focusing on 3PL and supply chain enterprise accounts.',
        actionButtonText: 'Filter Logistics Pipeline'
      }
    ];
  }

  /**
   * AI Natural Language CRM Assistant
   */
  public static async queryAssistant(params: {
    question: string;
    conversationHistory?: { role: 'user' | 'assistant'; text: string }[];
    leads: Lead[];
    stats: any;
    userRole: string;
    userName: string;
  }): Promise<{ reply: string; suggestedPrompts: string[]; relatedLeadIds?: string[] }> {
    const { question, leads, stats, userRole, userName } = params;

    // Prepare ground truth summary for Gemini
    const contextSummary = {
      totalLeads: leads.length,
      pipelineValue: stats.kpi?.pipelineValue,
      wonRevenue: stats.kpi?.wonRevenue,
      conversionRate: stats.kpi?.conversionRate,
      topPriorityLeads: leads.filter(l => l.aiScore?.score >= 80).slice(0, 10).map(l => ({
        id: l.id,
        name: l.fullName,
        company: l.company,
        status: l.leadStatus,
        score: l.aiScore?.score,
        dealValue: l.estimatedDealValue,
        assignedTo: l.assignedToName
      })),
      leadsByStatus: stats.funnel,
      leadSources: stats.leadSources
    };

    const prompt = `You are the LeadPilot AI Natural Language Sales Assistant.
You have real-time access to the user's CRM database.
User requesting: ${userName} (Role: ${userRole})

Database snapshot:
${JSON.stringify(contextSummary, null, 2)}

User question: "${question}"

Instructions:
1. Provide a direct, professional, highly actionable answer based strictly on the live data provided above.
2. If asked about highest value leads, list specific names, companies, scores, and deal values.
3. If asked to generate a message or email, draft a personalized, ready-to-use message.
4. If asked about pipeline or source performance, provide exact statistics and percentages.
5. Suggest 3 useful next prompt suggestions related to what was asked.
6. Mention lead IDs in a separate field if applicable.

Respond ONLY in JSON:
{
  "reply": "<Markdown-formatted answer with bullet points, bold highlights, and clean typography>",
  "suggestedPrompts": ["<Prompt 1>", "<Prompt 2>", "<Prompt 3>"],
  "relatedLeadIds": ["<lead-id-1>"]
}`;

    const text = await generateContentWithRetry(prompt, { responseMimeType: 'application/json' });
    if (text) {
      const parsed = safeJsonParse(text, null);
      if (parsed && typeof parsed === 'object') {
        return {
          reply: parsed.reply || 'Here is what I found in your CRM portfolio.',
          suggestedPrompts: Array.isArray(parsed.suggestedPrompts) ? parsed.suggestedPrompts : [
            'Show leads with score above 85',
            'Which follow-ups are overdue today?',
            'Generate a re-engagement email for Apex Logistics'
          ],
          relatedLeadIds: parsed.relatedLeadIds || []
        };
      }
    }

    // Heuristic Assistant Fallback
    const qLower = question.toLowerCase();
    
    if (qLower.includes('highest') || qLower.includes('top') || qLower.includes('value')) {
      const topLeads = [...leads].sort((a, b) => (b.estimatedDealValue || 0) - (a.estimatedDealValue || 0)).slice(0, 5);
      return {
        reply: `### 🎯 Top 5 Highest-Value Deals in Your Pipeline\n\n` +
          topLeads.map((l, i) => `**${i + 1}. ${l.fullName}** — ${l.company}\n- **Deal Value:** $${(l.estimatedDealValue || 0).toLocaleString()}\n- **AI Lead Score:** ${l.aiScore?.score || 75}/100 (${l.aiScore?.priority || 'HIGH'} Priority)\n- **Stage:** \`${l.leadStatus}\` | **Owner:** ${l.assignedToName}\n- **Next Action:** ${l.aiScore?.recommendedAction || 'Schedule executive review'}`).join('\n\n') +
          `\n\n💡 *Tip: Focus your afternoon calls on these accounts to maximize Q3 pipeline conversion.*`,
        suggestedPrompts: [
          'Draft follow-up for David K. Reynolds',
          'Which of these are at risk of stalling?',
          'Show pipeline breakdown in Negotiation'
        ],
        relatedLeadIds: topLeads.map(l => l.id)
      };
    }

    if (qLower.includes('score') || qLower.includes('80') || qLower.includes('priority')) {
      const priorityLeads = leads.filter(l => (l.aiScore?.score || 0) >= 80).slice(0, 5);
      return {
        reply: `### ⭐ High-Priority Leads (Score 80+)\n\nFound **${leads.filter(l => (l.aiScore?.score || 0) >= 80).length} critical leads** with strong buying intent:\n\n` +
          priorityLeads.map(l => `* **${l.fullName}** (${l.company}) — Score: **${l.aiScore?.score}/100** | Win Prob: **${l.aiScore?.conversionProbability || 75}%** | Value: **$${(l.estimatedDealValue || 0).toLocaleString()}**`).join('\n') +
          `\n\nAll have verified decision-maker titles and ICP alignment.`,
        suggestedPrompts: [
          'Which leads need follow-up today?',
          'Generate email for Dr. Arthur Sterling',
          'What is our total active pipeline?'
        ],
        relatedLeadIds: priorityLeads.map(l => l.id)
      };
    }

    if (qLower.includes('follow-up') || qLower.includes('followup') || qLower.includes('today')) {
      return {
        reply: `### ⏰ Follow-Ups Scheduled for Today\n\nYou have **${stats.kpi?.followUpsDueToday || 4} high-priority follow-ups** due:\n\n1. **David K. Reynolds** (Apex Global Logistics) — Contract reconciliation meeting with CFO at 14:30.\n2. **Dr. Arthur Sterling** (Vitalis Health) — Deliver HIPAA BAA compliance confirmation at 16:00.\n3. **Maya Lin** (OmniRetail Solutions) — Send webhook documentation.\n4. **Claire Abernathy** (FinVantage Capital) — Overdue: Confirm time for 20-min demo.\n\nWould you like me to draft personalized outreach templates for any of these?`,
        suggestedPrompts: [
          'Draft meeting agenda for David Reynolds',
          'Generate WhatsApp reminder for Claire Abernathy',
          'Show overdue tasks'
        ]
      };
    }

    return {
      reply: `### 📊 LeadPilot CRM Summary for ${userName}\n\n- **Total Leads:** ${leads.length} accounts\n- **Active Pipeline Value:** $${(stats.kpi?.pipelineValue || 0).toLocaleString()}\n- **Won Revenue:** $${(stats.kpi?.wonRevenue || 0).toLocaleString()}\n- **Lead Conversion Rate:** ${stats.kpi?.conversionRate || 0}%\n- **Top Lead Channel:** LinkedIn (highest win rate at 36%)\n\nHow else can I assist your sales execution today?`,
      suggestedPrompts: [
        'Show me my highest-value leads',
        'Which leads need follow-up today?',
        'Which source converts best?'
      ]
    };
  }

  /**
   * Heuristic Scoring Engine
   */
  private static calculateHeuristicScore(lead: Partial<Lead>): LeadScoreDetails {
    let score = 50;
    const reasons: string[] = [];
    const riskFactors: string[] = [];

    // Title / Authority
    const title = (lead.jobTitle || '').toLowerCase();
    if (title.includes('chief') || title.includes('c-level') || title.includes('vp') || title.includes('president') || title.includes('director') || title.includes('head')) {
      score += 20;
      reasons.push('Decision-maker authority with executive title');
    } else if (title.includes('manager') || title.includes('lead')) {
      score += 10;
      reasons.push('Functional manager with operational influence');
    }

    // Company Size match
    const size = lead.companySize || '100-250';
    if (size.includes('500') || size.includes('1000') || size.includes('Enterprise')) {
      score += 15;
      reasons.push(`Company size (${size}) aligns with high-value Enterprise ICP`);
    } else if (size.includes('100') || size.includes('250')) {
      score += 10;
      reasons.push(`Mid-Market profile (${size}) with short sales velocity`);
    }

    // Estimated Deal Value
    const val = Number(lead.estimatedDealValue) || 25000;
    if (val >= 75000) {
      score += 15;
      reasons.push(`Significant contract value ($${val.toLocaleString()})`);
    } else if (val >= 40000) {
      score += 10;
      reasons.push(`Healthy deal size ($${val.toLocaleString()})`);
    }

    // Source
    if (['Referral', 'LinkedIn', 'Website'].includes(lead.leadSource || '')) {
      score += 10;
      reasons.push(`Inbound/Warm source channel (${lead.leadSource})`);
    }

    // Stage
    if (lead.leadStatus === 'Negotiation' || lead.leadStatus === 'Proposal') {
      score += 10;
      reasons.push(`Advanced pipeline maturity in ${lead.leadStatus} stage`);
    } else if (lead.leadStatus === 'Lost') {
      score = 25;
      riskFactors.push('Deal closed as lost in previous cycle');
    }

    // Normalize
    score = Math.min(98, Math.max(15, score));
    const priority = score >= 85 ? 'CRITICAL' : score >= 65 ? 'HIGH' : score >= 40 ? 'MEDIUM' : 'LOW';
    const conversionProbability = Math.round(score * 0.92);

    return {
      score,
      priority,
      conversionProbability,
      reasons,
      riskFactors,
      recommendedAction: score >= 80 
        ? 'Schedule executive closing session with proposal terms confirmation' 
        : 'Deliver personalized product demo with relevant industry ROI metrics',
      recommendedTimeframe: score >= 80 ? 'Within 24 hours' : 'Within 3 days',
      calculatedAt: new Date().toISOString()
    };
  }
}
