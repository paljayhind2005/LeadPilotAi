import React, { useState, useRef, useEffect } from 'react';
import { useCRM } from '../context/CRMContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import {
  Bot,
  Send,
  Sparkles,
  RefreshCw,
  User,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  Clock,
  Briefcase,
  Layers,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedPrompts?: string[];
  relatedLeadIds?: string[];
}

const PRESET_QUESTIONS = [
  {
    title: 'High-Value Leads At Risk',
    prompt: 'Which high-value leads (score > 80) have had no interaction in the last 48 hours?',
    icon: AlertCircle
  },
  {
    title: 'Revenue Pipeline Summary',
    prompt: 'Summarize our active deals in Negotiation and Proposal stages with conversion probability.',
    icon: TrendingUp
  },
  {
    title: 'Top Performing Lead Sources',
    prompt: 'Which lead sources (LinkedIn, Inbound, Referrals) yield the highest deal velocity this month?',
    icon: Zap
  },
  {
    title: 'Follow-ups Due Today',
    prompt: 'Show me all scheduled follow-ups and priority tasks assigned for today.',
    icon: Clock
  }
];

export const AIAssistantPage: React.FC = () => {
  const { user } = useAuth();
  const { addToast } = useCRM();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello ${user?.name || 'there'}! I am **LeadPilot AI**, your intelligent B2B sales co-pilot. I analyze your live pipeline, lead scoring signals, and follow-up activities to give you actionable revenue recommendations. \n\nWhat would you like to explore today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedPrompts: [
        'Which high-value leads need attention today?',
        'Give me an executive summary of our active pipeline',
        'Draft a re-engagement outreach for stalled enterprise deals'
      ]
    }
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || loading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await api.askAIAssistant({
        question: query,
        userRole: user?.role,
        userName: user?.name
      });

      const aiMessage: Message = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedPrompts: response.suggestedPrompts,
        relatedLeadIds: response.relatedLeadIds
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Assistant Error',
        message: err.message || 'Failed to query AI Assistant.'
      });

      const errorMessage: Message = {
        id: `assistant-err-${Date.now()}`,
        sender: 'assistant',
        text: 'I encountered an issue connecting to the AI scoring engine. Please try asking again in a moment.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 flex items-center gap-2">
              LeadPilot AI Sales Co-Pilot
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold uppercase tracking-wider">
                Live Gemini 2.5
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ask natural language questions about leads, deals, revenue forecast, or outreach drafts.
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            setMessages([
              {
                id: 'welcome-reset',
                sender: 'assistant',
                text: 'Conversation reset. How can I assist you with your pipeline today?',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                suggestedPrompts: [
                  'Which leads have the highest win probability?',
                  'Summarize deals in Negotiation stage',
                  'What are the best follow-up actions for today?'
                ]
              }
            ])
          }
          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Preset 1-Click Suggestion Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 shrink-0">
        {PRESET_QUESTIONS.map((q, idx) => {
          const Icon = q.icon;
          return (
            <button
              key={idx}
              onClick={() => handleSendMessage(q.prompt)}
              className="p-2.5 text-left rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 hover:shadow-xs transition-all flex items-start gap-2.5 group"
            >
              <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform shrink-0">
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {q.title}
                </p>
                <p className="text-[10px] text-slate-500 truncate">{q.prompt}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 overflow-y-auto space-y-4 shadow-xs">
        {messages.map(msg => {
          const isUser = msg.sender === 'user';

          return (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 space-y-2.5 ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-xs shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 rounded-tl-xs border border-slate-200 dark:border-slate-700/60'
                }`}
              >
                <div className="text-xs leading-relaxed whitespace-pre-wrap">
                  {msg.text}
                </div>

                {/* Related Lead Quick Links */}
                {msg.relatedLeadIds && msg.relatedLeadIds.length > 0 && (
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-wrap gap-1.5 items-center">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      Direct Lead Action:
                    </span>
                    {msg.relatedLeadIds.map(leadId => (
                      <button
                        key={leadId}
                        onClick={() => navigate(`/leads/${leadId}`)}
                        className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-semibold text-[10px] hover:underline flex items-center gap-1"
                      >
                        <span>View Deal Profile</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Suggested follow-up prompts */}
                {msg.suggestedPrompts && msg.suggestedPrompts.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {msg.suggestedPrompts.map((promptText, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => handleSendMessage(promptText)}
                        className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors shadow-2xs"
                      >
                        💡 {promptText}
                      </button>
                    ))}
                  </div>
                )}

                <div
                  className={`text-[9px] text-right font-mono ${
                    isUser ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold shadow-xs">
                  {user?.name ? user.name[0].toUpperCase() : 'U'}
                </div>
              )}
            </motion.div>
          );
        })}

        {loading && (
          <div className="flex gap-3 items-center text-xs text-slate-500 dark:text-slate-400">
            <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 animate-pulse">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-600" />
              <span>Analyzing live CRM data & formulating response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask anything about your pipeline, leads, scores, or draft sales emails..."
          className="flex-1 px-4 py-2.5 text-xs bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden"
        />

        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send Query</span>
        </button>
      </form>
    </div>
  );
};
