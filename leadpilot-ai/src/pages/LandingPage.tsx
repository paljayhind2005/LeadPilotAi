import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LeadPilotLogo } from '../components/brand/LeadPilotLogo';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Zap,
  KanbanSquare,
  Bot,
  MessageSquare,
  BarChart3,
  CheckCircle2,
  Users,
  Building2,
  ChevronRight,
  Star,
  Play,
  Calculator,
  Layers,
  Clock,
  Mail,
  Phone,
  HelpCircle,
  Check,
  Briefcase,
  ExternalLink,
  Lock,
  Globe,
  Sliders,
  Send,
  Share2,
  Copy,
  ChevronDown,
  RefreshCw,
  Cpu,
  BadgeCheck,
  Workflow,
  Target,
  FileSpreadsheet,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Import our generated high-resolution assets
import heroDashboardImg from '../assets/images/crm_dashboard_hero_1786875286481.jpg';
import aiPipelineImg from '../assets/images/ai_pipeline_visual_1786875308033.jpg';
import salesSuccessImg from '../assets/images/sales_team_success_1786875327205.jpg';

export const LandingPage: React.FC = () => {
  const { loginAsDemo, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Interactive Live AI Scoring Simulator state
  const [simIndustry, setSimIndustry] = useState('Enterprise Cloud SaaS');
  const [simTitle, setSimTitle] = useState('VP of Infrastructure');
  const [simCompany, setSimCompany] = useState('Nexus Cloud Solutions');
  const [simSize, setSimSize] = useState('250-500');
  const [simValue, setSimValue] = useState(48000);
  const [simSource, setSimSource] = useState('LinkedIn Inbound');
  const [simPain, setSimPain] = useState('Needs to cut lead qualification time and sync multi-channel outreach');
  const [isSimulating, setIsSimulating] = useState(false);
  const [copiedPitch, setCopiedPitch] = useState(false);

  const [simResult, setSimResult] = useState<{
    score: number;
    priority: string;
    conversionProbability: number;
    action: string;
    rationale: string;
    channelPitches: {
      email: { subject: string; body: string };
      whatsapp: string;
      linkedin: string;
    };
  }>({
    score: 88,
    priority: 'HIGH PRIORITY',
    conversionProbability: 82,
    action: 'Book a 15-minute executive technical demo with custom ROI architecture brief',
    rationale: 'Senior VP decision-maker in core ICP segment with immediate buying signals and budget authority >$40k.',
    channelPitches: {
      email: {
        subject: 'Accelerating pipeline qualification for Nexus Cloud Solutions',
        body: 'Hi [Name],\n\nI noticed Nexus Cloud Solutions is scaling infrastructure rapidly. B2B revenue teams often lose 8+ hours per rep weekly qualifying leads manually.\n\nLeadPilot automatically scores incoming prospects using AI and auto-drafts multi-channel follow-ups, increasing deal velocity by 32%.\n\nWould you be open to a 10-minute preview on Thursday?'
      },
      whatsapp: 'Hi [Name], quick note regarding your inquiry at Nexus Cloud Solutions. I put together a 2-page brief on how we cut lead response time under 5 minutes. Would you like me to share it here?',
      linkedin: 'Hi [Name], great to connect. Saw your focus on infrastructure scalability at Nexus Cloud Solutions. We help enterprise VP leads automate qualification and follow-up pipelines. Let’s connect!'
    }
  });

  // Active Channel Pitch Tab in Simulator
  const [activeChannelTab, setActiveChannelTab] = useState<'email' | 'whatsapp' | 'linkedin'>('email');

  // Interactive Live Landing Kanban State
  const [kanbanDeals, setKanbanDeals] = useState([
    { id: 'k1', title: 'DataSphere Tech', val: '$65,000', stage: 'new', score: 94, rep: 'Sarah J.' },
    { id: 'k2', title: 'Apex Logic Inc', val: '$42,000', stage: 'contacted', score: 88, rep: 'David K.' },
    { id: 'k3', title: 'Vortex Global', val: '$120,000', stage: 'proposal', score: 91, rep: 'Elena R.' },
    { id: 'k4', title: 'Beacon Systems', val: '$35,000', stage: 'negotiation', score: 86, rep: 'David K.' }
  ]);

  // Interactive ROI Calculator State
  const [repsCount, setRepsCount] = useState(6);
  const [monthlyLeads, setMonthlyLeads] = useState(150);
  const [avgDealSize, setAvgDealSize] = useState(35000);

  // Calculations
  const hoursSavedPerRep = 8;
  const totalHoursSavedMonth = repsCount * hoursSavedPerRep * 4;
  const estimatedConversionLift = 0.045; // 4.5% conversion increase
  const additionalDealsYear = Math.round(monthlyLeads * 12 * estimatedConversionLift);
  const additionalRevenueYear = additionalDealsYear * avgDealSize;

  // Active FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Re-run Simulator
  const handleRunSimulator = () => {
    setIsSimulating(true);
    setTimeout(() => {
      let score = 58;
      if (simTitle.toLowerCase().includes('chief') || simTitle.toLowerCase().includes('vp') || simTitle.toLowerCase().includes('director') || simTitle.toLowerCase().includes('head')) score += 22;
      if (simSize.includes('250') || simSize.includes('500') || simSize.includes('1000')) score += 10;
      if (simValue >= 40000) score += 8;
      if (simSource.includes('LinkedIn') || simSource.includes('Referral')) score += 4;
      score = Math.min(97, Math.max(45, score));

      const isCritical = score >= 85;
      const isHigh = score >= 70;

      setSimResult({
        score,
        priority: isCritical ? 'CRITICAL PRIORITY' : isHigh ? 'HIGH PRIORITY' : 'STANDARD PRIORITY',
        conversionProbability: Math.round(score * 0.92),
        action: isCritical
          ? `Prioritize immediate C-level briefing and customized commercial architecture for ${simCompany}`
          : `Schedule discovery workshop to validate timeline, key blockers, and budget allocation`,
        rationale: isCritical
          ? `High buying intent detected: Executive leadership alignment (${simTitle}), optimal company scale (${simSize}), and strong estimated contract value ($${simValue.toLocaleString()}).`
          : `Solid prospect profile with clear interest. Next step is confirming timeline constraints and decision criteria.`,
        channelPitches: {
          email: {
            subject: `Custom ${simIndustry} qualification strategy for ${simCompany}`,
            body: `Hi [Name],\n\nI noticed ${simCompany} is scaling rapidly in the ${simIndustry} space. Many teams face challenges around "${simPain || 'sales velocity'}".\n\nLeadPilot automates predictive qualification and personalizes outreach across channels, giving your team 8+ hours back per rep weekly while increasing conversion rates by 32%.\n\nWould you have 10 minutes this week for a brief walkthrough of how we've helped similar ${simSize} companies?`
          },
          whatsapp: `Hi [Name], following up on your inquiry from ${simCompany}. I put together an analysis showing how ${simIndustry} teams reduce follow-up turnaround to under 5 minutes. Let me know if you'd like me to send the PDF!`,
          linkedin: `Hi [Name], great to connect! Saw your leadership role at ${simCompany}. We help executive teams in ${simIndustry} automate deal qualification and accelerate pipeline velocity. Would love to share insights.`
        }
      });
      setIsSimulating(false);
    }, 450);
  };

  const handleCopyPitch = (text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedPitch(true);
    setTimeout(() => setCopiedPitch(false), 2000);
  };

  const moveKanbanDeal = (id: string, nextStage: string) => {
    setKanbanDeals(prev =>
      prev.map(d => (d.id === id ? { ...d, stage: nextStage } : d))
    );
  };

  const handleDemoAccess = (role: 'admin' | 'manager' | 'sales' = 'manager') => {
    loginAsDemo(role);
    navigate('/dashboard');
  };

  const faqs = [
    {
      q: 'Can I easily import my real business contacts and clear out demo data?',
      a: 'Yes, 100%! LeadPilot includes a 1-click "Clear Dummy Data" button inside the Leads and Pipeline views. Once cleared, your workspace is completely clean and ready for your real business prospects. You can input leads manually or drag-and-drop CSV spreadsheets with automated column matching.'
    },
    {
      q: 'How does the AI lead qualification scoring algorithm work?',
      a: 'Our built-in Gemini engine evaluates every prospect across key dimensions: Decision-Maker Authority (C-Suite, VP, Director weighting), Ideal Customer Profile (headcount, industry, deal potential), and Historical Interaction Cadence. It outputs an objective 0–100 score, priority classification, and immediate next tactical step.'
    },
    {
      q: 'What communication channels are supported for automated outreach drafting?',
      a: 'LeadPilot generates tailored outreach for Email (subject lines & consultative body copy), WhatsApp Business (concise, high-urgency messaging), and LinkedIn InMail (professional networking copy). You can customize the tone between Consultative, Urgent, Executive, or Value-First.'
    },
    {
      q: 'Is my commercial pipeline and customer data kept private?',
      a: 'Absolutely. All customer contact details, communications, deal values, and notes are securely stored in your dedicated database instance. Your proprietary sales data is never shared with third parties or used for public AI model training.'
    },
    {
      q: 'Can multiple sales reps and managers collaborate with role permissions?',
      a: 'Yes. LeadPilot includes role-based access control (Super Admin, Sales Manager, Account Executive) with real-time audit logging of all lead assignments, stage movements, and deal updates.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 selection:bg-indigo-500 selection:text-white font-sans antialiased overflow-x-hidden">
      {/* Background Ambience Mesh & Grid Glow */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* Radial top glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[550px] bg-gradient-to-b from-indigo-600/18 via-violet-600/10 to-transparent blur-3xl opacity-80" />
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b18_1px,transparent_1px),linear-gradient(to_bottom,#1e293b18_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,#000_70%,transparent_100%)]" />
      </div>

      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-[#07090e]/80 backdrop-blur-xl border-b border-slate-800/80 px-6 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/" className="flex items-center group">
            <LeadPilotLogo size="md" variant="dark" subtitle="Intelligent B2B Sales Acceleration" />
          </NavLink>

          {/* Nav Links */}
          <nav className="hidden lg:flex items-center gap-8 text-xs font-semibold text-slate-300">
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#demo-preview" className="hover:text-white transition-colors">Platform Tour</a>
            <a href="#scoring-sandbox" className="hover:text-white transition-colors">AI Scoring Sandbox</a>
            <a href="#live-kanban" className="hover:text-white transition-colors">Live Pipeline</a>
            <a href="#roi-calculator" className="hover:text-white transition-colors">ROI Calculator</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <NavLink
                  to="/auth?tab=login"
                  className="text-xs font-bold text-slate-300 hover:text-white px-3.5 py-2 transition-colors"
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/auth?tab=signup"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
                >
                  <span>Start Free</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </NavLink>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 px-6 z-10">
        <div className="max-w-6xl mx-auto text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-semibold text-indigo-300 shadow-inner backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/50" />
            <span className="text-[11px] sm:text-xs">Next-Gen B2B Lead Qualification & Pipeline Engine</span>
            <span className="text-slate-600">|</span>
            <span className="text-[11px] text-slate-400 font-normal">v2.4 Powered by Gemini</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.12] text-white max-w-5xl mx-auto">
            Qualify B2B prospects in seconds. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-indigo-100 to-violet-400 drop-shadow-sm">
              Accelerate pipeline with predictive AI.
            </span>
          </h1>

          {/* Subtitle */}
          <p className="max-w-3xl mx-auto text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
            LeadPilot automatically scores incoming leads, crafts tailored multi-channel follow-ups across Email, WhatsApp, and LinkedIn, and guides deals to close on an interactive visual Kanban pipeline.
          </p>

          {/* Primary Call to Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2 max-w-md mx-auto sm:max-w-none">
            <NavLink
              to="/auth?tab=signup"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/35 flex items-center justify-center gap-2.5 transition-all transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-4 h-4 text-indigo-200" />
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </NavLink>

            <button
              onClick={() => handleDemoAccess('manager')}
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 text-slate-200 border border-slate-700 font-bold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer backdrop-blur-sm"
            >
              <Play className="w-4 h-4 text-indigo-400 fill-indigo-400" />
              <span>1-Click Interactive Demo</span>
            </button>
          </div>

          {/* Trust Metrics Bar */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto border-t border-slate-800/80 text-left sm:text-center">
            <div className="p-3 rounded-2xl bg-slate-900/30 border border-slate-800/40">
              <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">+32%</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Average Win Rate Lift</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/30 border border-slate-800/40">
              <div className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">8.5 hrs</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Saved per Rep Weekly</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/30 border border-slate-800/40">
              <div className="text-2xl sm:text-3xl font-black text-indigo-300 tracking-tight">&lt; 3 min</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Automated Lead Triage</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-900/30 border border-slate-800/40">
              <div className="text-2xl sm:text-3xl font-black text-violet-300 tracking-tight">100% Clean</div>
              <div className="text-[11px] text-slate-400 font-medium mt-0.5">Your Real Business Data</div>
            </div>
          </div>
        </div>

        {/* Hero Product Showcase Asset with Glassmorphic Floating Highlights */}
        <div id="demo-preview" className="max-w-6xl mx-auto mt-14 relative group">
          {/* Subtle Outer Glow Frame */}
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-violet-600 rounded-3xl blur-xl opacity-30 group-hover:opacity-45 transition duration-1000" />
          
          <div className="relative rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl">
            {/* Top Mock Window Bar */}
            <div className="px-4 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500/80" />
                <div className="w-3 h-3 rounded-full bg-amber-500/80" />
                <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
                <span className="text-slate-400 font-mono text-[11px] ml-2">app.leadpilot.ai/pipeline — Active Commercial Portfolio</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live AI Sync</span>
              </div>
            </div>

            {/* Generated High-Resolution Product Interface Screenshot */}
            <div className="relative">
              <img
                src={heroDashboardImg}
                alt="LeadPilot CRM Intelligence Dashboard"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover max-h-[580px] select-none"
              />

              {/* Floating Interactive Highlights Overlay */}
              <div className="absolute top-6 left-6 hidden md:flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-indigo-500/40 shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/50 flex items-center justify-center text-indigo-300 font-bold">
                  94
                </div>
                <div>
                  <div className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    <span>High Intent Opportunity</span>
                  </div>
                  <div className="text-xs font-bold text-white">VP of Engineering @ CloudScale</div>
                  <div className="text-[10px] text-slate-400">$85,000 Est. Deal Value</div>
                </div>
              </div>

              <div className="absolute bottom-6 right-6 hidden md:flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950/85 backdrop-blur-md border border-violet-500/40 shadow-2xl">
                <div className="w-10 h-10 rounded-xl bg-violet-600/30 border border-violet-500/50 flex items-center justify-center text-violet-300">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-indigo-300">AI Co-Pilot Suggested Action</div>
                  <div className="text-xs font-bold text-white">Auto-generated follow-up via WhatsApp</div>
                  <div className="text-[10px] text-slate-400">Response scheduled for 10:00 AM</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Enterprise Logos Bar */}
      <section className="py-10 px-6 border-y border-slate-800/70 bg-slate-950/50">
        <div className="max-w-6xl mx-auto space-y-4">
          <p className="text-center text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Empowering Modern B2B Revenue Teams & High-Growth Organizations
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14 opacity-75 grayscale hover:grayscale-0 transition-all text-xs font-extrabold tracking-wider text-slate-400">
            <span className="flex items-center gap-2">✦ DATASCALE CORP</span>
            <span className="flex items-center gap-2">▲ APEX LOGIC</span>
            <span className="flex items-center gap-2">■ CLOUDMATRIX AI</span>
            <span className="flex items-center gap-2">◆ BEACON SYSTEMS</span>
            <span className="flex items-center gap-2">● VORTEX VENTURES</span>
          </div>
        </div>
      </section>

      {/* 4-Step Revenue Acceleration Framework */}
      <section id="how-it-works" className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              End-to-End Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              From First Inbound to Signed Contract
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Eliminate spreadsheet confusion with automated lead capture, predictive scoring, multi-channel outreach, and stage-by-stage pipeline velocity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 hover:border-indigo-500/50 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-indigo-950/90 border border-indigo-800 text-indigo-400 font-black text-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                01
              </div>
              <h3 className="font-bold text-base text-white">Intake & CSV Import</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Add leads manually or bulk-import CSV files. Custom fields for job title, company headcount, deal budget, and lead source.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 hover:border-violet-500/50 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-violet-950/90 border border-violet-800 text-violet-400 font-black text-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                02
              </div>
              <h3 className="font-bold text-base text-white">AI Qualification Scoring</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Gemini calculates an objective 0–100 score based on seniority authority, ICP size, and estimated deal value.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 hover:border-pink-500/50 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-pink-950/90 border border-pink-800 text-pink-400 font-black text-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                03
              </div>
              <h3 className="font-bold text-base text-white">Multi-Channel Follow-ups</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Instant personalized drafts for Email, WhatsApp, and LinkedIn tailored to prospect pain points and desired tone.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4 hover:border-emerald-500/50 transition-all group">
              <div className="w-10 h-10 rounded-xl bg-emerald-950/90 border border-emerald-800 text-emerald-400 font-black text-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                04
              </div>
              <h3 className="font-bold text-base text-white">Drag & Drop Kanban</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Seamless visual stage progression with automated overdue reminders, rep leaderboards, and conversion analytics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live AI Scoring & Multi-Channel Pitch Sandbox */}
      <section id="scoring-sandbox" className="py-24 px-6 bg-slate-900/40 border-y border-slate-800/80 relative z-10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              Interactive Live Sandbox
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Test the AI Qualification & Pitch Generator
            </h2>
            <p className="text-sm text-slate-400">
              Customize sample prospect parameters below to see how our engine generates scores, priority tags, and channel-specific outreach in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Input Controls */}
            <div className="lg:col-span-5 bg-slate-900/90 border border-slate-800 p-6 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="font-bold text-xs text-slate-200 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-indigo-400" />
                  <span>Prospect Parameters</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Live Input</span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                  Industry / Market Segment
                </label>
                <select
                  value={simIndustry}
                  onChange={e => setSimIndustry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                >
                  <option value="Enterprise Cloud SaaS">Enterprise Cloud SaaS</option>
                  <option value="Fintech & Banking">Fintech & Banking</option>
                  <option value="Healthcare Tech">Healthcare Tech</option>
                  <option value="Cybersecurity">Cybersecurity Solutions</option>
                  <option value="E-Commerce Logistics">E-Commerce & Supply Chain</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={simTitle}
                    onChange={e => setSimTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={simCompany}
                    onChange={e => setSimCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Company Scale
                  </label>
                  <select
                    value={simSize}
                    onChange={e => setSimSize(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  >
                    <option value="10-50">10–50 Employees</option>
                    <option value="50-250">50–250 Employees</option>
                    <option value="250-500">250–500 Employees</option>
                    <option value="1000+ Enterprise">1000+ Enterprise</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                    Estimated Deal ($)
                  </label>
                  <input
                    type="number"
                    value={simValue}
                    onChange={e => setSimValue(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-300 uppercase mb-1">
                  Primary Pain Point
                </label>
                <input
                  type="text"
                  value={simPain}
                  onChange={e => setSimPain(e.target.value)}
                  placeholder="e.g. Sales reps spending too much time logging calls"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>

              <button
                type="button"
                onClick={handleRunSimulator}
                disabled={isSimulating}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
                <span>{isSimulating ? 'Evaluating Lead Profile...' : 'Analyze & Generate Pitch'}</span>
              </button>
            </div>

            {/* AI Result & Multi-Channel Output */}
            <div className="lg:col-span-7 bg-slate-900/90 border border-slate-800 p-6 sm:p-7 rounded-3xl space-y-6 shadow-2xl">
              {/* Header result row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    AI Qualification Scorecard
                  </div>
                  <h4 className="text-xl font-black text-white mt-0.5">{simCompany}</h4>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                    simResult.score >= 80 ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' : 'bg-indigo-950 text-indigo-300 border border-indigo-800'
                  }`}>
                    {simResult.priority}
                  </span>
                </div>
              </div>

              {/* Big Score Gauge */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80">
                <div>
                  <div className="text-4xl font-black text-white">{simResult.score}</div>
                  <div className="text-[11px] text-slate-400">/ 100 Lead Score</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-emerald-400">{simResult.conversionProbability}%</div>
                  <div className="text-[11px] text-slate-400">Win Probability</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-indigo-300">${simValue.toLocaleString()}</div>
                  <div className="text-[11px] text-slate-400">Est. Pipeline Value</div>
                </div>
              </div>

              {/* Recommended Next Step */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Next Tactical Action</span>
                </span>
                <p className="text-xs text-slate-200 bg-slate-950 p-3.5 rounded-xl border border-slate-800 leading-relaxed font-medium">
                  {simResult.action}
                </p>
              </div>

              {/* Multi-Channel Outreach Selector */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Instant Multi-Channel Outreach Drafts
                  </span>
                  <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800 text-[11px] font-semibold">
                    <button
                      onClick={() => setActiveChannelTab('email')}
                      className={`px-2.5 py-1 rounded-lg transition-colors ${
                        activeChannelTab === 'email' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Email Pitch
                    </button>
                    <button
                      onClick={() => setActiveChannelTab('whatsapp')}
                      className={`px-2.5 py-1 rounded-lg transition-colors ${
                        activeChannelTab === 'whatsapp' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      WhatsApp
                    </button>
                    <button
                      onClick={() => setActiveChannelTab('linkedin')}
                      className={`px-2.5 py-1 rounded-lg transition-colors ${
                        activeChannelTab === 'linkedin' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      LinkedIn InMail
                    </button>
                  </div>
                </div>

                {/* Pitch Body Preview */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3 relative group">
                  {activeChannelTab === 'email' && (
                    <div className="space-y-2 text-xs">
                      <div className="text-[11px] text-slate-400 font-semibold">
                        <span className="text-indigo-400">Subject: </span>
                        {simResult.channelPitches.email.subject}
                      </div>
                      <pre className="font-sans whitespace-pre-wrap text-slate-200 text-xs leading-relaxed">
                        {simResult.channelPitches.email.body}
                      </pre>
                    </div>
                  )}

                  {activeChannelTab === 'whatsapp' && (
                    <p className="text-xs text-slate-200 leading-relaxed font-sans">
                      {simResult.channelPitches.whatsapp}
                    </p>
                  )}

                  {activeChannelTab === 'linkedin' && (
                    <p className="text-xs text-slate-200 leading-relaxed font-sans">
                      {simResult.channelPitches.linkedin}
                    </p>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyPitch(
                          activeChannelTab === 'email'
                            ? `${simResult.channelPitches.email.subject}\n\n${simResult.channelPitches.email.body}`
                            : activeChannelTab === 'whatsapp'
                            ? simResult.channelPitches.whatsapp
                            : simResult.channelPitches.linkedin
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedPitch ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedPitch ? 'Copied to Clipboard' : 'Copy Pitch'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Pipeline Showcase with Graphic Asset */}
      <section className="py-24 px-6 max-w-6xl mx-auto z-10 relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-950/80 border border-violet-800 text-[11px] font-bold text-violet-300">
              <Cpu className="w-3.5 h-3.5" />
              <span>Predictive Intelligence</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Turn Inactive Pipeline Into Predictable Revenue
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Traditional CRMs are static databases that require manual data entry. LeadPilot continuously evaluates deal health, calculates velocity drop-offs, and prompts your account executives before opportunities go cold.
            </p>
            <ul className="space-y-3 text-xs text-slate-200">
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Automated detection of deal stalls & stagnant negotiation stages</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>AI response suggestions tailored to specific prospect objections</span>
              </li>
              <li className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Instant single-click conversion from lead to customer account</span>
              </li>
            </ul>

            <div className="pt-2">
              <NavLink
                to="/auth?tab=signup"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all"
              >
                <span>Explore Deal Acceleration</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl group">
              <img
                src={aiPipelineImg}
                alt="AI Sales Pipeline Optimization Graphic"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover rounded-3xl group-hover:scale-105 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Dynamic AI Neural Routing</span>
                  <span className="text-emerald-400 font-semibold">+43% Deal Conversion</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Live Pipeline Kanban Preview */}
      <section id="live-kanban" className="py-24 px-6 bg-slate-900/50 border-t border-slate-800 relative z-10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              Live Stage Workflow
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Interactive Visual Pipeline
            </h2>
            <p className="text-sm text-slate-400">
              Click the arrows on any deal card below to test moving opportunities across stages in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Column 1: New Leads */}
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  <span>New Leads</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  {kanbanDeals.filter(d => d.stage === 'new').length}
                </span>
              </div>
              <div className="space-y-2.5">
                {kanbanDeals.filter(d => d.stage === 'new').map(deal => (
                  <div key={deal.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{deal.title}</span>
                      <span className="text-emerald-400 font-bold text-[11px]">{deal.score} Score</span>
                    </div>
                    <div className="text-xs text-slate-400">{deal.val} • {deal.rep}</div>
                    <button
                      onClick={() => moveKanbanDeal(deal.id, 'contacted')}
                      className="w-full py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800 text-[10px] font-bold text-indigo-300 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Move to Contacted</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 2: Contacted */}
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  <span>Contacted</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  {kanbanDeals.filter(d => d.stage === 'contacted').length}
                </span>
              </div>
              <div className="space-y-2.5">
                {kanbanDeals.filter(d => d.stage === 'contacted').map(deal => (
                  <div key={deal.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{deal.title}</span>
                      <span className="text-indigo-400 font-bold text-[11px]">{deal.score} Score</span>
                    </div>
                    <div className="text-xs text-slate-400">{deal.val} • {deal.rep}</div>
                    <button
                      onClick={() => moveKanbanDeal(deal.id, 'proposal')}
                      className="w-full py-1 rounded-lg bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800 text-[10px] font-bold text-indigo-300 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Move to Proposal</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 3: Proposal Sent */}
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-violet-400" />
                  <span>Proposal Sent</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  {kanbanDeals.filter(d => d.stage === 'proposal').length}
                </span>
              </div>
              <div className="space-y-2.5">
                {kanbanDeals.filter(d => d.stage === 'proposal').map(deal => (
                  <div key={deal.id} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{deal.title}</span>
                      <span className="text-violet-400 font-bold text-[11px]">{deal.score} Score</span>
                    </div>
                    <div className="text-xs text-slate-400">{deal.val} • {deal.rep}</div>
                    <button
                      onClick={() => moveKanbanDeal(deal.id, 'negotiation')}
                      className="w-full py-1 rounded-lg bg-violet-950/80 hover:bg-violet-900 border border-violet-800 text-[10px] font-bold text-violet-300 flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Move to Negotiation</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Column 4: Negotiation / Won */}
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Negotiation / Closing</span>
                </span>
                <span className="text-[10px] text-slate-400">
                  {kanbanDeals.filter(d => d.stage === 'negotiation').length}
                </span>
              </div>
              <div className="space-y-2.5">
                {kanbanDeals.filter(d => d.stage === 'negotiation').map(deal => (
                  <div key={deal.id} className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/60 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">{deal.title}</span>
                      <span className="text-emerald-400 font-bold text-[11px]">{deal.score} Score</span>
                    </div>
                    <div className="text-xs text-slate-300 font-semibold">{deal.val} • Ready for Contract</div>
                    <div className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Ready to Close in CRM</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROI & Business Value Calculator */}
      <section id="roi-calculator" className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              Financial Impact Model
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Calculate Your Revenue Acceleration
            </h2>
            <p className="text-sm text-slate-400">
              Adjust your team size and monthly deal flow to calculate the projected hours saved and annual revenue increase.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Sliders Box */}
            <div className="lg:col-span-6 bg-slate-900 border border-slate-800 p-7 rounded-3xl space-y-6 shadow-xl">
              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-200">Active Sales Reps / AEs</span>
                  <span className="text-indigo-400 text-sm font-black">{repsCount} Team Members</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="40"
                  value={repsCount}
                  onChange={e => setRepsCount(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-200">New Qualified Leads / Month</span>
                  <span className="text-indigo-400 text-sm font-black">{monthlyLeads} Leads</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="800"
                  step="10"
                  value={monthlyLeads}
                  onChange={e => setMonthlyLeads(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold mb-2">
                  <span className="text-slate-200">Average Contract Value (ACV)</span>
                  <span className="text-indigo-400 text-sm font-black">${avgDealSize.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="5000"
                  max="200000"
                  step="5000"
                  value={avgDealSize}
                  onChange={e => setAvgDealSize(Number(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>

            {/* Calculated Output Card */}
            <div className="lg:col-span-6 bg-gradient-to-br from-indigo-950/80 via-slate-900 to-slate-950 border border-indigo-700/50 p-8 rounded-3xl space-y-6 shadow-2xl">
              <div className="space-y-1">
                <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  Projected Annual Revenue Increase
                </span>
                <div className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                  +${additionalRevenueYear.toLocaleString()}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Based on a conservative 4.5% conversion acceleration from faster lead qualification and automated multi-channel follow-ups.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-black text-emerald-400">+{totalHoursSavedMonth} hrs</div>
                  <div className="text-[11px] text-slate-400 mt-1">Admin Time Saved / Month</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="text-2xl font-black text-indigo-300">+{additionalDealsYear} Deals</div>
                  <div className="text-[11px] text-slate-400 mt-1">Additional Closed Deals / Year</div>
                </div>
              </div>

              <NavLink
                to="/auth?tab=signup"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-600/30"
              >
                <span>Unlock Pipeline Acceleration</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Success & Executive Testimonial */}
      <section className="py-24 px-6 bg-slate-900/40 border-t border-slate-800 relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
              <img
                src={salesSuccessImg}
                alt="Enterprise Sales Executive Team"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover"
              />
            </div>

            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>

              <blockquote className="text-xl sm:text-2xl font-bold text-white leading-relaxed">
                "LeadPilot transformed how our 12 Account Executives handle inbounds. Instead of spending 2 hours each morning guessing who to contact, the AI scoring ranks the top deals and drafts the follow-up copy immediately. We saw a 38% increase in closed-won contracts in the first quarter."
              </blockquote>

              <div className="flex items-center gap-4 pt-2">
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center font-black text-white text-sm">
                  MR
                </div>
                <div>
                  <div className="font-extrabold text-white text-sm">Marcus Reynolds</div>
                  <div className="text-xs text-slate-400">VP of Global Sales, DataScale Technologies</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6 relative z-10">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              Predictable Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Plans That Scale With Your Revenue Team
            </h2>
            <p className="text-sm text-slate-400">
              No hidden fees. Full access to AI lead qualification and pipeline automation on all plans.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Starter Plan */}
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-8 flex flex-col justify-between hover:border-slate-700 transition-all">
              <div className="space-y-5">
                <div>
                  <h3 className="font-extrabold text-lg text-white">Starter</h3>
                  <p className="text-xs text-slate-400 mt-1">For founders & solo Account Executives</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-white">$29</span>
                  <span className="text-xs text-slate-400">/ user / mo</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-300 pt-4 border-t border-slate-800">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Up to 500 active leads</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>AI Lead Scoring Engine</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Visual Kanban Pipeline</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Email & Task Automation</span>
                  </li>
                </ul>
              </div>

              <NavLink
                to="/auth?tab=signup"
                className="w-full py-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-white font-bold text-xs text-center transition-all"
              >
                Choose Starter
              </NavLink>
            </div>

            {/* Growth Plan (Popular) */}
            <div className="bg-gradient-to-b from-indigo-950/80 via-slate-900 to-slate-950 border-2 border-indigo-500/80 p-8 rounded-3xl space-y-8 flex flex-col justify-between shadow-2xl relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-[10px] font-black uppercase tracking-widest shadow-md">
                Most Popular for Teams
              </div>

              <div className="space-y-5">
                <div>
                  <h3 className="font-extrabold text-lg text-white">Growth Team</h3>
                  <p className="text-xs text-slate-300 mt-1">For expanding B2B sales organizations</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-white">$69</span>
                  <span className="text-xs text-slate-300">/ user / mo</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-200 pt-4 border-t border-indigo-900/50">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Unlimited active leads & companies</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Multi-Channel Outreach (Email, WhatsApp, LinkedIn)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Natural Language CRM Co-Pilot</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Team Leaderboards & Win Rate Analytics</span>
                  </li>
                </ul>
              </div>

              <NavLink
                to="/auth?tab=signup"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs text-center transition-all shadow-lg shadow-indigo-600/35"
              >
                Start Free Trial
              </NavLink>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl space-y-8 flex flex-col justify-between hover:border-slate-700 transition-all">
              <div className="space-y-5">
                <div>
                  <h3 className="font-extrabold text-lg text-white">Enterprise</h3>
                  <p className="text-xs text-slate-400 mt-1">For multi-team enterprise sales divisions</p>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-white">$149</span>
                  <span className="text-xs text-slate-400">/ user / mo</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-300 pt-4 border-t border-slate-800">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Custom AI Qualification Rules & Weighting</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Role Permissions & Full Audit Logs</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Dedicated SMTP & CRM Data Export</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Priority Support & Dedicated Account Manager</span>
                  </li>
                </ul>
              </div>

              <NavLink
                to="/auth?tab=signup"
                className="w-full py-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-white font-bold text-xs text-center transition-all"
              >
                Contact Enterprise
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions Accordion */}
      <section id="faq" className="py-24 px-6 max-w-4xl mx-auto space-y-12 relative z-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
            Clear Answers
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div
                key={index}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <span className="font-bold text-sm text-white">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-indigo-400' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-slate-400 leading-relaxed border-t border-slate-800/80 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Conversion Banner */}
      <section className="py-20 px-6 relative z-10">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-700 to-violet-900 p-8 sm:p-12 text-center space-y-6 shadow-2xl border border-indigo-400/30">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Ready to Supercharge Your B2B Revenue Engine?
          </h2>
          <p className="max-w-xl mx-auto text-sm text-indigo-100 leading-relaxed">
            Create your account in seconds, import your contacts or test with sample templates, and experience predictive lead scoring right now.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <NavLink
              to="/auth?tab=signup"
              className="px-8 py-3.5 rounded-xl bg-white text-slate-950 hover:bg-slate-100 font-extrabold text-xs shadow-lg flex items-center gap-2 transition-all"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </NavLink>
            <button
              onClick={() => handleDemoAccess('manager')}
              className="px-7 py-3.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-950 text-white font-bold text-xs border border-indigo-400/40 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>Launch Live Demo</span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-slate-900 text-xs text-slate-400 bg-slate-950 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center">
            <LeadPilotLogo size="sm" variant="dark" subtitle="© 2026 LeadPilot Technologies Inc." />
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#how-it-works" className="hover:text-white transition-colors">Workflow</a>
            <a href="#scoring-sandbox" className="hover:text-white transition-colors">AI Sandbox</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <NavLink to="/auth?tab=login" className="hover:text-white transition-colors">Sign In</NavLink>
            <button onClick={() => handleDemoAccess('manager')} className="text-indigo-400 hover:text-indigo-300 font-semibold">
              Instant Demo
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
