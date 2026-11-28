import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import type { Customer, Prescription, PrescriptionItem } from '../../types/pharmacy';
import {
  FileText,
  Users,
  Plus,
  Search,
  ShoppingCart,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Phone,
  Mail,
  Calendar,
  Building,
  User,
  ShieldAlert,
  ChevronRight,
  X,
  FileCheck,
  Stethoscope,
  Clock,
  Sparkles,
} from 'lucide-react';

interface PrescriptionsViewProps {
  onNavigateToPOS?: () => void;
}

export const PrescriptionsView: React.FC<PrescriptionsViewProps> = ({ onNavigateToPOS }) => {
  const {
    prescriptions,
    customers,
    medicines,
    addPrescription,
    addCustomer,
    updateCustomer,
    updatePrescriptionStatus,
    loadPrescriptionToCart,
    addToast,
  } = usePharmacy();

  const [activeTab, setActiveTab] = useState<'prescriptions' | 'customers'>('prescriptions');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modals
  const [isAddRxModalOpen, setIsAddRxModalOpen] = useState<boolean>(false);
  const [isAddCustomerModalOpen, setIsAddCustomerModalOpen] = useState<boolean>(false);
  const [viewingRx, setViewingRx] = useState<Prescription | null>(null);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Filtered Prescriptions
  const filteredPrescriptions = useMemo(() => {
    return prescriptions.filter((rx) => {
      const matchSearch =
        searchQuery === '' ||
        rx.rx_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (rx.customer_name && rx.customer_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        rx.doctor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (rx.diagnosis && rx.diagnosis.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchStatus = statusFilter === 'All' || rx.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [prescriptions, searchQuery, statusFilter]);

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    return customers.filter((c) => {
      return (
        searchQuery === '' ||
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery) ||
        c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.allergies && c.allergies.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    });
  }, [customers, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-100 text-purple-800">
              <FileText className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Prescriptions &amp; Customers</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Clinical dosage records, digital prescription dispensing, allergy protection, and patient profiles.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activeTab === 'prescriptions' ? (
            <button
              onClick={() => setIsAddRxModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Digitize Prescription</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAddCustomerModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Register Patient</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200">
        <button
          onClick={() => {
            setActiveTab('prescriptions');
            setSearchQuery('');
          }}
          className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
            activeTab === 'prescriptions'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Prescriptions ({prescriptions.length})</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('customers');
            setSearchQuery('');
          }}
          className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
            activeTab === 'customers'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Patient Directory ({customers.length})</span>
        </button>
      </div>

      {/* PRESCRIPTIONS TAB */}
      {activeTab === 'prescriptions' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Rx number, patient name, doctor, diagnosis..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Rx Statuses</option>
                <option value="New">New / Undispensed</option>
                <option value="Partially Dispensed">Partially Dispensed</option>
                <option value="Dispensed">Fully Dispensed</option>
                <option value="Expired">Expired</option>
              </select>
            </div>
          </div>

          {/* Prescriptions Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-4">Rx Number</th>
                    <th className="py-3.5 px-4">Patient / Customer</th>
                    <th className="py-3.5 px-4">Physician &amp; Hospital</th>
                    <th className="py-3.5 px-4">Diagnosis</th>
                    <th className="py-3.5 px-4">Validity &amp; Refills</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredPrescriptions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        <FileText className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">No prescriptions found.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredPrescriptions.map((rx) => (
                      <tr key={rx.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono">
                          <span className="font-extrabold text-purple-950 text-sm">{rx.rx_number}</span>
                          <p className="text-[10px] text-slate-400">Issued: {rx.issue_date}</p>
                        </td>

                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{rx.customer_name || 'Patient'}</p>
                          <p className="text-[10px] text-slate-400">{rx.items.length} prescribed med(s)</p>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 font-bold text-slate-900">
                            <Stethoscope className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                            <span>{rx.doctor_name}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {rx.clinic_hospital_name || 'Clinic'} {rx.doctor_license_no && `(${rx.doctor_license_no})`}
                          </p>
                        </td>

                        <td className="py-3 px-4 max-w-xs">
                          <p className="font-medium text-slate-700 truncate" title={rx.diagnosis}>
                            {rx.diagnosis || 'General prescription'}
                          </p>
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800">Until: {rx.valid_until}</span>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            Refills: {rx.refills_used} / {rx.refills_allowed} used
                          </p>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${
                              rx.status === 'Dispensed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : rx.status === 'Partially Dispensed'
                                ? 'bg-amber-100 text-amber-800'
                                : rx.status === 'New'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {rx.status}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {rx.status !== 'Dispensed' && rx.status !== 'Expired' && (
                              <button
                                onClick={() => {
                                  loadPrescriptionToCart(rx);
                                  if (onNavigateToPOS) onNavigateToPOS();
                                }}
                                className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs flex items-center gap-1 transition-all"
                                title="Load prescribed medicines to POS cart"
                              >
                                <ShoppingCart className="w-3 h-3" />
                                <span>Dispense to POS</span>
                              </button>
                            )}

                            <button
                              onClick={() => setViewingRx(rx)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-[11px] font-semibold transition-colors"
                            >
                              View
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMERS TAB */}
      {activeTab === 'customers' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search patients by name, phone, code, or allergies..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCustomers.map((c) => (
              <div key={c.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 font-extrabold text-sm flex items-center justify-center">
                      {c.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900">{c.name}</h3>
                      <p className="text-[11px] font-mono text-slate-500">
                        {c.code} &bull; {c.gender}, Born: {c.dob} &bull; Blood: {c.blood_group}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {c.loyalty_points} Points
                  </span>
                </div>

                {/* Allergies & Chronic Conditions */}
                <div className="space-y-1.5 pt-1">
                  {c.allergies && c.allergies !== 'None' ? (
                    <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 text-xs flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="font-bold">Allergy Warning: {c.allergies}</span>
                    </div>
                  ) : (
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>No known drug allergies reported</span>
                    </div>
                  )}

                  {c.chronic_diseases && (
                    <div className="text-[11px] text-slate-600 font-medium">
                      Chronic Conditions: <strong>{c.chronic_diseases}</strong>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{c.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{c.email || 'No email'}</span>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-500 flex items-center justify-between border-t border-slate-100">
                  <span>Total Spent: <strong className="text-slate-900">{formatINR(c.total_spent)}</strong> ({c.total_orders} orders)</span>
                  <button
                    onClick={() => setEditingCustomer(c)}
                    className="text-emerald-700 font-bold hover:underline"
                  >
                    Edit Patient &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DIGITIZE PRESCRIPTION MODAL */}
      {isAddRxModalOpen && (
        <AddPrescriptionModal
          onClose={() => setIsAddRxModalOpen(false)}
          onAdd={async (rxData, items) => {
            await addPrescription(rxData as any, items);
            setIsAddRxModalOpen(false);
          }}
        />
      )}

      {/* REGISTER / EDIT CUSTOMER MODAL */}
      {(isAddCustomerModalOpen || editingCustomer) && (
        <CustomerFormModal
          customer={editingCustomer}
          onClose={() => {
            setIsAddCustomerModalOpen(false);
            setEditingCustomer(null);
          }}
          onSave={async (data) => {
            if (editingCustomer) {
              await updateCustomer(editingCustomer.id, data);
              setEditingCustomer(null);
            } else {
              await addCustomer(data as any);
              setIsAddCustomerModalOpen(false);
            }
          }}
        />
      )}

      {/* VIEW PRESCRIPTION MODAL */}
      {viewingRx && (
        <PrescriptionDetailModal
          prescription={viewingRx}
          onClose={() => setViewingRx(null)}
          onDispense={() => {
            loadPrescriptionToCart(viewingRx);
            setViewingRx(null);
            if (onNavigateToPOS) onNavigateToPOS();
          }}
        />
      )}
    </div>
  );
};

// Add Prescription Modal
interface AddPrescriptionModalProps {
  onClose: () => void;
  onAdd: (rxData: Partial<Prescription>, items: Omit<PrescriptionItem, 'id' | 'prescription_id'>[]) => Promise<void>;
}

const AddPrescriptionModal: React.FC<AddPrescriptionModalProps> = ({ onClose, onAdd }) => {
  const { customers, medicines } = usePharmacy();

  const [customerId, setCustomerId] = useState<string>(customers[0]?.id || '');
  const [doctorName, setDoctorName] = useState<string>('Dr. Evelyn Reed, MD');
  const [doctorLicenseNo, setDoctorLicenseNo] = useState<string>('MED-LIC-44819');
  const [clinicHospitalName, setClinicHospitalName] = useState<string>('Metropolitan Health Clinic');

  const [issueDate, setIssueDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const defaultValid = new Date();
  defaultValid.setMonth(defaultValid.getMonth() + 6);
  const [validUntil, setValidUntil] = useState<string>(defaultValid.toISOString().slice(0, 10));

  const [diagnosis, setDiagnosis] = useState<string>('Bacterial pharyngitis & fever');
  const [refillsAllowed, setRefillsAllowed] = useState<number>(2);
  const [notes, setNotes] = useState<string>('Take medications with food.');

  // Medication items
  const [items, setItems] = useState<
    Array<{
      medicineId: string;
      medicineName: string;
      dosage: string;
      frequency: string;
      duration: string;
      prescribedQuantity: number;
      instructions: string;
    }>
  >([
    {
      medicineId: medicines[0]?.id || '',
      medicineName: medicines[0]?.brand_name || 'Amoxil Forte',
      dosage: '1 capsule three times daily',
      frequency: 'TID',
      duration: '7 days',
      prescribedQuantity: 21,
      instructions: 'Complete full course',
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        medicineId: medicines[1]?.id || '',
        medicineName: medicines[1]?.brand_name || 'Calpol T',
        dosage: '1 tablet every 6 hours as needed',
        frequency: 'PRN',
        duration: '5 days',
        prescribedQuantity: 10,
        instructions: 'For fever or severe pain',
      },
    ]);
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateItem = (idx: number, field: string, val: any) => {
    setItems((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      if (field === 'medicineId') {
        const med = medicines.find((m) => m.id === val);
        if (med) copy[idx].medicineName = `${med.brand_name} (${med.strength})`;
      }
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('Please prescribe at least one medicine.');
      return;
    }

    const patient = customers.find((c) => c.id === customerId);
    setIsSubmitting(true);

    const formattedItems = items.map((it) => ({
      medicine_id: it.medicineId,
      medicine_name: it.medicineName,
      dosage: it.dosage,
      frequency: it.frequency,
      duration: it.duration,
      prescribed_quantity: it.prescribedQuantity,
      dispensed_quantity: 0,
      instructions: it.instructions,
    }));

    await onAdd(
      {
        customer_id: customerId,
        customer_name: patient?.name,
        doctor_name: doctorName,
        doctor_license_no: doctorLicenseNo,
        clinic_hospital_name: clinicHospitalName,
        issue_date: issueDate,
        valid_until: validUntil,
        diagnosis,
        refills_allowed: Number(refillsAllowed),
        notes,
      },
      formattedItems
    );

    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-purple-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-800 text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Digitize Clinical Prescription</h2>
              <p className="text-xs text-purple-300">Convert physical prescription to verified electronic record</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-purple-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          {/* Patient Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Patient *</label>
              <select
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-emerald-500"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone}) {c.allergies && `[Allergy: ${c.allergies}]`}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Diagnosis / Indication</label>
              <input
                type="text"
                required
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Doctor Details */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Prescribing Physician *</label>
              <input
                type="text"
                required
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Doctor Medical License #</label>
              <input
                type="text"
                value={doctorLicenseNo}
                onChange={(e) => setDoctorLicenseNo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Hospital / Clinic</label>
              <input
                type="text"
                value={clinicHospitalName}
                onChange={(e) => setClinicHospitalName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          {/* Validity & Refills */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Issue Date</label>
              <input
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Valid Until Date</label>
              <input
                type="date"
                required
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Refills Allowed</label>
              <input
                type="number"
                min="0"
                max="12"
                value={refillsAllowed}
                onChange={(e) => setRefillsAllowed(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
              />
            </div>
          </div>

          {/* Prescribed Items Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Prescribed Medications &amp; Dosages
              </label>
              <button
                type="button"
                onClick={addItem}
                className="text-purple-700 hover:text-purple-800 font-bold flex items-center gap-1 text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Medication</span>
              </button>
            </div>

            <div className="space-y-3 max-h-56 overflow-y-auto border border-slate-200 rounded-2xl p-3 bg-slate-50">
              {items.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={item.medicineId}
                      onChange={(e) => updateItem(idx, 'medicineId', e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold"
                    >
                      {medicines.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.brand_name} ({m.strength}) &bull; {m.generic_name}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-slate-400 font-bold">Total Qty:</span>
                      <input
                        type="number"
                        min="1"
                        value={item.prescribedQuantity}
                        onChange={(e) => updateItem(idx, 'prescribedQuantity', Number(e.target.value))}
                        className="w-16 px-2 py-1 rounded-lg border border-slate-300 font-bold text-center"
                      />
                    </div>

                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Dosage (e.g. 1 tab morning & evening)"
                      value={item.dosage}
                      onChange={(e) => updateItem(idx, 'dosage', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Frequency (e.g. BID, Once daily)"
                      value={item.frequency}
                      onChange={(e) => updateItem(idx, 'frequency', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Duration (e.g. 7 days, 1 month)"
                      value={item.duration}
                      onChange={(e) => updateItem(idx, 'duration', e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold shadow-md shadow-purple-700/25 disabled:opacity-50"
            >
              {isSubmitting ? 'Digitizing...' : 'Save & Digitize Prescription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Customer Form Modal (Add / Edit)
interface CustomerFormModalProps {
  customer: Customer | null;
  onClose: () => void;
  onSave: (data: Partial<Customer>) => Promise<void>;
}

const CustomerFormModal: React.FC<CustomerFormModalProps> = ({ customer, onClose, onSave }) => {
  const isEditing = !!customer;

  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>(customer?.gender || 'Female');
  const [dob, setDob] = useState(customer?.dob || '1988-06-15');
  const [bloodGroup, setBloodGroup] = useState(customer?.blood_group || 'O+');
  const [allergies, setAllergies] = useState(customer?.allergies || 'None');
  const [chronicDiseases, setChronicDiseases] = useState(customer?.chronic_diseases || '');
  const [address, setAddress] = useState(customer?.address || '');
  const [emergencyContact, setEmergencyContact] = useState(customer?.emergency_contact || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Patient name and phone are required.');
      return;
    }

    setIsSubmitting(true);
    await onSave({
      name,
      phone,
      email,
      gender,
      dob,
      blood_group: bloodGroup,
      allergies,
      chronic_diseases: chronicDiseases,
      address,
      emergency_contact: emergencyContact,
      status: 'Active',
      code: customer?.code || '',
    });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {isEditing ? `Edit Patient Profile: ${customer.name}` : 'Register New Patient'}
              </h2>
              <p className="text-xs text-slate-400">Clinical medical records, allergy flags &amp; contacts</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Blood Group</label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
              >
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-rose-800 mb-1">
              Known Drug Allergies (CRITICAL SAFETY)
            </label>
            <input
              type="text"
              placeholder="e.g. Penicillin (Anaphylaxis), Sulfa drugs, Aspirin"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-rose-300 bg-rose-50/50 text-rose-950 font-bold"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Chronic Conditions</label>
            <input
              type="text"
              placeholder="e.g. Hypertension, Asthma, Type 2 Diabetes"
              value={chronicDiseases}
              onChange={(e) => setChronicDiseases(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Residential Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Emergency Contact</label>
              <input
                type="text"
                placeholder="Name & contact phone"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-600/25 disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Patient Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Prescription Detail Modal
interface PrescriptionDetailModalProps {
  prescription: Prescription;
  onClose: () => void;
  onDispense: () => void;
}

const PrescriptionDetailModal: React.FC<PrescriptionDetailModalProps> = ({ prescription, onClose, onDispense }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 bg-purple-950 text-white flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold font-mono">{prescription.rx_number}</h2>
            <p className="text-xs text-purple-300">Patient: {prescription.customer_name}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-purple-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-purple-50/50 border border-purple-100">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Prescribed By</span>
              <p className="font-bold text-slate-900 mt-0.5">{prescription.doctor_name}</p>
              <p className="text-[10px] text-slate-500">{prescription.clinic_hospital_name}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Validity &amp; Refills</span>
              <p className="font-bold text-slate-900 mt-0.5">Valid until {prescription.valid_until}</p>
              <p className="text-[10px] text-slate-500">{prescription.refills_used} of {prescription.refills_allowed} refills used</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">Prescribed Items</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {prescription.items.map((it, idx) => (
                <div key={idx} className="p-3">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900 text-sm">{it.medicine_name}</p>
                    <span className="font-extrabold text-purple-900">
                      Dispensed: {it.dispensed_quantity || 0} / {it.prescribed_quantity}
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1 font-medium">{it.dosage} &bull; {it.frequency} &bull; {it.duration}</p>
                  {it.instructions && <p className="text-[11px] text-slate-400 italic mt-0.5">{it.instructions}</p>}
                </div>
              ))}
            </div>
          </div>

          {prescription.notes && (
            <div className="p-3 rounded-xl bg-slate-50 text-slate-600">
              <span className="font-bold text-slate-700 block mb-0.5">Clinical Notes:</span>
              <p>{prescription.notes}</p>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs"
          >
            Close
          </button>
          <button
            onClick={onDispense}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/25 flex items-center gap-1.5"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Dispense in POS &rarr;</span>
          </button>
        </div>
      </div>
    </div>
  );
};
