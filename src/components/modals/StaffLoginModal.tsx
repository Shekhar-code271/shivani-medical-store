import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import {
  ShieldCheck,
  Lock,
  KeyRound,
  X,
  ArrowRight,
  AlertCircle,
  Sparkles,
  UserCheck,
  Activity,
} from 'lucide-react';

interface StaffLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const StaffLoginModal: React.FC<StaffLoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { staffLogin } = usePharmacy();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [showDemoHint, setShowDemoHint] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!pin.trim()) {
      setError('Please enter your staff PIN or password.');
      return;
    }

    const ok = staffLogin(pin);
    if (ok) {
      setPin('');
      setError('');
      onClose();
      if (onSuccess) onSuccess();
    } else {
      setError('Invalid PIN code. Licensed pharmacy credentials required.');
    }
  };

  const handleQuickDemoLogin = () => {
    setPin('1234');
    const ok = staffLogin('1234');
    if (ok) {
      setPin('');
      setError('');
      onClose();
      if (onSuccess) onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200/80 max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-200">
        {/* Header with Dark Green Medical Accent */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center shadow-lg shadow-emerald-500/10">
              <Lock className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Staff Authentication
              </span>
              <h2 className="text-lg font-black text-white mt-0.5">Staff Pharmacy OS Access</h2>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800">Protected Workspace: </span>
              Inventory management, batch tracking, procurement, and POS billing are restricted to licensed pharmacy staff. Patients cannot access this area.
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Staff Security PIN / Passcode
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter 4-digit PIN (e.g. 1234)"
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-sm font-mono tracking-widest"
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
              {error && (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-600 font-semibold animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* Quick Demo Access Button */}
            <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  Demo Reviewer Access
                </p>
                <p className="text-[11px] text-emerald-700">Default Staff PIN is <strong>1234</strong> or <strong>admin</strong></p>
              </div>
              <button
                type="button"
                onClick={handleQuickDemoLogin}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors shrink-0"
              >
                1-Tap Demo Login
              </button>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Back to Patient Store
              </button>

              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-slate-900/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Authorize &amp; Enter Staff OS</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
