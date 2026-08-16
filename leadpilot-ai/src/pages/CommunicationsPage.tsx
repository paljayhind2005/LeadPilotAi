import React, { useState, useEffect } from 'react';
import { useCRM } from '../context/CRMContext';
import { api } from '../lib/api';
import { Communication } from '../types';
import {
  MessageSquare,
  Mail,
  Send,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  Plus
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CommunicationsPage: React.FC = () => {
  const { addToast } = useCRM();
  const navigate = useNavigate();

  const [communications, setCommunications] = useState<Communication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterChannel, setFilterChannel] = useState<'all' | 'email' | 'whatsapp' | 'call' | 'linkedin'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getCommunications();
      setCommunications(data);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Error', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  const filtered = communications.filter(c => {
    const matchesChannel = filterChannel === 'all' || c.channel === filterChannel;
    const matchesSearch =
      c.leadName.toLowerCase().includes(search.toLowerCase()) ||
      (c.subject && c.subject.toLowerCase().includes(search.toLowerCase())) ||
      c.content.toLowerCase().includes(search.toLowerCase()) ||
      c.companyName?.toLowerCase().includes(search.toLowerCase());
    return matchesChannel && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Communications Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {communications.length} Logged
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Omnichannel outreach history across Email, WhatsApp, Calls, and LinkedIn touches
          </p>
        </div>

        <button
          onClick={() => navigate('/leads')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New AI Outreach Draft</span>
        </button>
      </div>

      {/* Filter and search bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search messages, subjects, leads..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden"
          />
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto">
          {['all', 'email', 'whatsapp', 'call', 'linkedin'].map(ch => (
            <button
              key={ch}
              onClick={() => setFilterChannel(ch as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors ${
                filterChannel === ch
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      {/* Timeline List */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-xs overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400">
            No communications found matching the criteria.
          </div>
        ) : (
          filtered.map(comm => {
            const isEmail = comm.channel === 'email';
            const isWhatsApp = comm.channel === 'whatsapp';

            return (
              <div key={comm.id} className="p-5 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs ${
                        isEmail
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                          : isWhatsApp
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                      }`}
                    >
                      {isEmail ? <Mail className="w-4 h-4" /> : isWhatsApp ? <MessageSquare className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/leads/${comm.leadId}`)}
                          className="font-bold text-xs text-slate-900 dark:text-slate-100 hover:text-indigo-600 hover:underline"
                        >
                          {comm.leadName}
                        </button>
                        {comm.companyName && (
                          <span className="text-xs text-slate-400">• {comm.companyName}</span>
                        )}
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {comm.channel}
                        </span>
                      </div>
                      {comm.subject && (
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                          {comm.subject}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right text-[11px] text-slate-400">
                    <p>{new Date(comm.sentAt).toLocaleDateString()}</p>
                    <p className="text-[10px]">{new Date(comm.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>

                <div className="pl-12">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans whitespace-pre-wrap">
                    {comm.content}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                    <span>Sent by: <strong className="text-slate-600 dark:text-slate-300">{comm.senderName}</strong></span>
                    <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Status: Delivered & Logged
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
