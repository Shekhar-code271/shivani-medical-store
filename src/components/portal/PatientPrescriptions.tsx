import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import type { Prescription } from '../../types/pharmacy';
import {
  FileText,
  Plus,
  Upload,
  Calendar,
  User,
  Building,
  CheckCircle2,
  Clock,
  ShoppingCart,
  ShieldCheck,
  AlertCircle,
  X,
  Sparkles,
} from 'lucide-react';

interface PatientPrescriptionsProps {
  onOpenCart: () => void;
}

export const PatientPrescriptions: React.FC<PatientPrescriptionsProps> = ({ onOpenCart }) => {
  const {
    prescriptions,
    activePatient,
    requestRefillForPrescription,
    uploadPatientPrescription,
    addToast,
  } = usePharmacy();

  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);

  // Form states for uploading prescription
  const [doctorName, setDoctorName] = useState<string>('');
  const [doctorLicenseNo, setDoctorLicenseNo] = useState<string>('MCI-');
  const [clinicName, setClinicName] = useState<string>('');
  const [diagnosis, setDiagnosis] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [medName, setMedName] = useState<string>('');
  const [dosage, setDosage] = useState<string>('1 tablet after food');
  const [frequency, setFrequency] = useState<string>('Twice daily');
  const [quantity, setQuantity] = useState<number>(30);
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Filter patient's prescriptions
  const patientPrescriptions = useMemo(() => {
    if (!activePatient) return [];
    return prescriptions.filter((rx) => rx.customer_id === activePatient.id);
  }, [prescriptions, activePatient]);

  const handleRefillAndOrder = async (rxId: string) => {
    await requestRefillForPrescription(rxId);
    onOpenCart();
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorName || !medName) return;

    try {
      setIsSubmitting(true);
      await uploadPatientPrescription({
        doctorName,
        doctorLicenseNo,
        clinicName,
        diagnosis,
        fileName: fileName || 'Prescription_Slip.pdf',
        notes,
        items: [
          {
            medicineName: medName,
            dosage,
            frequency,
            duration: '30 days',
            quantity: Number(quantity),
            instructions: 'Take as directed by doctor',
          },
        ],
      });
      setIsSubmitting(false);
      setIsUploadModalOpen(false);
      // Reset
      setDoctorName('');
      setMedName('');
      setDiagnosis('');
      setFileName('');
      setNotes('');
    } catch (err: any) {
      setIsSubmitting(false);
      addToast('error', 'Upload Error', err?.message || 'Failed to upload prescription.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner & Upload Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              My Clinical Prescriptions &amp; Refills
            </h2>
            <p className="text-xs text-slate-500">
              {patientPrescriptions.length} verified prescriptions on file for {activePatient?.name}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsUploadModalOpen(true)}
          className="px-4 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-purple-600/20 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Doctor's Prescription Slip</span>
        </button>
      </div>

      {/* Prescriptions Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {patientPrescriptions.map((rx) => {
          const refillsLeft = Math.max(0, rx.refills_allowed - rx.refills_used);
          const isExpired = new Date(rx.valid_until) < new Date();

          return (
            <div
              key={rx.id}
              className="rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-md shadow-xs p-5 flex flex-col justify-between space-y-4 hover:border-purple-300 transition-all"
            >
              <div className="space-y-3">
                {/* Header: Rx Number & Status */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-sm text-purple-950">
                      {rx.rx_number}
                    </span>
                    <span
                      className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                        rx.status === 'Dispensed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rx.status === 'Partially Dispensed'
                          ? 'bg-blue-100 text-blue-800'
                          : rx.status === 'Expired' || isExpired
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {isExpired ? 'Expired' : rx.status}
                    </span>
                  </div>

                  <span className="text-[10px] font-bold text-slate-500">
                    {refillsLeft} of {rx.refills_allowed} Refills Left
                  </span>
                </div>

                {/* Doctor & Clinic Info */}
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900">
                    <User className="w-3.5 h-3.5 text-purple-600" />
                    <span>{rx.doctor_name}</span>
                    {rx.doctor_license_no && (
                      <span className="text-[10px] font-mono text-slate-400 font-normal">
                        ({rx.doctor_license_no})
                      </span>
                    )}
                  </div>
                  {rx.clinic_hospital_name && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <Building className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{rx.clinic_hospital_name}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-1">
                    <Calendar className="w-3 h-3" />
                    <span>Issued: {rx.issue_date} &bull; Valid to: {rx.valid_until}</span>
                  </div>
                </div>

                {/* Diagnosis */}
                {rx.diagnosis && (
                  <div className="text-xs">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                      Diagnosis:
                    </span>
                    <p className="font-semibold text-slate-800 leading-snug">
                      {rx.diagnosis}
                    </p>
                  </div>
                )}

                {/* Prescribed Items Table */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Prescribed Medications ({rx.items.length}):
                  </span>
                  <div className="space-y-1 divide-y divide-slate-100">
                    {rx.items.map((it, idx) => (
                      <div key={idx} className="pt-1.5 first:pt-0 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-slate-900">{it.medicine_name}</p>
                          <p className="text-[10px] text-slate-500">
                            {it.dosage} &bull; {it.frequency}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-slate-700 text-xs">
                          Qty: {it.prescribed_quantity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  {rx.file_name ? `Attached: ${rx.file_name}` : 'Digitized Record'}
                </span>

                <button
                  onClick={() => handleRefillAndOrder(rx.id)}
                  disabled={refillsLeft === 0 || isExpired}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Order Refill Online</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {patientPrescriptions.length === 0 && (
        <div className="p-12 text-center bg-white/95 rounded-3xl border border-slate-200 text-slate-500 space-y-3">
          <FileText className="w-12 h-12 mx-auto text-slate-300" />
          <h3 className="text-base font-bold text-slate-800">No prescriptions found on file</h3>
          <p className="text-xs max-w-md mx-auto">
            You don't have any prescriptions registered yet. Click "Upload Doctor's Prescription Slip" above to add your doctor's Rx for verification.
          </p>
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs"
          >
            + Upload Prescription Slip
          </button>
        </div>
      )}

      {/* Upload Prescription Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 bg-purple-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-base">Upload Doctor's Prescription</h3>
              </div>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="p-1.5 rounded-lg text-purple-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 overflow-y-auto space-y-3.5 text-xs text-slate-800 flex-1">
              {/* Doctor Details */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Doctor's Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Rajesh Kulkarni, MD"
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">MCI / State Reg No.</label>
                  <input
                    type="text"
                    placeholder="MCI-12345"
                    value={doctorLicenseNo}
                    onChange={(e) => setDoctorLicenseNo(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Clinic / Hospital Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Lilavati Hospital"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Medical Diagnosis / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Hypertension, Seasonal Bronchitis"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-purple-500 text-xs"
                />
              </div>

              {/* Prescribed Medicine */}
              <div className="p-3 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-2">
                <span className="font-bold text-purple-950 uppercase text-[10px] tracking-wider block">
                  Prescribed Medicine Details:
                </span>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Medicine Name &amp; Strength *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Glucophage XR 500mg, Lipitor 20mg"
                    value={medName}
                    onChange={(e) => setMedName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Dosage Rule</label>
                    <input
                      type="text"
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Prescribed Qty</label>
                    <input
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-mono font-bold"
                    />
                  </div>
                </div>
              </div>

              {/* File Attachment */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Attach Rx Slip Photo / Document</label>
                <label className="border-2 border-dashed border-purple-300 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer hover:bg-purple-50/50 transition-colors">
                  <Upload className="w-5 h-5 text-purple-600 mb-1" />
                  <span className="font-bold text-purple-900 text-[11px]">
                    {fileName ? fileName : 'Click to select prescription file'}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setFileName(e.target.files[0].name);
                      }
                    }}
                  />
                </label>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold"
                >
                  Submit for Verification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
