import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { Sparkles, LayoutDashboard, Kanban, Bot, MessageSquare, BarChart3, ArrowRight, ArrowLeft, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TOUR_STEPS = [
  {
    icon: Sparkles,
    badge: 'Welcome to LeadPilot AI',
    title: 'Turn Every Lead into the Right Next Action',
    description:
      'LeadPilot AI is an enterprise B2B Lead Management & CRM SaaS engineered to eliminate pipeline drop-off through predictive AI qualification, automated multi-channel cadences, and continuous sales intelligence.',
    tip: 'Toggle between Admin, Manager, and Sales Rep roles at any time to experience personalized workspaces.'
  },
  {
    icon: LayoutDashboard,
    badge: 'AI Sales Command Center',
    title: 'Live Executive Metrics & Priority Lead Feed',
    description:
      'Monitor pipeline velocity, win rates, won revenue, and live AI intelligence cards flagging high-value opportunities and stalling proposals before revenue leaks.',
    tip: 'Our Gemini-powered scoring engine rates leads from 0-100 and suggests immediate tactical next steps.'
  },
  {
    icon: Kanban,
    badge: 'Predictive Visual Pipeline',
    title: 'Dynamic Stage Management & Revenue Aggregation',
    description:
      'Move deals seamlessly across New, Contacted, Qualified, Proposal, Negotiation, and Won stages with real-time revenue calculations per column.',
    tip: 'Click any deal to open its 360-degree CRM Profile with complete conversation history and AI recommendations.'
  },
  {
    icon: MessageSquare,
    badge: 'AI Outreach Composer',
    title: 'High-Converting Multi-Channel Touchpoints',
    description:
      'Draft hyper-personalized Email, WhatsApp, and LinkedIn messages in seconds. Choose from Professional, Friendly, Persuasive, or Concise executive tones.',
    tip: 'Supports simulated one-click message dispatch directly into the audit timeline.'
  },
  {
    icon: Bot,
    badge: 'Natural Language CRM Assistant',
    title: 'Instant Intelligence on Your Pipeline Data',
    description:
      'Ask questions in natural English: "Show leads with score above 80", "Which follow-ups are due today?", or "Draft an executive re-engagement note for Apex Logistics".',
    tip: 'Fully grounded in your active database with zero hallucination.'
  },
  {
    icon: BarChart3,
    badge: 'Deep Analytics & Conversion Engine',
    title: 'Data-Driven Revenue Optimization',
    description:
      'Uncover your highest ROI acquisition channels, track individual sales rep win rates, analyze stage conversion drop-offs, and accelerate deal cycle velocity.',
    tip: 'Includes full CSV import with duplicate detection, CSV export, and role-based audit logs.'
  }
];

export const ProductTourModal: React.FC = () => {
  const { isTourOpen, closeTour } = useCRM();
  const [currentStep, setCurrentStep] = useState(0);

  if (!isTourOpen) return null;

  const step = TOUR_STEPS[currentStep];
  const Icon = step.icon;
  const isLast = currentStep === TOUR_STEPS.length - 1;

  const handleNext = () => {
    if (isLast) {
      closeTour();
      setCurrentStep(0);
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-xl w-full overflow-hidden text-slate-800 dark:text-slate-100"
      >
        {/* Step Indicator & Close */}
        <div className="px-6 pt-5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {TOUR_STEPS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === currentStep
                    ? 'w-7 bg-indigo-600 dark:bg-indigo-400'
                    : idx < currentStep
                    ? 'w-2 bg-indigo-200 dark:bg-indigo-900'
                    : 'w-2 bg-slate-200 dark:bg-slate-800'
                }`}
              />
            ))}
          </div>
          <button
            onClick={() => {
              closeTour();
              setCurrentStep(0);
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Card */}
        <div className="p-6 pt-4 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-800/60">
            <Icon className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <span className="inline-block px-2.5 py-1 rounded-md text-[11px] font-bold tracking-wider uppercase bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {step.badge}
            </span>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              {step.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {step.description}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Pro Tip: </span>
              {step.tip}
            </div>
          </div>
        </div>

        {/* Footer controls */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStep === 0}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors disabled:opacity-30"
          >
            <div className="flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </div>
          </button>

          <div className="text-xs text-slate-400 font-medium">
            Step {currentStep + 1} of {TOUR_STEPS.length}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all"
          >
            <span>{isLast ? 'Get Started' : 'Next'}</span>
            {isLast ? <Check className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
