import React from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import {
  LayoutDashboard,
  Pill,
  Layers,
  Truck,
  ShoppingCart,
  FileText,
  History,
  Database,
  ShieldCheck,
  ChevronRight,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onSelectView }) => {
  const { stats, cart, supabaseConfig, onlineOrders, portalMode, setPortalMode } = usePharmacy();

  const pendingOnlineOrders = onlineOrders.filter((o) => o.delivery_status !== 'Delivered' && o.delivery_status !== 'Cancelled').length;

  const handleNavClick = (id: string) => {
    if (id === 'patient-portal') {
      setPortalMode('patient');
      onSelectView('patient-portal');
    } else {
      setPortalMode('pharmacy');
      onSelectView(id);
    }
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'patient-portal',
      label: 'Patient Portal & Store',
      icon: ShoppingBag,
      badge: pendingOnlineOrders > 0 ? `${pendingOnlineOrders} live` : 'Store',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30',
    },
    {
      id: 'medicines',
      label: 'Medicine Catalog',
      icon: Pill,
      badge: stats.lowStockCount > 0 ? `${stats.lowStockCount} low` : null,
      badgeColor: 'bg-rose-100 text-rose-700 font-semibold',
    },
    {
      id: 'batches',
      label: 'Batch & Expiry',
      icon: Layers,
      badge: stats.expiringBatchesCount > 0 ? `${stats.expiringBatchesCount} exp` : null,
      badgeColor: 'bg-amber-100 text-amber-800 font-semibold',
    },
    {
      id: 'procurement',
      label: 'Suppliers & POs',
      icon: Truck,
      badge: stats.pendingOrdersCount > 0 ? `${stats.pendingOrdersCount} open` : null,
      badgeColor: 'bg-blue-100 text-blue-700 font-semibold',
    },
    {
      id: 'pos',
      label: 'Point of Sale (POS)',
      icon: ShoppingCart,
      badge: cart.length > 0 ? `${cart.length} item` : null,
      badgeColor: 'bg-emerald-100 text-emerald-800 font-bold',
    },
    {
      id: 'prescriptions',
      label: 'Prescriptions & Rx',
      icon: FileText,
      badge: stats.activePrescriptionsCount > 0 ? `${stats.activePrescriptionsCount} active` : null,
      badgeColor: 'bg-purple-100 text-purple-700 font-semibold',
    },
    {
      id: 'audit',
      label: 'Audit & History',
      icon: History,
      badge: null,
    },
    {
      id: 'database',
      label: 'Supabase Database',
      icon: Database,
      badge: supabaseConfig.isConnected ? 'Live' : 'Config',
      badgeColor: supabaseConfig.isConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600',
    },
  ];

  return (
    <aside className="w-64 bg-slate-900/90 backdrop-blur-md text-slate-300 flex flex-col shrink-0 no-print border-r border-slate-800/80 min-h-[calc(100vh-61px)]">
      {/* Navigation Links */}
      <nav className="p-3 space-y-1.5 flex-1">
        <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Main Modules
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                isActive
                  ? 'bg-emerald-600 text-white font-semibold shadow-md shadow-emerald-600/30'
                  : 'hover:bg-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-emerald-400'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                <ChevronRight
                  className={`w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all ${
                    isActive ? 'opacity-100 translate-x-0' : 'text-slate-500'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </nav>

      {/* System Status Footnote */}
      <div className="p-4 m-3 rounded-2xl bg-slate-800/80 border border-slate-700/60 text-xs">
        <div className="flex items-center gap-2 text-slate-200 font-semibold mb-1">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Pharmacy Compliance</span>
        </div>
        <p className="text-[11px] text-slate-400 leading-relaxed">
          CDSCO &amp; Drugs &amp; Cosmetics Act compliant audit trail and FEFO dispensing active.
        </p>
        <div className="mt-2 pt-2 border-t border-slate-700 flex items-center justify-between text-[11px]">
          <span className="text-slate-400">Inventory Value:</span>
          <span className="font-bold text-emerald-400">{formatINR(stats.inventoryTotalValue)}</span>
        </div>
      </div>
    </aside>
  );
};
