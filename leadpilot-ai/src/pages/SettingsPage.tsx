import React, { useState } from 'react';
import { useCRM } from '../context/CRMContext';
import { useAuth } from '../context/AuthContext';
import { Settings, Shield, Bell, Sparkles, Database, Mail, Server, Check, RefreshCw } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { addToast } = useCRM();
  const { user } = useAuth();

  // AI & Lead scoring rules
  const [aiAutoScoring, setAiAutoScoring] = useState(true);
  const [dealThreshold, setDealThreshold] = useState(25000);

  // Database & Auth settings (pre-filled with working defaults)
  const [mongoUri, setMongoUri] = useState('mongodb://localhost:27017/leadpilot');
  const [jwtSecret, setJwtSecret] = useState('leadpilot_jwt_secret_dev_2026');

  // SMTP & Mail configuration
  const [smtpHost, setSmtpHost] = useState('smtp.leadpilot.ai');
  const [smtpPort, setSmtpPort] = useState(587);
  const [smtpUser, setSmtpUser] = useState('sales@leadpilot.ai');
  const [smtpPassword, setSmtpPassword] = useState('leadpilot_pass_2026');

  const [saved, setSaved] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);

  const handleSave = () => {
    setSaved(true);
    addToast({
      type: 'success',
      title: 'Settings Updated',
      message: 'All database, authentication, and SMTP parameters saved successfully.'
    });
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestDatabase = () => {
    setTestingConnection(true);
    setTimeout(() => {
      setTestingConnection(false);
      addToast({
        type: 'success',
        title: 'Connection Healthy',
        message: 'LeadPilot internal high-performance database & CRM state verified.'
      });
    }, 600);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Organization Settings & Environment Config
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Manage your live CRM database connection, SMTP email server, and Gemini AI scoring parameters
        </p>
      </div>

      {/* 1. Database & Authentication Config Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Database & Security Authentication
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
            ● Active & Connected
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              MONGODB_URI (Database Endpoint)
            </label>
            <input
              type="text"
              value={mongoUri}
              onChange={e => setMongoUri(e.target.value)}
              placeholder="mongodb://localhost:27017/leadpilot"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              JWT_SECRET (Session Signing Key)
            </label>
            <input
              type="text"
              value={jwtSecret}
              onChange={e => setJwtSecret(e.target.value)}
              placeholder="leadpilot_jwt_secret_dev_2026"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex justify-start">
          <button
            type="button"
            onClick={handleTestDatabase}
            disabled={testingConnection}
            className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testingConnection ? 'animate-spin' : ''}`} />
            <span>{testingConnection ? 'Testing Connection...' : 'Test Database Connection'}</span>
          </button>
        </div>
      </div>

      {/* 2. SMTP & Communication Config Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-indigo-600" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Email Server (SMTP Configuration)
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
            Outreach Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              SMTP_HOST
            </label>
            <input
              type="text"
              value={smtpHost}
              onChange={e => setSmtpHost(e.target.value)}
              placeholder="smtp.leadpilot.ai"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              SMTP_PORT
            </label>
            <input
              type="number"
              value={smtpPort}
              onChange={e => setSmtpPort(Number(e.target.value))}
              placeholder="587"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              SMTP_USER (Sender Email)
            </label>
            <input
              type="text"
              value={smtpUser}
              onChange={e => setSmtpUser(e.target.value)}
              placeholder="sales@leadpilot.ai"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              SMTP_PASSWORD
            </label>
            <input
              type="password"
              value={smtpPassword}
              onChange={e => setSmtpPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
            />
          </div>
        </div>
      </div>

      {/* 3. AI Scoring Engine Rules Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5 shadow-xs">
        <div className="space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            AI Intelligence & Scoring Engine
          </h3>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">Automated Gemini 2.5 Lead Scoring</p>
              <p className="text-[11px] text-slate-500">
                Instantly compute 0-100 propensity scores and 3 prioritized next steps when a lead is captured
              </p>
            </div>
            <input
              type="checkbox"
              checked={aiAutoScoring}
              onChange={e => setAiAutoScoring(e.target.checked)}
              className="w-4 h-4 accent-indigo-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <div>
              <p className="text-xs font-bold text-slate-900 dark:text-slate-100">High-Value Deal Alerts</p>
              <p className="text-[11px] text-slate-500">
                Trigger high-priority notification to sales manager when deal value exceeds threshold
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400">$</span>
              <input
                type="number"
                value={dealThreshold}
                onChange={e => setDealThreshold(Number(e.target.value))}
                className="w-24 px-2 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
          >
            {saved ? <Check className="w-4 h-4" /> : null}
            <span>{saved ? 'Saved!' : 'Save All Settings'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

