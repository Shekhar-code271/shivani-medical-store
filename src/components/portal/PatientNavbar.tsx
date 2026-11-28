import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import {
  HeartPulse,
  ShoppingBag,
  User,
  ShieldCheck,
  Lock,
  ChevronDown,
  Truck,
  FileText,
  Package,
  Award,
  Sparkles,
} from 'lucide-react';

interface PatientNavbarProps {
  onOpenStaffLogin: () => void;
  onOpenCart: () => void;
  activeTab: 'shop' | 'prescriptions' | 'orders' | 'profile';
  onSelectTab: (tab: 'shop' | 'prescriptions' | 'orders' | 'profile') => void;
}

export const PatientNavbar: React.FC<PatientNavbarProps> = ({
  onOpenStaffLogin,
  onOpenCart,
  activeTab,
  onSelectTab,
}) => {
  const {
    customers,
    activePatientId,
    setActivePatientId,
    activePatient,
    patientCart,
    onlineOrders,
    prescriptions,
  } = usePharmacy();

  const [isPatientDropdownOpen, setIsPatientDropdownOpen] = useState(false);

  const cartItemCount = patientCart.reduce((sum, it) => sum + it.quantity, 0);
  const cartSubtotal = patientCart.reduce((sum, it) => sum + it.medicine.mrp * it.quantity, 0);

  const patientOrders = onlineOrders.filter((o) => o.customer_id === activePatientId);
  const activeOrdersCount = patientOrders.filter(
    (o) => o.delivery_status !== 'Delivered' && o.delivery_status !== 'Cancelled'
  ).length;

  const patientPrescriptions = prescriptions.filter((p) => p.customer_id === activePatientId);
  const activeRxCount = patientPrescriptions.filter(
    (p) => p.status === 'New' || p.status === 'Partially Dispensed'
  ).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm no-print">
      {/* Top micro announcement bar */}
      <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-emerald-800 text-white text-[11px] font-medium py-1 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Truck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span>
            <strong>Express 2-Hr Delivery</strong> active across Mumbai, Bengaluru &amp; Delhi &bull; Free delivery above ₹499
          </span>
        </div>
        <div className="hidden md:flex items-center gap-4 text-emerald-100 text-[10px]">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-300" /> 100% Genuine Lab Sourced
          </span>
          <span>&bull;</span>
          <span>CDSCO &amp; Drugs Act Compliant</span>
        </div>
      </div>

      {/* Main Patient Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onSelectTab('shop')}
            className="flex items-center gap-2.5 text-left group focus:outline-hidden"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-6 h-6 stroke-[2.4]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-xl tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                  Shivani Medical Store
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Care+ E-Pharmacy
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Patient Portal &bull; Genuine Meds &amp; Online Refills
              </p>
            </div>
          </button>
        </div>

        {/* Center Quick Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/80 text-xs font-bold text-slate-600">
          <button
            onClick={() => onSelectTab('shop')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'shop'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Medicine Store</span>
          </button>

          <button
            onClick={() => onSelectTab('prescriptions')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'prescriptions'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Prescriptions</span>
            {activeRxCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-700 text-[10px]">
                {activeRxCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onSelectTab('orders')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'orders'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>My Orders</span>
            {activeOrdersCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px]">
                {activeOrdersCount}
              </span>
            )}
          </button>

          <button
            onClick={() => onSelectTab('profile')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'profile'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Health ID &amp; Profile</span>
          </button>
        </nav>

        {/* Right Section: Patient Switcher, Cart Button, Staff Login */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Active Patient Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsPatientDropdownOpen(!isPatientDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/70 border border-slate-200 text-xs font-semibold text-slate-800 transition-colors"
              title="Switch demo patient"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-[11px] flex items-center justify-center">
                {activePatient?.name ? activePatient.name.charAt(0) : 'P'}
              </div>
              <div className="text-left hidden sm:block">
                <span className="block font-bold text-slate-800 leading-tight truncate max-w-[100px]">
                  {activePatient?.name?.split(' ')[0] || 'Patient'}
                </span>
                <span className="text-[10px] text-amber-600 font-semibold flex items-center gap-0.5">
                  <Award className="w-2.5 h-2.5" />
                  {activePatient?.loyalty_points || 450} pts
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isPatientDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-50 animate-in fade-in zoom-in-95">
                <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Select Patient Demo Profile
                </div>
                <div className="space-y-1 max-h-60 overflow-y-auto">
                  {customers.map((c) => {
                    const isSelected = c.id === activePatientId;
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          setActivePatientId(c.id);
                          setIsPatientDropdownOpen(false);
                        }}
                        className={`w-full text-left p-2 rounded-xl text-xs transition-colors flex items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-200'
                            : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{c.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{c.phone}</div>
                        </div>
                        {c.allergies && c.allergies !== 'None' && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 font-medium">
                            {c.allergies}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Patient Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/25 transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <ShoppingBag className="w-4 h-4 stroke-[2.2]" />
            <span className="hidden sm:inline">Cart</span>
            {cartItemCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white text-emerald-800 text-[11px] font-black flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
            {cartSubtotal > 0 && (
              <span className="hidden md:inline pl-1 border-l border-emerald-500/50">
                {formatINR(cartSubtotal)}
              </span>
            )}
          </button>

          {/* Discreet Staff Login Button */}
          <button
            type="button"
            onClick={onOpenStaffLogin}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 hover:text-white text-xs font-semibold border border-slate-700 shadow-xs transition-colors"
            title="Pharmacist & Pharmacy Staff OS Login"
          >
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Staff Login</span>
            <span className="sm:hidden">Staff</span>
          </button>
        </div>
      </div>
    </header>
  );
};
