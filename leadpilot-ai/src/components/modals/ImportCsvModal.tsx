import React, { useState } from 'react';
import { useCRM } from '../../context/CRMContext';
import { api } from '../../lib/api';
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, Download, X, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface ImportCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const ImportCsvModal: React.FC<ImportCsvModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const { addToast } = useCRM();

  const [csvText, setCsvText] = useState('');
  const [parsedLeads, setParsedLeads] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importSummary, setImportSummary] = useState<any | null>(null);

  const sampleCsv = `Full Name,Company,Job Title,Email,Phone,Industry,Lead Source,Status,Deal Value,Notes
David Reynolds,Apex Global Logistics,Chief Supply Chain Officer,david.reynolds@apexlogistics.com,+1 (555) 301-4491,Logistics & Supply Chain,LinkedIn,Qualified,85000,Looking to automate fleet qualification
Dr. Arthur Sterling,Vitalis Health Systems,Chief Medical Information Officer,arthur.sterling@vitalishealth.org,+1 (555) 492-8812,Healthcare & MedTech,Website,Negotiation,120000,Requires HIPAA BAA compliance
Maya Lin,OmniRetail Solutions,VP of E-Commerce Growth,maya.lin@omniretail.io,+1 (555) 782-9903,E-Commerce & Retail Tech,Referral,Proposal,64000,Needs Shopify Plus integration
Alexander Wright,HyperScale Cloud,Director of DevOps,a.wright@hyperscalecloud.net,+1 (555) 912-3341,Cloud Infrastructure,Cold Outreach,Contacted,42000,Scaling Kubernetes infrastructure`;

  const handleDownloadSample = () => {
    const blob = new Blob([sampleCsv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leadpilot-import-sample.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = event => {
      const content = event.target?.result as string;
      setCsvText(content);
      parseCsv(content);
    };
    reader.readAsText(file);
  };

  const parseCsv = (text: string) => {
    const lines = text.trim().split('\n');
    if (lines.length <= 1) return;

    const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, '').toLowerCase());
    const leads: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Handle simple CSV parsing
      const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''));
      const obj: any = {};

      headers.forEach((header, idx) => {
        const val = values[idx] || '';
        if (header.includes('name')) obj.fullName = val;
        else if (header.includes('company')) obj.company = val;
        else if (header.includes('title')) obj.jobTitle = val;
        else if (header.includes('email')) obj.email = val;
        else if (header.includes('phone')) obj.phone = val;
        else if (header.includes('industry')) obj.industry = val;
        else if (header.includes('source')) obj.leadSource = val || 'Website';
        else if (header.includes('status')) obj.leadStatus = val || 'New';
        else if (header.includes('value') || header.includes('deal')) obj.estimatedDealValue = Number(val) || 25000;
        else if (header.includes('note')) obj.notes = val;
      });

      if (obj.fullName && obj.company) {
        leads.push(obj);
      }
    }

    setParsedLeads(leads);
  };

  const handleImportSubmit = async () => {
    if (parsedLeads.length === 0) {
      addToast({ type: 'warning', title: 'No valid leads', message: 'Please upload or paste valid CSV data.' });
      return;
    }

    setIsProcessing(true);
    try {
      const res = await api.importLeads(parsedLeads);
      setImportSummary(res.summary);
      addToast({
        type: 'success',
        title: 'Import Successful',
        message: `Imported ${res.summary.successfullyAdded} leads into CRM.`
      });
      onSuccess();
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Import Failed',
        message: err.message
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden text-slate-800 dark:text-slate-100"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <UploadCloud className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base">Import B2B Leads via CSV</h3>
              <p className="text-xs text-slate-500">Auto-scores leads and detects duplicate records</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {importSummary ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold">Import Completed</h4>
              <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-left">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500">Added</div>
                  <div className="text-lg font-bold text-emerald-600">{importSummary.successfullyAdded}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500">Duplicates</div>
                  <div className="text-lg font-bold text-amber-600">{importSummary.duplicates}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  <div className="text-xs text-slate-500">Invalid</div>
                  <div className="text-lg font-bold text-rose-600">{importSummary.invalid}</div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* File Upload Zone */}
              <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-500 rounded-2xl p-6 text-center cursor-pointer transition-colors relative">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <FileText className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Click to browse or drag & drop a .CSV file
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Supports standard UTF-8 CSV with headers</p>
              </div>

              {/* Sample Template helper */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-xs">
                <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-200">
                  <Download className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Need a properly structured CSV template?</span>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSample}
                  className="px-3 py-1 bg-white dark:bg-indigo-900 text-indigo-700 dark:text-indigo-200 font-semibold rounded-lg shadow-xs hover:bg-slate-50"
                >
                  Download Sample CSV
                </button>
              </div>

              {/* Paste Direct CSV */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Or Paste CSV Text Directly
                </label>
                <textarea
                  rows={4}
                  value={csvText}
                  onChange={e => {
                    setCsvText(e.target.value);
                    parseCsv(e.target.value);
                  }}
                  placeholder={sampleCsv}
                  className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono focus:ring-2 focus:ring-indigo-500 outline-hidden"
                />
              </div>

              {/* Parsed Preview */}
              {parsedLeads.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Parsed Leads ({parsedLeads.length})</span>
                    <span className="text-emerald-600">Ready to score & import</span>
                  </div>
                  <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {parsedLeads.slice(0, 5).map((l, i) => (
                      <div key={i} className="p-2.5 flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{l.fullName}</div>
                          <div className="text-[11px] text-slate-500">{l.jobTitle} • {l.company}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">${Number(l.estimatedDealValue || 0).toLocaleString()}</div>
                          <div className="text-[10px] text-slate-400">{l.leadSource}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {importSummary ? 'Close' : 'Cancel'}
          </button>

          {!importSummary && (
            <button
              type="button"
              onClick={handleImportSubmit}
              disabled={parsedLeads.length === 0 || isProcessing}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-2 shadow-xs transition-all disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Scoring & Importing...
                </>
              ) : (
                `Confirm & Import (${parsedLeads.length}) Leads`
              )}
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
