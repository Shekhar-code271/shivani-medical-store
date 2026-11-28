import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import type { MedicineBatch, BatchStatus } from '../../types/pharmacy';
import {
  Layers,
  Search,
  Plus,
  AlertTriangle,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Lock,
  Calendar,
  MapPin,
  X,
  FileSpreadsheet,
  ArrowUpDown,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';

export const BatchesView: React.FC<{ onNavigateToPOS?: (batch: MedicineBatch) => void }> = ({
  onNavigateToPOS,
}) => {
  const { batches, medicines, addBatch, quarantineBatch, addToast } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'ExpiringSoon' | 'Expired' | 'Active' | 'Quarantined'>('All');
  const [selectedStorage, setSelectedStorage] = useState<string>('All');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [quarantiningBatch, setQuarantiningBatch] = useState<MedicineBatch | null>(null);

  // Compute batches with metadata
  const enrichedBatches = useMemo(() => {
    const now = new Date();
    return batches.map((b) => {
      const med = medicines.find((m) => m.id === b.medicine_id);
      const exp = new Date(b.expiry_date);
      const diffTime = exp.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      return {
        ...b,
        medicine: med,
        days_to_expiry: diffDays,
      };
    });
  }, [batches, medicines]);

  // Unique storage locations
  const storageLocations = useMemo(() => {
    const set = new Set<string>();
    batches.forEach((b) => {
      if (b.storage_location) set.add(b.storage_location);
    });
    return Array.from(set);
  }, [batches]);

  // Filtering
  const filteredBatches = useMemo(() => {
    return enrichedBatches.filter((b) => {
      const medName = b.medicine ? b.medicine.brand_name.toLowerCase() : '';
      const genName = b.medicine ? b.medicine.generic_name.toLowerCase() : '';
      const matchSearch =
        searchQuery === '' ||
        b.batch_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        medName.includes(searchQuery.toLowerCase()) ||
        genName.includes(searchQuery.toLowerCase());

      let matchStatus = true;
      if (statusFilter === 'ExpiringSoon') {
        matchStatus = b.days_to_expiry <= 60 && b.days_to_expiry > 0 && b.status !== 'Quarantined';
      } else if (statusFilter === 'Expired') {
        matchStatus = b.days_to_expiry <= 0 || b.status === 'Expired';
      } else if (statusFilter === 'Active') {
        matchStatus = b.status === 'Active';
      } else if (statusFilter === 'Quarantined') {
        matchStatus = b.status === 'Quarantined';
      }

      const matchLocation = selectedStorage === 'All' || b.storage_location === selectedStorage;

      return matchSearch && matchStatus && matchLocation;
    });
  }, [enrichedBatches, searchQuery, statusFilter, selectedStorage]);

  // Stats
  const stats = useMemo(() => {
    const expired = enrichedBatches.filter((b) => b.days_to_expiry <= 0).length;
    const expiringIn30 = enrichedBatches.filter((b) => b.days_to_expiry > 0 && b.days_to_expiry <= 30).length;
    const expiringIn90 = enrichedBatches.filter((b) => b.days_to_expiry > 30 && b.days_to_expiry <= 90).length;
    const healthy = enrichedBatches.filter((b) => b.days_to_expiry > 90 && b.status === 'Active').length;
    return { expired, expiringIn30, expiringIn90, healthy };
  }, [enrichedBatches]);

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Batch Number',
      'Medicine Name',
      'Generic Name',
      'Manufacturing Date',
      'Expiry Date',
      'Days to Expiry',
      'Current Quantity',
      'Initial Quantity',
      'Cost Price',
      'Selling Price',
      'Storage Location',
      'Status',
    ];

    const rows = filteredBatches.map((b) => [
      `"${b.batch_number}"`,
      `"${b.medicine?.brand_name || ''}"`,
      `"${b.medicine?.generic_name || ''}"`,
      b.mfg_date,
      b.expiry_date,
      b.days_to_expiry,
      b.current_quantity,
      b.initial_quantity,
      b.purchase_cost,
      b.selling_price,
      `"${b.storage_location}"`,
      `"${b.status}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pharmpulse_batches_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'CSV Exported', 'Batch inventory exported successfully.');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
              <Layers className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Batch &amp; Expiry Tracking</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time lot traceability, shelf life monitoring, FEFO auto-allocation, and quarantine controls.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Batch Lot</span>
          </button>
        </div>
      </div>

      {/* FEFO Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border border-emerald-200/80 flex items-start gap-3.5 shadow-xs">
        <Sparkles className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-950">
          <p className="font-bold text-sm">FEFO (First-Expiry-First-Out) Dispensing Engine Active</p>
          <p className="mt-0.5 text-emerald-800 leading-relaxed">
            During Point of Sale dispensing, Shivani Medical Store automatically suggests and prioritizes batches expiring earliest,
            preventing wastage and ensuring regulatory compliance with minimum pharmacist intervention.
          </p>
        </div>
      </div>

      {/* Expiry Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <button
          onClick={() => setStatusFilter(statusFilter === 'Expired' ? 'All' : 'Expired')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            statusFilter === 'Expired'
              ? 'bg-rose-50 border-rose-300 ring-2 ring-rose-500'
              : 'bg-white border-slate-200 hover:border-rose-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">Expired Batches</span>
            <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-rose-600 mt-2">{stats.expired}</p>
          <p className="text-[11px] text-rose-700/80 mt-0.5">Immediate disposal required</p>
        </button>

        <button
          onClick={() => setStatusFilter(statusFilter === 'ExpiringSoon' ? 'All' : 'ExpiringSoon')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            statusFilter === 'ExpiringSoon'
              ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-500'
              : 'bg-white border-slate-200 hover:border-amber-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">Expiring in &le; 30d</span>
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-600 mt-2">{stats.expiringIn30}</p>
          <p className="text-[11px] text-amber-700/80 mt-0.5">High priority dispensing</p>
        </button>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 text-left">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Expiring 31–90d</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-blue-600 mt-2">{stats.expiringIn90}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Approaching warning window</p>
        </div>

        <button
          onClick={() => setStatusFilter(statusFilter === 'Active' ? 'All' : 'Active')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            statusFilter === 'Active'
              ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500'
              : 'bg-white border-slate-200 hover:border-emerald-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Healthy Batches</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-emerald-600 mt-2">{stats.healthy}</p>
          <p className="text-[11px] text-emerald-700/80 mt-0.5">&gt; 90 days validity</p>
        </button>
      </div>

      {/* Filter bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by batch lot #, medicine name, or active molecule..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="ExpiringSoon">Expiring Soon (&le;60d)</option>
            <option value="Expired">Expired</option>
            <option value="Quarantined">Quarantined / Locked</option>
          </select>

          <select
            value={selectedStorage}
            onChange={(e) => setSelectedStorage(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="All">All Storage Locations</option>
            {storageLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Batches Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Batch Lot Number</th>
                <th className="py-3.5 px-4">Medicine &amp; Strength</th>
                <th className="py-3.5 px-4">Mfg Date</th>
                <th className="py-3.5 px-4">Expiry Date &amp; Remaining</th>
                <th className="py-3.5 px-4">Stock Progress</th>
                <th className="py-3.5 px-4">Storage Shelf</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredBatches.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Layers className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600">No batch records match your filter.</p>
                  </td>
                </tr>
              ) : (
                filteredBatches.map((b) => {
                  const isExpired = (b.days_to_expiry ?? 0) <= 0;
                  const isExpiringSoon = (b.days_to_expiry ?? 0) > 0 && (b.days_to_expiry ?? 0) <= 30;
                  const percentLeft = Math.round((b.current_quantity / b.initial_quantity) * 100);

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Batch Lot */}
                      <td className="py-3 px-4 font-mono">
                        <span className="font-extrabold text-slate-900 text-sm">{b.batch_number}</span>
                        <p className="text-[10px] text-slate-400">Cost: {formatINR(b.purchase_cost)}</p>
                      </td>

                      {/* Medicine */}
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900 text-sm">
                          {b.medicine?.brand_name || 'Unknown Medicine'}
                        </p>
                        <p className="text-[11px] text-slate-500 italic">
                          {b.medicine?.generic_name} ({b.medicine?.strength})
                        </p>
                      </td>

                      {/* Mfg Date */}
                      <td className="py-3 px-4 text-slate-600 font-mono text-[11px]">
                        {b.mfg_date}
                      </td>

                      {/* Expiry Date */}
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-slate-900">{b.expiry_date}</div>
                        <div className="mt-1">
                          {isExpired ? (
                            <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 font-extrabold text-[10px] inline-flex items-center gap-1">
                              <ShieldAlert className="w-3 h-3" />
                              EXPIRED ({Math.abs(b.days_to_expiry ?? 0)}d ago)
                            </span>
                          ) : isExpiringSoon ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-black text-[10px] inline-flex items-center gap-1 animate-pulse">
                              <AlertTriangle className="w-3 h-3 text-amber-600" />
                              Expiring in {b.days_to_expiry} days!
                            </span>
                          ) : (
                            <span className="text-slate-500 text-[11px]">
                              {b.days_to_expiry} days remaining
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Stock Progress */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-black text-slate-900">{b.current_quantity}</span>
                          <span className="text-slate-400">/ {b.initial_quantity}</span>
                        </div>
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              percentLeft < 20 ? 'bg-rose-500' : percentLeft < 50 ? 'bg-amber-500' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${percentLeft}%` }}
                          />
                        </div>
                      </td>

                      {/* Storage Shelf */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{b.storage_location}</span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${
                            b.status === 'Quarantined'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : b.status === 'Expired'
                              ? 'bg-slate-200 text-slate-800'
                              : b.status === 'Expiring Soon'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {b.status !== 'Quarantined' && (
                            <button
                              onClick={() => setQuarantiningBatch(b)}
                              className="px-2.5 py-1 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 text-[11px] font-semibold transition-colors flex items-center gap-1"
                              title="Quarantine batch from dispensing"
                            >
                              <Lock className="w-3.5 h-3.5" />
                              <span>Quarantine</span>
                            </button>
                          )}

                          {onNavigateToPOS && b.status !== 'Quarantined' && b.status !== 'Expired' && b.current_quantity > 0 && (
                            <button
                              onClick={() => onNavigateToPOS(b)}
                              className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50 font-bold transition-colors"
                              title="Dispense this batch in POS"
                            >
                              <ShoppingCart className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Batch Modal */}
      {isAddModalOpen && (
        <AddBatchModal
          onClose={() => setIsAddModalOpen(false)}
          onAdd={async (batchData) => {
            await addBatch(batchData as any);
            setIsAddModalOpen(false);
          }}
        />
      )}

      {/* Quarantine Confirmation Modal */}
      {quarantiningBatch && (
        <QuarantineBatchModal
          batch={quarantiningBatch}
          onClose={() => setQuarantiningBatch(null)}
          onConfirm={async (reason) => {
            await quarantineBatch(quarantiningBatch.id, reason);
            setQuarantiningBatch(null);
          }}
        />
      )}
    </div>
  );
};

// Add Batch Modal
interface AddBatchModalProps {
  onClose: () => void;
  onAdd: (data: Partial<MedicineBatch>) => Promise<void>;
}

const AddBatchModal: React.FC<AddBatchModalProps> = ({ onClose, onAdd }) => {
  const { medicines } = usePharmacy();

  const [medicineId, setMedicineId] = useState<string>(medicines[0]?.id || '');
  const [batchNumber, setBatchNumber] = useState<string>(
    `LOT-${new Date().getFullYear()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
  );

  const [mfgDate, setMfgDate] = useState<string>(new Date().toISOString().slice(0, 10));
  // Default expiry 2 years from today
  const defaultExp = new Date();
  defaultExp.setFullYear(defaultExp.getFullYear() + 2);
  const [expiryDate, setExpiryDate] = useState<string>(defaultExp.toISOString().slice(0, 10));

  const [quantity, setQuantity] = useState<number>(100);
  const [purchaseCost, setPurchaseCost] = useState<number>(4.5);
  const [sellingPrice, setSellingPrice] = useState<number>(8.5);
  const [storageLocation, setStorageLocation] = useState<string>('Rack A-01');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Update defaults when medicine changes
  const handleMedChange = (id: string) => {
    setMedicineId(id);
    const selected = medicines.find((m) => m.id === id);
    if (selected) {
      setPurchaseCost(selected.unit_cost_price);
      setSellingPrice(selected.unit_selling_price);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!medicineId || !batchNumber) {
      alert('Medicine and Batch Number are required.');
      return;
    }

    setIsSubmitting(true);
    await onAdd({
      medicine_id: medicineId,
      batch_number: batchNumber,
      mfg_date: mfgDate,
      expiry_date: expiryDate,
      initial_quantity: Number(quantity),
      current_quantity: Number(quantity),
      purchase_cost: Number(purchaseCost),
      selling_price: Number(sellingPrice),
      storage_location: storageLocation,
      status: 'Active',
    });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Register New Medicine Batch</h2>
              <p className="text-xs text-slate-400">Inward inventory lot with expiry tracking</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Select Medicine *</label>
            <select
              value={medicineId}
              onChange={(e) => handleMedChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500"
            >
              {medicines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.brand_name} ({m.strength}) &bull; SKU: {m.sku}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Batch / Lot Number *</label>
            <input
              type="text"
              required
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Manufacturing Date</label>
              <input
                type="date"
                required
                value={mfgDate}
                onChange={(e) => setMfgDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Expiry Date *</label>
              <input
                type="date"
                required
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500 text-rose-700 font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Quantity (Units)</label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cost Price (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={purchaseCost}
                onChange={(e) => setPurchaseCost(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Selling Price (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-emerald-800 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Storage Shelf / Rack</label>
            <input
              type="text"
              placeholder="e.g. Rack A-01, Cold Fridge Unit 1, Shelf D-4"
              value={storageLocation}
              onChange={(e) => setStorageLocation(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-600/25 disabled:opacity-50"
            >
              {isSubmitting ? 'Registering...' : 'Register Batch'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Quarantine Batch Modal
interface QuarantineBatchModalProps {
  batch: MedicineBatch;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
}

const QuarantineBatchModal: React.FC<QuarantineBatchModalProps> = ({ batch, onClose, onConfirm }) => {
  const [reason, setReason] = useState<string>('Manufacturer safety recall notice received');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleQuarantine = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onConfirm(reason);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-rose-200 max-w-md w-full overflow-hidden">
        <div className="px-6 py-4 bg-rose-950 text-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-800 text-white">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Quarantine Batch Lot</h3>
              <p className="text-xs text-rose-300 font-mono">Lot: {batch.batch_number}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-rose-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleQuarantine} className="p-6 space-y-4 text-xs">
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 leading-relaxed">
            <p className="font-bold">Safety Lock Warning:</p>
            <p className="mt-0.5">
              Quarantining this batch will immediately lock all <strong>{batch.current_quantity} units</strong> from sale
              in the Point of Sale system. This action will be recorded in the immutable audit log.
            </p>
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1">Quarantine / Recall Reason *</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide reason (e.g. Broken seal, failed temperature logging, manufacturer recall)..."
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-rose-500"
            />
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
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-md shadow-rose-600/30 disabled:opacity-50"
            >
              {isSubmitting ? 'Locking...' : 'Confirm Quarantine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
