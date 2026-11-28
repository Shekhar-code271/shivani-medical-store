import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { SUPABASE_SQL_SCRIPT } from '../../data/supabaseSqlScript';
import {
  Database,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Download,
  RefreshCw,
  Server,
  Layers,
  Table,
  Key,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

export const DatabaseView: React.FC = () => {
  const { supabaseConfig, updateSupabaseConfig, isSyncing, syncWithSupabase, addToast } = usePharmacy();

  const [url, setUrl] = useState<string>(supabaseConfig.url || '');
  const [anonKey, setAnonKey] = useState<string>(supabaseConfig.anonKey || '');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [activeSchemaTab, setActiveSchemaTab] = useState<'sql' | 'inspector'>('sql');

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
    addToast('success', 'Copied!', 'Supabase migration SQL copied to clipboard.');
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

  const tablesMeta = [
    {
      name: 'medicines',
      cols: '18 columns (sku, brand_name, generic_name, dosage_form, strength, cost, mrp, rx_required...)',
      role: 'Enterprise drug formulary & stock index',
    },
    {
      name: 'medicine_batches',
      cols: '11 columns (batch_number, mfg_date, expiry_date, initial_qty, current_qty, rack_location...)',
      role: 'Lot-level FEFO expiry & storage tracking',
    },
    {
      name: 'suppliers',
      cols: '13 columns (code, name, tax_id, drug_license_no, payment_terms, lead_time_days...)',
      role: 'Wholesale distributor profiles & ratings',
    },
    {
      name: 'purchase_orders',
      cols: '11 columns (po_number, supplier_id, order_date, subtotal, tax, total, status...)',
      role: 'Procurement orders & approval lifecycle',
    },
    {
      name: 'purchase_order_items',
      cols: '7 columns (po_id, medicine_id, quantity_ordered, quantity_received, unit_cost...)',
      role: 'Procurement line items & quantities',
    },
    {
      name: 'customers',
      cols: '13 columns (code, name, phone, allergies, chronic_diseases, total_spent, loyalty...)',
      role: 'Patient medical history & loyalty points',
    },
    {
      name: 'prescriptions',
      cols: '12 columns (rx_number, customer_id, doctor_name, valid_until, refills_allowed...)',
      role: 'Electronic clinical prescriptions & refills',
    },
    {
      name: 'prescription_items',
      cols: '8 columns (rx_id, medicine_name, dosage, frequency, duration, prescribed_qty...)',
      role: 'Prescribed medication lines & directions',
    },
    {
      name: 'sales',
      cols: '17 columns (invoice_number, customer_name, subtotal, tax, total, payment_method...)',
      role: 'Point of sale transactions & tax invoices',
    },
    {
      name: 'sale_items',
      cols: '11 columns (sale_id, medicine_id, batch_id, batch_number, expiry_date, unit_price...)',
      role: 'Dispensed items mapped to physical batches',
    },
    {
      name: 'audit_logs',
      cols: '9 columns (entity_type, entity_id, action, severity, performed_by, description, ip...)',
      role: 'Immutable regulatory & status change log',
    },
    {
      name: 'stock_movements',
      cols: '10 columns (medicine_id, batch_id, movement_type, ref_id, previous_stock, delta, new_stock...)',
      role: 'Granular inventory balance ledger',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <Database className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Supabase Database Hub</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Production PostgreSQL database configuration, automatic schema migration, and synchronization diagnostics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopySql}
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{copied ? 'Copied!' : 'Copy Migration SQL'}</span>
          </button>
          <button
            onClick={handleDownloadSql}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Download .sql</span>
          </button>
        </div>
      </div>

      {/* Connection Console Card */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                supabaseConfig.isConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
              }`}
            >
              <Server className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">Database Connection Status</h3>
              <p className="text-xs text-slate-500">
                {supabaseConfig.isConnected
                  ? 'Active connection established to remote Supabase PostgreSQL endpoint'
                  : 'Operating in Local Storage fallback mode with pre-seeded demo records'}
              </p>
            </div>
          </div>

          <span
            className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
              supabaseConfig.isConnected
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                supabaseConfig.isConnected ? 'bg-emerald-600' : 'bg-amber-600 animate-ping'
              }`}
            />
            <span>{supabaseConfig.isConnected ? 'Supabase Live' : 'Demo Local Storage'}</span>
          </span>
        </div>

        {/* Credentials Form */}
        <form onSubmit={handleSaveAndTest} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Supabase Project URL
            </label>
            <input
              type="url"
              placeholder="https://yourprojectid.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Supabase Anon Public API Key
            </label>
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {testResult && (
            <div
              className={`md:col-span-2 p-3.5 rounded-xl text-xs border ${
                testResult.success
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}
            >
              <p className="font-semibold">{testResult.message}</p>
            </div>
          )}

          <div className="md:col-span-2 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isTesting}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Testing Connection...' : 'Save & Verify Connection'}</span>
            </button>

            {supabaseConfig.isConnected && (
              <button
                type="button"
                onClick={() => syncWithSupabase()}
                disabled={isSyncing}
                className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors flex items-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>Sync All Tables From Supabase</span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Tabs: SQL Schema vs Table Inspector */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200">
          <button
            onClick={() => setActiveSchemaTab('sql')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
              activeSchemaTab === 'sql'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Database className="w-4 h-4" />
            <span>Supabase Schema &amp; Seed SQL</span>
          </button>
          <button
            onClick={() => setActiveSchemaTab('inspector')}
            className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
              activeSchemaTab === 'inspector'
                ? 'border-emerald-600 text-emerald-800'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Table className="w-4 h-4" />
            <span>Schema Table Explorer (12 Tables)</span>
          </button>
        </div>

        {activeSchemaTab === 'sql' ? (
          <div className="bg-slate-950 rounded-3xl p-5 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-slate-400 text-xs pb-3 border-b border-slate-800">
              <span className="font-mono text-emerald-400">schema.sql &bull; PostgreSQL DDL &amp; Seed Data</span>
              <button
                onClick={handleCopySql}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? 'Copied to Clipboard' : 'Copy Full SQL'}</span>
              </button>
            </div>
            <pre className="text-emerald-400 font-mono text-xs overflow-y-auto max-h-[500px] leading-relaxed selection:bg-emerald-500 selection:text-slate-950">
              {SUPABASE_SQL_SCRIPT}
            </pre>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tablesMeta.map((t) => (
              <div key={t.name} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-extrabold text-sm text-emerald-700">public.{t.name}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    PostgreSQL Table
                  </span>
                </div>
                <p className="text-xs text-slate-800 font-medium">{t.role}</p>
                <p className="text-[11px] font-mono text-slate-400 leading-tight">{t.cols}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
