import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { SUPABASE_SQL_SCRIPT } from '../../data/supabaseSqlScript';
import {
  Database,
  CheckCircle2,
  AlertCircle,
  Copy,
  Download,
  RefreshCw,
  ExternalLink,
  X,
  Server,
  Layers,
  Sparkles,
} from 'lucide-react';

interface SupabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SupabaseModal: React.FC<SupabaseModalProps> = ({ isOpen, onClose }) => {
  const { supabaseConfig, updateSupabaseConfig, isSyncing, syncWithSupabase, addToast } = usePharmacy();
  const [url, setUrl] = useState<string>(supabaseConfig.url || '');
  const [anonKey, setAnonKey] = useState<string>(supabaseConfig.anonKey || '');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'config' | 'sql' | 'tables'>('config');
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setTestResult(null);

    const result = await updateSupabaseConfig({
      url: url.trim(),
      anonKey: anonKey.trim(),
    });

    setTestResult(result);
    setIsTesting(false);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SQL_SCRIPT);
    setCopied(true);
    addToast('success', 'SQL Copied', 'Full Supabase schema SQL copied to clipboard.');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadSql = () => {
    const blob = new Blob([SUPABASE_SQL_SCRIPT], { type: 'text/plain' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = 'pharmpulse_supabase_schema.sql';
    a.click();
    URL.revokeObjectURL(blobUrl);
    addToast('success', 'Downloaded', 'pharmpulse_supabase_schema.sql downloaded.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Supabase Database Hub</h2>
              <p className="text-xs text-slate-400">
                Connect your cloud Supabase database or manage schema migrations
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-200 bg-slate-50">
          <button
            onClick={() => setActiveTab('config')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all px-2 ${
              activeTab === 'config'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Connection Settings
          </button>
          <button
            onClick={() => setActiveTab('sql')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all px-2 ${
              activeTab === 'sql'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Schema Migration SQL
          </button>
          <button
            onClick={() => setActiveTab('tables')}
            className={`pb-3 text-sm font-semibold border-b-2 transition-all px-2 ${
              activeTab === 'tables'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Database Tables (12)
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {activeTab === 'config' && (
            <div className="space-y-5">
              {/* Status Banner */}
              <div
                className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
                  supabaseConfig.isConnected
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {supabaseConfig.isConnected ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div className="flex-1 text-xs">
                  <p className="font-bold text-sm">
                    {supabaseConfig.isConnected
                      ? 'Live Cloud Database Connected'
                      : 'Running in Local Storage / Demo Mode'}
                  </p>
                  <p className="mt-0.5 opacity-90 leading-relaxed">
                    {supabaseConfig.isConnected
                      ? 'All medicine records, batches, POs, customer prescriptions, and sales are actively syncing to your Supabase PostgreSQL database.'
                      : 'You are currently using browser local storage with pre-seeded pharmacy demo data. Enter your Supabase credentials below to connect to your live project!'}
                  </p>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSaveAndTest} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Supabase Project URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://xyzcompany.supabase.co"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Found under: Supabase Dashboard &rarr; Project Settings &rarr; API &rarr; Project URL
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Supabase Anon Public API Key
                  </label>
                  <input
                    type="password"
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Found under: Supabase Dashboard &rarr; Project Settings &rarr; API &rarr; anon public key
                  </p>
                </div>

                {testResult && (
                  <div
                    className={`p-3.5 rounded-xl text-xs border ${
                      testResult.success
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-rose-50 border-rose-300 text-rose-800'
                    }`}
                  >
                    <p className="font-semibold">{testResult.message}</p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={isTesting}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
                  >
                    {isTesting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Testing Connection...</span>
                      </>
                    ) : (
                      <>
                        <Server className="w-4 h-4" />
                        <span>Save &amp; Test Connection</span>
                      </>
                    )}
                  </button>

                  {supabaseConfig.isConnected && (
                    <button
                      type="button"
                      onClick={() => syncWithSupabase()}
                      disabled={isSyncing}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all flex items-center gap-2"
                    >
                      <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                      <span>Sync Data From Supabase</span>
                    </button>
                  )}
                </div>
              </form>

              {/* Quick 3-Step Setup Instructions */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2.5">
                  How to setup Supabase in 2 minutes:
                </h4>
                <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside leading-relaxed">
                  <li>
                    Create a free project at{' '}
                    <a
                      href="https://supabase.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-700 underline font-semibold inline-flex items-center gap-0.5"
                    >
                      supabase.com <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                  <li>
                    Go to the <strong>SQL Editor</strong> tab on your Supabase dashboard.
                  </li>
                  <li>
                    Open the <strong>Schema Migration SQL</strong> tab above, click &quot;Copy SQL
                    Script&quot;, paste it into the editor, and click <strong>Run</strong>.
                  </li>
                  <li>Copy your Project URL &amp; Anon Key from Settings &rarr; API into this box and click Save!</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'sql' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Supabase SQL Schema &amp; Seed Script</h4>
                  <p className="text-xs text-slate-500">
                    Includes tables, foreign keys, triggers, stock calculators, and demo seed data.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopySql}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Copied!' : 'Copy SQL'}</span>
                  </button>
                  <button
                    onClick={handleDownloadSql}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .sql</span>
                  </button>
                </div>
              </div>

              <div className="relative">
                <pre className="bg-slate-950 text-emerald-400 p-4 rounded-2xl text-xs font-mono h-96 overflow-y-auto leading-relaxed border border-slate-800 selection:bg-emerald-500 selection:text-slate-950">
                  {SUPABASE_SQL_SCRIPT}
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">
                12 Production Supabase Tables Defined
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { name: 'medicines', count: '10 records', desc: 'SKU, Category, Strength, Pricing, Dosage, Rx flag' },
                  { name: 'medicine_batches', count: '12 batches', desc: 'Batch No, Mfg, Expiry, Cost, Stock, Rack' },
                  { name: 'suppliers', count: '4 vendors', desc: 'Drug License, Terms, Ratings, Contact details' },
                  { name: 'purchase_orders', count: '3 orders', desc: 'PO Number, Status, Taxes, Total value' },
                  { name: 'purchase_order_items', count: '6 line items', desc: 'Ordered qty, Received qty, Unit cost' },
                  { name: 'customers', count: '4 patients', desc: 'Allergies, Chronic diseases, Loyalty points' },
                  { name: 'prescriptions', count: '3 records', desc: 'Doctor info, Diagnosis, Refill counters' },
                  { name: 'prescription_items', count: '5 meds', desc: 'Dosage (e.g. 1-0-1), Frequency, Duration' },
                  { name: 'sales', count: '3 invoices', desc: 'POS Receipts, Payment methods, Taxes, Cashier' },
                  { name: 'sale_items', count: '4 sold items', desc: 'Batch allocated, MRP, Discount, Price' },
                  { name: 'audit_logs', count: '6 events', desc: 'Immutable security & status change trail' },
                  { name: 'stock_movements', count: '5 movements', desc: 'Inventory delta tracking ledger (In/Out)' },
                ].map((tbl) => (
                  <div key={tbl.name} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs text-emerald-700">public.{tbl.name}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                        {tbl.count}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">{tbl.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
