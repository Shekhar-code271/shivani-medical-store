import React, { useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import type { Medicine, MedicineBatch } from '../../types/pharmacy';
import {
  IndianRupee,
  TrendingUp,
  Pill,
  AlertTriangle,
  Layers,
  FileText,
  Truck,
  ShoppingCart,
  ShieldAlert,
  ArrowRight,
  Activity,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (view: string) => void;
  onNavigateToPOSWithMed?: (med: Medicine) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate, onNavigateToPOSWithMed }) => {
  const { stats, medicines, batches, sales, purchaseOrders, prescriptions, auditLogs, getExpiringBatches } =
    usePharmacy();

  const expiringBatches = getExpiringBatches(60);
  const lowStockMeds = medicines.filter((m) => m.total_stock <= m.reorder_level);

  // Category breakdown
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = {};
    medicines.forEach((m) => {
      map[m.category] = (map[m.category] || 0) + m.total_stock;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [medicines]);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-1.5 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Shivani Medical Store &bull; Live OS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Pharmacy Control Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Real-time formulary management, FEFO expiry tracking, vendor procurement, and tax billing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 z-10">
          <button
            onClick={() => onNavigate('pos')}
            className="px-5 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/30 active:scale-95 transition-all flex items-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Launch POS Terminal</span>
          </button>
          <button
            onClick={() => onNavigate('database')}
            className="px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition-all flex items-center gap-1.5"
          >
            <span>Supabase Hub &rarr;</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Sales Revenue</span>
            <p className="text-2xl font-black text-slate-900 mt-1 font-mono">
              {formatINR(stats.totalRevenue)}
            </p>
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 font-semibold mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Today: {formatINR(stats.todaySales)}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <IndianRupee className="w-6 h-6" />
          </div>
        </div>

        {/* Expiring Batches */}
        <div
          onClick={() => onNavigate('batches')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-amber-400 hover:shadow-md transition-all group"
        >
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Expiring Batches</span>
            <p className="text-2xl font-black text-amber-600 mt-1">{stats.expiringBatchesCount}</p>
            <p className="text-[11px] text-slate-500 mt-1 group-hover:text-amber-700 transition-colors">
              Within 60 days &rarr;
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* Low Stock Items */}
        <div
          onClick={() => onNavigate('medicines')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-rose-400 hover:shadow-md transition-all group"
        >
          <div>
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">Low Stock Medicines</span>
            <p className="text-2xl font-black text-rose-600 mt-1">{stats.lowStockCount}</p>
            <p className="text-[11px] text-slate-500 mt-1 group-hover:text-rose-700 transition-colors">
              &le; Reorder point &rarr;
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* Active Prescriptions */}
        <div
          onClick={() => onNavigate('prescriptions')}
          className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between cursor-pointer hover:border-purple-400 hover:shadow-md transition-all group"
        >
          <div>
            <span className="text-xs font-bold text-purple-700 uppercase tracking-wider">Active Prescriptions</span>
            <p className="text-2xl font-black text-purple-700 mt-1">{stats.activePrescriptionsCount}</p>
            <p className="text-[11px] text-slate-500 mt-1 group-hover:text-purple-700 transition-colors">
              Ready for refill &rarr;
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Two Column Layout: Urgent Banners & Live Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 cols: Expiry Alerts & Low Stock Attention */}
        <div className="lg:col-span-7 space-y-4">
          {/* Critical Expiring Batches Table */}
          <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-sm text-slate-900">Priority Expiry Alerts (FEFO)</h3>
              </div>
              <button
                onClick={() => onNavigate('batches')}
                className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
              >
                <span>View All Batches</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {expiringBatches.length === 0 ? (
                <div className="py-6 text-center text-slate-400 text-xs">
                  <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-500 mb-1" />
                  <p>All batches have healthy expiration horizons.</p>
                </div>
              ) : (
                expiringBatches.slice(0, 4).map((b) => (
                  <div key={b.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900">{b.medicine?.brand_name}</span>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-sm bg-slate-100 text-slate-600">
                          Lot: {b.batch_number}
                        </span>
                      </div>
                      <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
                        Expires: {b.expiry_date} ({b.days_to_expiry} days left) &bull; Location: {b.storage_location}
                      </p>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <span className="font-mono font-bold text-slate-900 text-sm">{b.current_quantity} units</span>
                      {onNavigateToPOSWithMed && b.medicine && (
                        <button
                          onClick={() => onNavigateToPOSWithMed(b.medicine!)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[11px] transition-colors"
                        >
                          Dispense &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Low Stock Attention List */}
          <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600" />
                <h3 className="font-extrabold text-sm text-slate-900">Reorder Level Warnings</h3>
              </div>
              <button
                onClick={() => onNavigate('procurement')}
                className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
              >
                <span>Create Purchase Order</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {lowStockMeds.length === 0 ? (
                <div className="py-6 text-center text-slate-400 text-xs">
                  <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-500 mb-1" />
                  <p>All medicines are well above safety threshold levels.</p>
                </div>
              ) : (
                lowStockMeds.slice(0, 4).map((m) => (
                  <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{m.brand_name} ({m.strength})</p>
                      <p className="text-[11px] text-slate-500">{m.category} &bull; Mfr: {m.manufacturer}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[11px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                        {m.total_stock} / Reorder @ {m.reorder_level}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right 5 cols: Category Inventory Breakdown & Recent Activity */}
        <div className="lg:col-span-5 space-y-4">
          {/* Inventory Distribution */}
          <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900">Formulary Stock Distribution</h3>
            <div className="space-y-2">
              {categoryCounts.slice(0, 5).map(([cat, count]) => {
                const totalUnits = medicines.reduce((sum, m) => sum + m.total_stock, 0) || 1;
                const pct = Math.round((count / totalUnits) * 100);
                return (
                  <div key={cat} className="space-y-1 text-xs">
                    <div className="flex justify-between font-semibold text-slate-700">
                      <span>{cat}</span>
                      <span className="font-mono text-slate-500">{count} units ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Live Audit Stream */}
          <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-slate-700" />
                <h3 className="font-extrabold text-sm text-slate-900">Recent Pharmacy Events</h3>
              </div>
              <button
                onClick={() => onNavigate('audit')}
                className="text-[11px] font-bold text-emerald-700 hover:underline"
              >
                Audit Log &rarr;
              </button>
            </div>

            <div className="space-y-2.5 max-h-56 overflow-y-auto">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-[11px]">{log.entity_type} &bull; {log.action}</span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug truncate" title={log.description}>
                    {log.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
