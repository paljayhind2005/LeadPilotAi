import React, { useState } from 'react';
import { Lead } from '../../types';
import { api } from '../../lib/api';
import { useCRM } from '../../context/CRMContext';
import { useAuth } from '../../context/AuthContext';
import { Sparkles, Mail, MessageSquare, Send, Copy, RefreshCw, X, Check, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AIMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead;
  onMessageLogged?: () => void;
}

export const AIMessageModal: React.FC<AIMessageModalProps> = ({
  isOpen,
  onClose,
  lead,
  onMessageLogged
}) => {
  const { addToast } = useCRM();
  const { user } = useAuth();

  const [channel, setChannel] = useState<'email' | 'whatsapp' | 'linkedin'>('email');
  const [tone, setTone] = useState<'Professional' | 'Friendly' | 'Persuasive' | 'Concise'>('Professional');
  const [purpose, setPurpose] = useState<'First outreach' | 'Follow-up' | 'Proposal follow-up' | 'Re-engagement' | 'Meeting request' | 'Thank you'>('Follow-up');
  const [customInstructions, setCustomInstructions] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [callToAction, setCallToAction] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const generateContent = async () => {
    setIsGenerating(true);
    try {
      const res = await api.generateMessage({
        lead,
        channel,
        tone,
        purpose,
        repName: user?.name || 'Sarah Jenkins',
        customInstructions
      });

      setSubject(res.subject || '');
      setContent(res.content || '');
      setCallToAction(res.callToAction || '');
      addToast({
        type: 'success',
        title: 'AI Message Generated',
        message: `Tailored ${channel} draft created for ${lead.fullName}.`
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Generation Failed',
        message: err.message || 'Could not generate message.'
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    const fullText = channel === 'email' && subject ? `Subject: ${subject}\n\n${content}` : content;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    addToast({
      type: 'success',
      title: 'Copied to Clipboard',
      message: 'Message copied successfully.'
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogAndSend = async () => {
    if (!content.trim()) {
      addToast({ type: 'warning', title: 'Empty Content', message: 'Generate or write a message first.' });
      return;
    }

    setIsSending(true);
    try {
      await api.sendCommunication({
        leadId: lead.id,
        leadName: lead.fullName,
        companyName: lead.company,
        channel,
        direction: 'outbound',
        subject: channel === 'email' ? subject : undefined,
        content,
        status: 'sent',
        senderId: user?.id || 'user-sales',
        senderName: user?.name || 'Sarah Jenkins',
        isSimulated: true
      });

      addToast({
        type: 'success',
        title: 'Outreach Logged & Dispatched',
        message: `Simulated ${channel} logged to activity timeline.`
      });

      if (onMessageLogged) {
        onMessageLogged();
      }
      onClose();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Error Logging Communication',
        message: err.message
      });
    } finally {
      setIsSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">AI Sales Message Generator</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Personalized for <span className="font-semibold text-slate-700 dark:text-slate-200">{lead.fullName}</span> ({lead.company})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* Channel Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Select Channel
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'email', label: 'Email', icon: Mail },
                { id: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
                { id: 'linkedin', label: 'LinkedIn', icon: Send }
              ].map(item => {
                const Icon = item.icon;
                const isSelected = channel === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setChannel(item.id as any)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                      isSelected
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-700 dark:bg-indigo-950/40 dark:border-indigo-500 dark:text-indigo-300 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600 dark:border-slate-800 dark:text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tone & Purpose */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Tone
              </label>
              <select
                value={tone}
                onChange={e => setTone(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden"
              >
                <option value="Professional">Professional & Authoritative</option>
                <option value="Friendly">Friendly & Consultative</option>
                <option value="Persuasive">Persuasive & ROI-Driven</option>
                <option value="Concise">Concise & Direct (Executive)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Outreach Purpose
              </label>
              <select
                value={purpose}
                onChange={e => setPurpose(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden"
              >
                <option value="First outreach">First Cold / Warm Outreach</option>
                <option value="Follow-up">Standard Follow-up</option>
                <option value="Proposal follow-up">Proposal & Pricing Follow-up</option>
                <option value="Re-engagement">Re-engagement (Cold Lead)</option>
                <option value="Meeting request">Meeting / Demo Request</option>
                <option value="Thank you">Thank You / Post-Meeting Note</option>
              </select>
            </div>
          </div>

          {/* Custom prompt guidance */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Specific Angles or Context (Optional)
            </label>
            <input
              type="text"
              value={customInstructions}
              onChange={e => setCustomInstructions(e.target.value)}
              placeholder="e.g. Mention 20% Q3 discount or highlight our SOC2 compliance"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs focus:ring-2 focus:ring-indigo-500 outline-hidden"
            />
          </div>

          {/* Generate Trigger */}
          <div className="flex justify-between items-center pt-1">
            <button
              type="button"
              onClick={generateContent}
              disabled={isGenerating}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-all disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Generating with Gemini AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  {content ? 'Regenerate Content' : 'Generate AI Message'}
                </>
              )}
            </button>

            {content && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-medium flex items-center gap-1.5 text-slate-600 dark:text-slate-300 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            )}
          </div>

          {/* Generated Message Editor */}
          {content && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 space-y-3"
            >
              {channel === 'email' && (
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                    Subject Line
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-hidden"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase mb-1">
                  Message Body (Editable)
                </label>
                <textarea
                  rows={channel === 'whatsapp' ? 4 : 8}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-hidden resize-y leading-relaxed"
                />
              </div>

              {callToAction && (
                <div className="flex items-center gap-2 text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1.5 rounded-lg border border-indigo-100 dark:border-indigo-900/50">
                  <span className="font-semibold">Suggested Call to Action:</span>
                  <span>{callToAction}</span>
                </div>
              )}
            </motion.div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-1.5 text-slate-500 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Review before sending. Human in the loop guaranteed.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleLogAndSend}
              disabled={!content || isSending}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-xs font-semibold flex items-center gap-2 shadow-xs transition-all disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
              {isSending ? 'Logging...' : 'Send & Log Communication'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
