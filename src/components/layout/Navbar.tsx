import React, { useState, useEffect } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import {
  Activity,
  Database,
  Bell,
  ShoppingCart,
  Clock,
  Sparkles,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  HeartPulse,
  UserCheck,
  ShoppingBag,
  Lock,
} from 'lucide-react';

interface NavbarProps {
  onOpenSupabaseModal: () => void;
  onNavigate: (view: string) => void;
  currentView: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSupabaseModal, onNavigate, currentView }) => {
  const {
    supabaseConfig,
    stats,
    getExpiringBatches,
    medicines,
    cart,
    portalMode,
    setPortalMode,
    patientCart,
    activePatient,
    onlineOrders,
    staffLogout,
  } = usePharmacy();
  const [currentTime, setCurrentTime] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const expiringBatches = getExpiringBatches(60);
  const lowStockMeds = medicines.filter((m) => m.total_stock <= m.reorder_level);
  const totalAlerts = expiringBatches.length + lowStockMeds.length;
  const isPatientMode = portalMode === 'patient' || currentView === 'patient-portal';
  const patientCartCount = patientCart.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-2.5 flex items-center justify-between no-print shadow-sm">
      {/* Brand & Tagline */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left group focus:outline-hidden"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <Activity className="w-6 h-6 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                Shivani Medical Store
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                PRO 2.0
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              Pharmacy OS &bull; Batch, Rx &amp; Billing
            </p>
          </div>
        </button>
      </div>

      {/* Center status: Clock & Stats */}
      <div className="hidden lg:flex items-center gap-6 text-xs text-slate-600">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200/80 font-mono">
          <Clock className="w-3.5 h-3.5 text-slate-500" />
          <span>{currentTime}</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-500">Today Sales:</span>
            <span className="font-bold text-slate-800">{formatINR(stats.todaySales)}</span>
          </div>
          <div className="h-3 w-px bg-slate-200"></div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">Active Meds:</span>
            <span className="font-bold text-slate-800">{stats.totalMedicines}</span>
          </div>
        </div>
      </div>

      {/* Right Controls: Supabase status, Alerts, Mode Toggle, POS button, User */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Role / Portal Mode Switcher Pill */}
        <div className="flex items-center p-1 bg-slate-100 rounded-full border border-slate-200 text-xs">
          <button
            type="button"
            onClick={() => {
              setPortalMode('pharmacy');
              if (currentView === 'patient-portal') onNavigate('dashboard');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-bold transition-all ${
              !isPatientMode
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Switch to Staff Pharmacy Operating System"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Staff OS</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPortalMode('patient');
              onNavigate('patient-portal');
            }}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-bold transition-all ${
              isPatientMode
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
            title="Switch to Patient Portal & Online Store"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-white" />
            <span className="hidden sm:inline">Patient Portal</span>
            <span className="sm:hidden">Patient</span>
            {patientCartCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black flex items-center justify-center">
                {patientCartCount}
              </span>
            )}
          </button>
        </div>

        {/* Supabase Connection Pill */}
        <button
          onClick={onOpenSupabaseModal}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
            supabaseConfig.isConnected
              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
              : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
          }`}
          title="Click to view Supabase connection & schema settings"
        >
          <Database className="w-3.5 h-3.5" />
          <span className="hidden xl:inline font-semibold">
            {supabaseConfig.isConnected ? 'Supabase Connected' : 'Supabase (Demo Mode)'}
          </span>
          <span className="xl:hidden font-semibold">
            {supabaseConfig.isConnected ? 'DB Live' : 'Demo DB'}
          </span>
          <span
            className={`w-2 h-2 rounded-full ${
              supabaseConfig.isConnected ? 'bg-emerald-500' : 'bg-amber-500 animate-ping'
            }`}
          />
        </button>

        {/* Notifications Popover Toggle */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
            title="Alerts and notifications"
          >
            <Bell className="w-5 h-5" />
            {totalAlerts > 0 && (
              <span className="absolute top-1 right-1 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                {totalAlerts}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-slate-700" />
                  <h3 className="font-bold text-sm text-slate-900">Pharmacy Alerts</h3>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                  {totalAlerts} Attention Needed
                </span>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 mt-2 space-y-1">
                {totalAlerts === 0 ? (
                  <div className="text-center py-6 text-slate-400">
                    <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 mb-2 opacity-80" />
                    <p className="text-xs">All inventory and batches are healthy!</p>
                  </div>
                ) : (
                  <>
                    {expiringBatches.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => {
                          setShowNotifications(false);
                          onNavigate('batches');
                        }}
                        className="py-2.5 px-2 rounded-lg hover:bg-slate-50 cursor-pointer flex items-start gap-2.5 transition-colors"
                      >
                        <div className="p-1.5 rounded-md bg-amber-100 text-amber-700 mt-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0 text-xs">
                          <p className="font-semibold text-slate-800 truncate">
                            {b.medicine?.brand_name} (Batch: {b.batch_number})
                          </p>
                          <p className="text-amber-700 text-[11px] font-medium">
                            Expires {b.expiry_date} ({b.days_to_expiry} days remaining) &bull; {b.current_quantity} units
                          </p>
                        </div>
                      </div>
                    ))}

                    {lowStockMeds.map((m) => (
                      <div
                        key={m.id}
                        onClick={() => {
                          setShowNotifications(false);
                          onNavigate('procurement');
                        }}
                        className="py-2.5 px-2 rounded-lg hover:bg-slate-50 cursor-pointer flex items-start gap-2.5 transition-colors"
                      >
                        <div className="p-1.5 rounded-md bg-rose-100 text-rose-700 mt-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0 text-xs">
                          <p className="font-semibold text-slate-800 truncate">{m.brand_name}</p>
                          <p className="text-rose-600 text-[11px] font-medium">
                            Low Stock: {m.total_stock} units left (Reorder point: {m.reorder_level})
                          </p>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 mt-2 flex justify-between">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    onNavigate('batches');
                  }}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700"
                >
                  View All Batches &rarr;
                </button>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick New Sale (POS) button */}
        <button
          onClick={() => onNavigate('pos')}
          className={`flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md transition-all ${
            currentView === 'pos'
              ? 'bg-slate-900 text-white shadow-slate-900/20'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25 active:scale-95'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span className="hidden sm:inline">Point of Sale</span>
          <span className="sm:hidden">POS</span>
          {cart.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-white text-emerald-700 font-extrabold text-[11px] flex items-center justify-center">
              {cart.length}
            </span>
          )}
        </button>

        {/* Pharmacist Profile */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center shadow-xs">
            DR
          </div>
          <div className="hidden xl:block text-left">
            <p className="text-xs font-bold text-slate-800 leading-tight">Dr. Julian Thorne</p>
            <p className="text-[10px] text-emerald-600 font-medium">Head Pharmacist</p>
          </div>
        </div>

        {/* Lock Staff OS / Return to Patient Mode */}
        <button
          type="button"
          onClick={staffLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-xs font-bold border border-slate-200 transition-colors"
          title="Lock Staff OS and view as patient"
        >
          <Lock className="w-3.5 h-3.5 text-slate-500" />
          <span className="hidden sm:inline">Lock Staff</span>
        </button>
      </div>
    </header>
  );
};
