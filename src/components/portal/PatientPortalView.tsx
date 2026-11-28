import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { PatientShop } from './PatientShop';
import { PatientPrescriptions } from './PatientPrescriptions';
import { PatientOrders } from './PatientOrders';
import { PatientProfile } from './PatientProfile';
import { PatientCartModal } from './PatientCartModal';
import { formatINR } from '../../utils/currency';
import {
  ShoppingBag,
  FileText,
  Package,
  User,
  HeartPulse,
  ArrowLeft,
  Truck,
  Sparkles,
  AlertTriangle,
  ChevronDown,
  ShieldCheck,
  Award,
  Phone,
  Clock,
  Lock,
} from 'lucide-react';

interface PatientPortalViewProps {
  isStaffPreview?: boolean;
  onSwitchToStaff?: () => void;
  initialTab?: 'shop' | 'prescriptions' | 'orders' | 'profile';
  activeTab?: 'shop' | 'prescriptions' | 'orders' | 'profile';
  onSelectTab?: (tab: 'shop' | 'prescriptions' | 'orders' | 'profile') => void;
  isCartOpen?: boolean;
  setIsCartOpen?: (open: boolean) => void;
}

export const PatientPortalView: React.FC<PatientPortalViewProps> = ({
  isStaffPreview = false,
  onSwitchToStaff,
  initialTab = 'shop',
  activeTab: controlledActiveTab,
  onSelectTab: controlledOnSelectTab,
  isCartOpen: controlledIsCartOpen,
  setIsCartOpen: controlledSetIsCartOpen,
}) => {
  const {
    customers,
    activePatientId,
    setActivePatientId,
    activePatient,
    patientCart,
    onlineOrders,
    prescriptions,
    setPortalMode,
    userRole,
    staffLogout,
  } = usePharmacy();

  const [internalActiveTab, setInternalActiveTab] = useState<'shop' | 'prescriptions' | 'orders' | 'profile'>(initialTab);
  const [internalIsCartOpen, setInternalIsCartOpen] = useState(false);
  const [isPatientDropdownOpen, setIsPatientDropdownOpen] = useState(false);

  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;
  const setActiveTab = controlledOnSelectTab || setInternalActiveTab;

  const isCartOpen = controlledIsCartOpen !== undefined ? controlledIsCartOpen : internalIsCartOpen;
  const setIsCartOpen = controlledSetIsCartOpen || setInternalIsCartOpen;

  const isStaff = userRole === 'staff' || isStaffPreview;

  // Cart summary
  const cartItemCount = patientCart.reduce((sum, it) => sum + it.quantity, 0);
  const cartSubtotal = patientCart.reduce((sum, it) => sum + it.medicine.mrp * it.quantity, 0);

  // Active prescriptions and active orders counts
  const patientPrescriptions = prescriptions.filter((p) => p.customer_id === activePatientId);
  const activeRxCount = patientPrescriptions.filter((p) => p.status === 'New' || p.status === 'Partially Dispensed').length;

  const patientOrders = onlineOrders.filter((o) => o.customer_id === activePatientId);
  const activeOrdersCount = patientOrders.filter((o) => o.delivery_status !== 'Delivered' && o.delivery_status !== 'Cancelled').length;

  const handleSwitchToStaff = () => {
    setPortalMode('pharmacy');
    if (onSwitchToStaff) onSwitchToStaff();
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-200">
      {/* Staff Supervision Banner: Only displayed to Staff (Pharmacist/Admin) */}
      {isStaff && (
        <div className="bg-gradient-to-r from-amber-500/20 via-slate-900 to-slate-900 border border-amber-500/40 rounded-3xl p-4 text-white flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Staff Supervision Mode
                </span>
                <span className="text-xs text-slate-300 font-semibold">Logged in as Dr. Julian Thorne (Head Pharmacist)</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                You are previewing the Patient Portal as staff. Normal patients are isolated and cannot see or access the Staff OS.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleSwitchToStaff}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <ArrowLeft className="w-4 h-4 stroke-[2.2]" />
              <span>Return to Staff OS</span>
            </button>
            <button
              type="button"
              onClick={staffLogout}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs border border-slate-700 transition-colors"
              title="Lock Staff OS and view strictly as patient"
            >
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>Lock / Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Patient Portal Top Header Card */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl border border-teal-800/40 relative overflow-hidden">
        {/* Glow & Backdrop decorative art */}
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute right-1/3 -bottom-12 w-48 h-48 bg-teal-500/10 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          {/* Left: Patient Badge & Health Pass */}
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
                <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center font-black text-xl text-emerald-400">
                  {activePatient?.name ? activePatient.name.charAt(0) : 'P'}
                </div>
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900"></span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {activePatient?.name || 'Valued Patient'}
                </h1>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Care+ Member
                </span>
                <span className="text-xs text-teal-300 font-mono hidden sm:inline">
                  {activePatient?.abha_id || 'ABHA: 91-4432-8871-0021'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 mt-1.5">
                <span className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-teal-400" />
                  {activePatient?.phone || '+91 98201 12345'}
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 font-semibold text-amber-300">
                  <Award className="w-3.5 h-3.5" />
                  {activePatient?.loyalty_points || 450} CarePoints
                </span>
                <span>&bull;</span>
                <span className="px-2 py-0.5 rounded-md bg-white/10 text-[11px] font-bold text-white">
                  Blood: {activePatient?.blood_group || 'O+'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Actions (Patient Switcher, Cart, Back to Staff) */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
            {/* Patient Switcher Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsPatientDropdownOpen(!isPatientDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white transition-colors"
                title="Switch demo patient profile"
              >
                <User className="w-3.5 h-3.5 text-teal-300" />
                <span className="max-w-[120px] truncate">{activePatient?.name?.split(' ')[0] || 'Switch'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {isPatientDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Patient Profile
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
                          className={`w-full text-left p-2.5 rounded-xl text-xs transition-colors flex items-center justify-between ${
                            isSelected
                              ? 'bg-emerald-600/30 border border-emerald-500/50 text-white font-bold'
                              : 'hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          <div>
                            <div className="font-semibold text-slate-200">{c.name}</div>
                            <div className="text-[11px] text-slate-400 font-mono">{c.phone}</div>
                          </div>
                          {c.allergies && c.allergies !== 'None' && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40">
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

            {/* View Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg shadow-emerald-500/25 transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4 text-slate-950 stroke-[2.5]" />
              <span>Cart</span>
              {cartItemCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-emerald-400 text-[10px] font-black">
                  {cartItemCount}
                </span>
              )}
              {cartSubtotal > 0 && (
                <span className="hidden sm:inline border-l border-emerald-700/30 pl-2">
                  {formatINR(cartSubtotal)}
                </span>
              )}
            </button>

            {/* Back to Staff Pharmacy OS button: ONLY visible to Staff */}
            {isStaff && (
              <button
                type="button"
                onClick={handleSwitchToStaff}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
                title="Switch view to Staff Pharmacy Operating System"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Staff Mode</span>
              </button>
            )}
          </div>
        </div>

        {/* Allergy Warning Banner if applicable */}
        {activePatient?.allergies && activePatient.allergies !== 'None' && (
          <div className="mt-4 pt-3 border-t border-teal-900/60 flex items-center gap-2 text-xs text-amber-200 bg-amber-500/10 px-3 py-2 rounded-xl border border-amber-500/20">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              <strong>Allergy Alert:</strong> Recorded hypersensitivity to{' '}
              <strong className="underline text-amber-300">{activePatient.allergies}</strong>. We automatically screen your cart for contraindications.
            </span>
          </div>
        )}
      </div>

      {/* Trust & Guarantee Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900">Express 2-Hr Delivery</h4>
            <p className="text-[11px] text-slate-500">Free delivery on orders above ₹499</p>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900">100% Genuine Medicines</h4>
            <p className="text-[11px] text-slate-500">Sourced directly from licensed pharma labs</p>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-md p-3.5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0">
            <HeartPulse className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900">Pharmacist Verification</h4>
            <p className="text-[11px] text-slate-500">Every Rx verified by a registered B.Pharm</p>
          </div>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-slate-200/80 gap-2 sm:gap-4 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('shop')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-bold text-sm whitespace-nowrap transition-all ${
            activeTab === 'shop'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Medicine Store &amp; OTC</span>
        </button>

        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-bold text-sm whitespace-nowrap transition-all ${
            activeTab === 'prescriptions'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Prescriptions &amp; Refills</span>
          {activeRxCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-100 text-purple-800">
              {activeRxCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-bold text-sm whitespace-nowrap transition-all ${
            activeTab === 'orders'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Track Orders &amp; Deliveries</span>
          {activeOrdersCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
              {activeOrdersCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-3 border-b-2 font-bold text-sm whitespace-nowrap transition-all ${
            activeTab === 'profile'
              ? 'border-emerald-600 text-emerald-700'
              : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Digital Health ID &amp; Profile</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div>
        {activeTab === 'shop' && (
          <PatientShop
            onOpenCart={() => setIsCartOpen(true)}
            onNavigateToPrescriptions={() => setActiveTab('prescriptions')}
          />
        )}

        {activeTab === 'prescriptions' && (
          <PatientPrescriptions onOpenCart={() => setIsCartOpen(true)} />
        )}

        {activeTab === 'orders' && (
          <PatientOrders onOpenCart={() => setIsCartOpen(true)} />
        )}

        {activeTab === 'profile' && <PatientProfile />}
      </div>

      {/* Checkout Modal */}
      {isCartOpen && (
        <PatientCartModal
          onClose={() => setIsCartOpen(false)}
          onOrderPlaced={(order) => {
            setIsCartOpen(false);
            setActiveTab('orders');
          }}
        />
      )}
    </div>
  );
};
