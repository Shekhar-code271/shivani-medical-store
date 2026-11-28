import React, { useState } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import {
  User,
  HeartPulse,
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Gift,
  Award,
} from 'lucide-react';

export const PatientProfile: React.FC = () => {
  const { activePatient, updateCustomer, addToast } = usePharmacy();

  const [name, setName] = useState(activePatient?.name || '');
  const [phone, setPhone] = useState(activePatient?.phone || '');
  const [email, setEmail] = useState(activePatient?.email || '');
  const [bloodGroup, setBloodGroup] = useState(activePatient?.blood_group || 'O+');
  const [allergies, setAllergies] = useState(activePatient?.allergies || 'None');
  const [chronicDiseases, setChronicDiseases] = useState(activePatient?.chronic_diseases || '');
  const [address, setAddress] = useState(activePatient?.address || '');
  const [emergencyContact, setEmergencyContact] = useState(activePatient?.emergency_contact || '');
  const [isSaving, setIsSaving] = useState(false);

  if (!activePatient) {
    return (
      <div className="p-8 text-center text-slate-500 bg-white/95 rounded-3xl border border-slate-200">
        No active patient selected.
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await updateCustomer(activePatient.id, {
        name,
        phone,
        email,
        blood_group: bloodGroup,
        allergies,
        chronic_diseases: chronicDiseases,
        address,
        emergency_contact: emergencyContact,
      });
      setIsSaving(false);
      addToast('success', 'Profile Updated', 'Your patient health profile has been saved successfully.');
    } catch (err: any) {
      setIsSaving(false);
      addToast('error', 'Error', err?.message || 'Failed to update profile.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Digital Health Identity Card */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold text-[10px] uppercase tracking-wider inline-flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                Shivani Medical Store Digital Health Pass
              </span>
              <span className="font-mono text-xs text-slate-400">ID: {activePatient.code}</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {activePatient.name}
            </h2>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-rose-400" />
                Blood Group: <strong className="text-white">{activePatient.blood_group}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-emerald-400" />
                {activePatient.phone}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-sky-400" />
                {activePatient.email || 'No email registered'}
              </span>
            </div>

            {/* Critical Allergy Tag */}
            <div className="pt-1 flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs inline-flex items-center gap-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Known Allergies: {activePatient.allergies || 'None reported'}</span>
              </div>
              {activePatient.chronic_diseases && (
                <div className="px-3 py-1.5 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs inline-flex items-center gap-1.5">
                  <span>Conditions: {activePatient.chronic_diseases}</span>
                </div>
              )}
            </div>
          </div>

          {/* Loyalty & Rewards Badge */}
          <div className="md:col-span-4 bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 space-y-2 text-center md:text-right">
            <div className="flex items-center justify-center md:justify-end gap-1.5 text-amber-300 font-bold text-xs">
              <Award className="w-4 h-4" />
              <span>Shivani Care+ Member</span>
            </div>
            <p className="text-2xl font-black text-white font-mono">
              {activePatient.loyalty_points} <span className="text-xs font-normal text-slate-300">Points</span>
            </p>
            <p className="text-[11px] text-slate-300">
              {activePatient.total_orders} orders completed &bull; Total spent {formatINR(activePatient.total_spent)}
            </p>
            <div className="text-[10px] text-emerald-400 font-bold pt-1">
              ✓ Eligible for Free 2-Hour Express Delivery
            </div>
          </div>
        </div>
      </div>

      {/* Profile & Medical Records Editor */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
        <h3 className="font-extrabold text-base text-slate-900 pb-2 border-b border-slate-100 flex items-center gap-2">
          <User className="w-5 h-5 text-emerald-600" />
          <span>Update Medical Details &amp; Contacts</span>
        </h3>

        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-800">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Legal Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Mobile Phone Number *</label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
            >
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-rose-800 mb-1 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              <span>Known Drug Allergies (Crucial for clinical safety check)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Penicillin, Sulfa drugs, Aspirin, NSAIDs"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-rose-300 bg-rose-50/40 text-rose-950 font-bold focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Chronic Health Conditions</label>
            <input
              type="text"
              placeholder="e.g. Type 2 Diabetes, Hypertension, Asthma"
              value={chronicDiseases}
              onChange={(e) => setChronicDiseases(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Default Home Delivery Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-700 mb-1">Emergency Contact Person &amp; Phone</label>
            <input
              type="text"
              placeholder="Name (Phone Number)"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="sm:col-span-2 pt-2 flex items-center justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
