import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import type { Medicine, MedicineCategory, DosageForm, UnitOfMeasure } from '../../types/pharmacy';
import {
  Pill,
  Search,
  Plus,
  Filter,
  AlertTriangle,
  FileSpreadsheet,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  X,
  Layers,
  ThermometerSnowflake,
  ShieldAlert,
  ChevronDown,
} from 'lucide-react';

const CATEGORIES: MedicineCategory[] = [
  'Antibiotic',
  'Analgesic',
  'Antipyretic',
  'Cardiovascular',
  'Antidiabetic',
  'Respiratory',
  'Gastrointestinal',
  'Dermatology',
  'Vitamins & Supplements',
  'Neurology',
  'Ophthalmology',
  'Other',
];

const DOSAGE_FORMS: DosageForm[] = [
  'Tablet',
  'Capsule',
  'Syrup',
  'Injection',
  'Ointment',
  'Inhaler',
  'Drops',
  'Powder',
  'Suppository',
];

const UOM_LIST: UnitOfMeasure[] = ['Strip', 'Bottle', 'Box', 'Vial', 'Ampoule', 'Tube', 'Sachet', 'Unit'];

export const MedicinesView: React.FC<{ onNavigateToPOS?: (med: Medicine) => void }> = ({ onNavigateToPOS }) => {
  const { medicines, addMedicine, updateMedicine, deleteMedicine, getBatchesForMedicine, addToast } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedForm, setSelectedForm] = useState<string>('All');
  const [prescriptionFilter, setPrescriptionFilter] = useState<'All' | 'Rx' | 'OTC'>('All');
  const [stockFilter, setStockFilter] = useState<'All' | 'LowStock' | 'OutOfStock' | 'InStock'>('All');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [viewingMedicine, setViewingMedicine] = useState<Medicine | null>(null);

  // Filtered medicines
  const filteredMedicines = useMemo(() => {
    return medicines.filter((med) => {
      const matchSearch =
        searchQuery === '' ||
        med.brand_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (med.barcode && med.barcode.includes(searchQuery));

      const matchCat = selectedCategory === 'All' || med.category === selectedCategory;
      const matchForm = selectedForm === 'All' || med.dosage_form === selectedForm;

      const matchRx =
        prescriptionFilter === 'All' ||
        (prescriptionFilter === 'Rx' && med.prescription_required) ||
        (prescriptionFilter === 'OTC' && !med.prescription_required);

      const matchStock =
        stockFilter === 'All' ||
        (stockFilter === 'LowStock' && med.total_stock > 0 && med.total_stock <= med.reorder_level) ||
        (stockFilter === 'OutOfStock' && med.total_stock <= 0) ||
        (stockFilter === 'InStock' && med.total_stock > med.reorder_level);

      return matchSearch && matchCat && matchForm && matchRx && matchStock;
    });
  }, [medicines, searchQuery, selectedCategory, selectedForm, prescriptionFilter, stockFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = medicines.length;
    const lowStock = medicines.filter((m) => m.total_stock > 0 && m.total_stock <= m.reorder_level).length;
    const outOfStock = medicines.filter((m) => m.total_stock === 0).length;
    const totalValuation = medicines.reduce((sum, m) => sum + m.total_stock * m.unit_cost_price, 0);

    return { total, lowStock, outOfStock, totalValuation };
  }, [medicines]);

  // CSV Export
  const handleExportCSV = () => {
    const headers = [
      'SKU',
      'Barcode',
      'Brand Name',
      'Generic Name',
      'Category',
      'Dosage Form',
      'Strength',
      'Route',
      'Manufacturer',
      'UOM',
      'Pack Size',
      'Cost Price',
      'Selling Price',
      'MRP',
      'Prescription Required',
      'Storage Condition',
      'Reorder Level',
      'Total Stock',
      'Status',
    ];

    const rows = filteredMedicines.map((m) => [
      `"${m.sku}"`,
      `"${m.barcode || ''}"`,
      `"${m.brand_name}"`,
      `"${m.generic_name}"`,
      `"${m.category}"`,
      `"${m.dosage_form}"`,
      `"${m.strength}"`,
      `"${m.route}"`,
      `"${m.manufacturer}"`,
      `"${m.uom}"`,
      m.units_per_pack,
      m.unit_cost_price,
      m.unit_selling_price,
      m.mrp,
      m.prescription_required ? 'Yes' : 'No',
      `"${m.storage_condition}"`,
      m.reorder_level,
      m.total_stock,
      `"${m.status}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pharmpulse_medicines_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'CSV Exported', 'Medicine catalog exported successfully.');
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
              <Pill className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Medicine Catalog</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Enterprise drug formulary with 18 fields, barcode tracking, storage conditions, and live batch inventory.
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
            <span>Add Medicine</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Formulations</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">{stats.total}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Active catalog items</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Pill className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Low Stock Alert</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-0.5">{stats.lowStock}</p>
            <p className="text-[11px] text-amber-600 mt-0.5 font-medium">Below reorder point</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Out of Stock</p>
            <p className="text-2xl font-extrabold text-rose-600 mt-0.5">{stats.outOfStock}</p>
            <p className="text-[11px] text-rose-600 mt-0.5 font-medium">Needs procurement</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Catalog Valuation</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {formatINR(stats.totalValuation)}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Total stock at cost</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Search & Filters Bar */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by brand name, generic name, SKU or barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Category select */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            {/* Form select */}
            <select
              value={selectedForm}
              onChange={(e) => setSelectedForm(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Forms</option>
              {DOSAGE_FORMS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            {/* Prescription Filter */}
            <select
              value={prescriptionFilter}
              onChange={(e) => setPrescriptionFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">Rx &amp; OTC</option>
              <option value="Rx">Rx Only</option>
              <option value="OTC">OTC Only</option>
            </select>

            {/* Stock status filter */}
            <select
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value as any)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="All">All Stock Levels</option>
              <option value="InStock">Normal Stock</option>
              <option value="LowStock">Low Stock (≤ Reorder)</option>
              <option value="OutOfStock">Out of Stock (0)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span>
            Showing <strong>{filteredMedicines.length}</strong> of <strong>{medicines.length}</strong> formulations
          </span>
          {(selectedCategory !== 'All' ||
            selectedForm !== 'All' ||
            prescriptionFilter !== 'All' ||
            stockFilter !== 'All' ||
            searchQuery !== '') && (
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedForm('All');
                setPrescriptionFilter('All');
                setStockFilter('All');
                setSearchQuery('');
              }}
              className="text-emerald-700 font-bold hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Medicines Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Medicine &amp; Generic</th>
                <th className="py-3.5 px-4">SKU / Barcode</th>
                <th className="py-3.5 px-4">Category &amp; Form</th>
                <th className="py-3.5 px-4">Pricing (Cost / Sell / MRP)</th>
                <th className="py-3.5 px-4">Storage &amp; Rx</th>
                <th className="py-3.5 px-4 text-center">Available Stock</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredMedicines.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <Pill className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                    <p className="font-semibold text-slate-600">No medicines match your filter criteria.</p>
                    <p className="text-xs mt-1">Try adjusting the search query or reset your filters.</p>
                  </td>
                </tr>
              ) : (
                filteredMedicines.map((med) => {
                  const isLow = med.total_stock > 0 && med.total_stock <= med.reorder_level;
                  const isOut = med.total_stock <= 0;

                  return (
                    <tr key={med.id} className="hover:bg-slate-50/70 transition-colors group">
                      {/* Name & Generic */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                          <span>{med.brand_name}</span>
                          <span className="text-[11px] font-normal text-slate-500">({med.strength})</span>
                        </div>
                        <p className="text-[11px] text-slate-500 italic mt-0.5">{med.generic_name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{med.manufacturer}</p>
                      </td>

                      {/* SKU / Barcode */}
                      <td className="py-3 px-4 font-mono text-[11px]">
                        <span className="font-bold text-slate-800">{med.sku}</span>
                        {med.barcode && <p className="text-slate-400 text-[10px]">{med.barcode}</p>}
                      </td>

                      {/* Category & Form */}
                      <td className="py-3 px-4">
                        <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[10px]">
                          {med.category}
                        </span>
                        <p className="text-slate-600 mt-1 font-medium text-[11px]">
                          {med.dosage_form} &bull; {med.uom} of {med.units_per_pack}
                        </p>
                      </td>

                      {/* Pricing */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                          <span className="text-emerald-700 text-sm">{formatINR(med.unit_selling_price)}</span>
                          <span className="text-slate-400 text-[10px]">/ unit</span>
                        </div>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>Cost: {formatINR(med.unit_cost_price)}</span>
                          <span>MRP: {formatINR(med.mrp)}</span>
                        </div>
                      </td>

                      {/* Storage & Rx */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          {med.prescription_required ? (
                            <span className="px-1.5 py-0.5 rounded-md bg-rose-100 text-rose-800 font-extrabold text-[10px]">
                              Rx REQUIRED
                            </span>
                          ) : (
                            <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              OTC
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1 truncate max-w-[160px]" title={med.storage_condition}>
                          {med.storage_condition}
                        </p>
                      </td>

                      {/* Total Stock */}
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex flex-col items-center">
                          <span
                            className={`text-sm font-extrabold px-2.5 py-0.5 rounded-full ${
                              isOut
                                ? 'bg-rose-100 text-rose-700'
                                : isLow
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {med.total_stock} {med.uom}s
                          </span>
                          <span className="text-[10px] text-slate-400 mt-0.5">
                            Reorder @ {med.reorder_level}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingMedicine(med)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                            title="View Full Formulary Details & Batches"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingMedicine(med)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-slate-100 transition-colors"
                            title="Edit Medicine"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete ${med.brand_name} from catalog? This also removes its batches.`)) {
                                deleteMedicine(med.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete Medicine"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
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

      {/* Add / Edit Medicine Modal */}
      {(isAddModalOpen || editingMedicine) && (
        <MedicineFormModal
          medicine={editingMedicine}
          onClose={() => {
            setIsAddModalOpen(false);
            setEditingMedicine(null);
          }}
          onSave={async (formData) => {
            if (editingMedicine) {
              await updateMedicine(editingMedicine.id, formData);
              setEditingMedicine(null);
            } else {
              await addMedicine(formData as any);
              setIsAddModalOpen(false);
            }
          }}
        />
      )}

      {/* Medicine Details Drawer */}
      {viewingMedicine && (
        <MedicineDetailDrawer
          medicine={viewingMedicine}
          onClose={() => setViewingMedicine(null)}
          onEdit={() => {
            setEditingMedicine(viewingMedicine);
            setViewingMedicine(null);
          }}
          onNavigateToPOS={onNavigateToPOS}
        />
      )}
    </div>
  );
};

// Form Modal Component for Adding/Editing Medicine
interface MedicineFormModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onSave: (data: Partial<Medicine>) => Promise<void>;
}

const MedicineFormModal: React.FC<MedicineFormModalProps> = ({ medicine, onClose, onSave }) => {
  const isEditing = !!medicine;

  const [sku, setSku] = useState(medicine?.sku || `MED-${Math.random().toString(36).substring(2, 6).toUpperCase()}-100`);
  const [barcode, setBarcode] = useState(medicine?.barcode || '');
  const [brandName, setBrandName] = useState(medicine?.brand_name || '');
  const [genericName, setGenericName] = useState(medicine?.generic_name || '');
  const [category, setCategory] = useState<MedicineCategory>(medicine?.category || 'Antibiotic');
  const [dosageForm, setDosageForm] = useState<DosageForm>(medicine?.dosage_form || 'Tablet');
  const [strength, setStrength] = useState(medicine?.strength || '500 mg');
  const [route, setRoute] = useState(medicine?.route || 'Oral');
  const [manufacturer, setManufacturer] = useState(medicine?.manufacturer || '');
  const [uom, setUom] = useState<UnitOfMeasure>(medicine?.uom || 'Strip');
  const [unitsPerPack, setUnitsPerPack] = useState(medicine?.units_per_pack || 10);
  const [unitCostPrice, setUnitCostPrice] = useState(medicine?.unit_cost_price || 2.5);
  const [unitSellingPrice, setUnitSellingPrice] = useState(medicine?.unit_selling_price || 5.0);
  const [mrp, setMrp] = useState(medicine?.mrp || 6.0);
  const [prescriptionRequired, setPrescriptionRequired] = useState(medicine?.prescription_required ?? true);
  const [storageCondition, setStorageCondition] = useState(
    medicine?.storage_condition || 'Store below 25°C in a dry place'
  );
  const [reorderLevel, setReorderLevel] = useState(medicine?.reorder_level || 50);
  const [maxStockLevel, setMaxStockLevel] = useState(medicine?.max_stock_level || 500);
  const [description, setDescription] = useState(medicine?.description || '');
  const [sideEffects, setSideEffects] = useState(medicine?.side_effects || '');
  const [contraindications, setContraindications] = useState(medicine?.contraindications || '');
  const [status, setStatus] = useState<'Active' | 'Discontinued' | 'Out of Stock'>(medicine?.status || 'Active');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName || !genericName || !sku) {
      alert('Brand name, Generic name, and SKU are required.');
      return;
    }

    setIsSubmitting(true);
    await onSave({
      sku,
      barcode,
      brand_name: brandName,
      generic_name: genericName,
      category,
      dosage_form: dosageForm,
      strength,
      route,
      manufacturer,
      uom,
      units_per_pack: Number(unitsPerPack),
      unit_cost_price: Number(unitCostPrice),
      unit_selling_price: Number(unitSellingPrice),
      mrp: Number(mrp),
      prescription_required: prescriptionRequired,
      storage_condition: storageCondition,
      reorder_level: Number(reorderLevel),
      max_stock_level: Number(maxStockLevel),
      description,
      side_effects: sideEffects,
      contraindications,
      status,
    });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Pill className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">
                {isEditing ? `Edit Medicine: ${medicine.brand_name}` : 'Register New Medicine Formulation'}
              </h2>
              <p className="text-xs text-slate-400">Complete catalog attributes for inventory &amp; billing</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* Section 1: Core Identifiers */}
          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              1. Drug Identification &amp; Nomenclature
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amoxil Forte"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Generic Name / Molecule *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Amoxicillin Trihydrate"
                  value={genericName}
                  onChange={(e) => setGenericName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Manufacturer *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. GlaxoSmithKline"
                  value={manufacturer}
                  onChange={(e) => setManufacturer(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">SKU / Item Code *</label>
                <input
                  type="text"
                  required
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Barcode / UPC</label>
                <input
                  type="text"
                  placeholder="e.g. 890103001201"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Therapeutic Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MedicineCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Dosage & Packaging */}
          <div className="pt-3 border-t border-slate-200">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              2. Formulation, Dosage &amp; Packaging
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dosage Form</label>
                <select
                  value={dosageForm}
                  onChange={(e) => setDosageForm(e.target.value as DosageForm)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                >
                  {DOSAGE_FORMS.map((form) => (
                    <option key={form} value={form}>
                      {form}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Strength / Potency</label>
                <input
                  type="text"
                  placeholder="e.g. 500 mg or 10ml"
                  value={strength}
                  onChange={(e) => setStrength(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Route</label>
                <input
                  type="text"
                  placeholder="e.g. Oral, Topical, IV"
                  value={route}
                  onChange={(e) => setRoute(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Unit of Measure (UOM)</label>
                <select
                  value={uom}
                  onChange={(e) => setUom(e.target.value as UnitOfMeasure)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                >
                  {UOM_LIST.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Units per Pack</label>
                <input
                  type="number"
                  min="1"
                  value={unitsPerPack}
                  onChange={(e) => setUnitsPerPack(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Reorder Threshold</label>
                <input
                  type="number"
                  min="1"
                  value={reorderLevel}
                  onChange={(e) => setReorderLevel(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Max Stock Level</label>
                <input
                  type="number"
                  min="10"
                  value={maxStockLevel}
                  onChange={(e) => setMaxStockLevel(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Active">Active</option>
                  <option value="Discontinued">Discontinued</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 3: Financials & Regulatory */}
          <div className="pt-3 border-t border-slate-200">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              3. Pricing, Storage &amp; Prescription Rules
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Unit Cost Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={unitCostPrice}
                  onChange={(e) => setUnitCostPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Unit Selling Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={unitSellingPrice}
                  onChange={(e) => setUnitSellingPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-mono text-emerald-800 font-bold"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Max Retail Price (MRP ₹)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={mrp}
                  onChange={(e) => setMrp(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Prescription Classification</label>
                <div className="flex items-center gap-3 pt-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-rose-700">
                    <input
                      type="checkbox"
                      checked={prescriptionRequired}
                      onChange={(e) => setPrescriptionRequired(e.target.checked)}
                      className="w-4 h-4 rounded text-rose-600 focus:ring-rose-500"
                    />
                    <span>Requires Rx</span>
                  </label>
                </div>
              </div>

              <div className="sm:col-span-4">
                <label className="block font-semibold text-slate-700 mb-1">Storage Conditions</label>
                <input
                  type="text"
                  placeholder="e.g. Store below 25°C in a dry place, protect from direct sunlight"
                  value={storageCondition}
                  onChange={(e) => setStorageCondition(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Clinical Notes & Safety */}
          <div className="pt-3 border-t border-slate-200">
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              4. Clinical Indications, Side Effects &amp; Warnings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Therapeutic Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief indications for treatment..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Common Side Effects</label>
                <textarea
                  rows={2}
                  placeholder="Nausea, dizziness, headache..."
                  value={sideEffects}
                  onChange={(e) => setSideEffects(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contraindications &amp; Warnings</label>
                <textarea
                  rows={2}
                  placeholder="Hypersensitivity, pregnancy warnings..."
                  value={contraindications}
                  onChange={(e) => setContraindications(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-600/25 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Register Medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Detail Drawer Component showing full medicine specs & active batches
interface MedicineDetailDrawerProps {
  medicine: Medicine;
  onClose: () => void;
  onEdit: () => void;
  onNavigateToPOS?: (med: Medicine) => void;
}

const MedicineDetailDrawer: React.FC<MedicineDetailDrawerProps> = ({
  medicine,
  onClose,
  onEdit,
  onNavigateToPOS,
}) => {
  const { getBatchesForMedicine } = usePharmacy();
  const batches = getBatchesForMedicine(medicine.id, false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-xl h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right">
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Pill className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">{medicine.brand_name}</h2>
              <p className="text-xs text-slate-400">{medicine.generic_name} &bull; {medicine.strength}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 text-xs text-slate-700">
          {/* Status summary banner */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase">Available Inventory</span>
              <p className="text-2xl font-black text-slate-900 mt-0.5">
                {medicine.total_stock} <span className="text-sm font-semibold text-slate-500">{medicine.uom}s</span>
              </p>
            </div>
            <div className="text-right">
              {medicine.prescription_required ? (
                <span className="px-2 py-1 rounded-md bg-rose-100 text-rose-800 font-extrabold text-[11px]">
                  Rx Prescription Required
                </span>
              ) : (
                <span className="px-2 py-1 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                  OTC General Sale
                </span>
              )}
            </div>
          </div>

          {/* Quick specs grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-400 text-[10px] uppercase font-bold">Category</p>
              <p className="text-slate-800 font-semibold mt-0.5">{medicine.category}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-400 text-[10px] uppercase font-bold">Dosage &amp; Route</p>
              <p className="text-slate-800 font-semibold mt-0.5">
                {medicine.dosage_form} &bull; {medicine.route}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-400 text-[10px] uppercase font-bold">Unit Selling Price</p>
              <p className="text-emerald-700 font-black text-sm mt-0.5">${medicine.unit_selling_price.toFixed(2)}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-400 text-[10px] uppercase font-bold">Unit Cost Price</p>
              <p className="text-slate-800 font-bold text-sm mt-0.5">${medicine.unit_cost_price.toFixed(2)}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-400 text-[10px] uppercase font-bold">SKU</p>
              <p className="font-mono font-bold text-slate-800 mt-0.5">{medicine.sku}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
              <p className="text-slate-400 text-[10px] uppercase font-bold">Barcode</p>
              <p className="font-mono text-slate-800 mt-0.5">{medicine.barcode || 'N/A'}</p>
            </div>
          </div>

          {/* Storage Condition */}
          <div className="p-3 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center gap-2.5">
            <ThermometerSnowflake className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <p className="font-bold text-blue-900 text-[11px]">Storage Condition:</p>
              <p className="text-blue-800 text-xs">{medicine.storage_condition}</p>
            </div>
          </div>

          {/* Clinical description */}
          {medicine.description && (
            <div>
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">Description</h4>
              <p className="text-slate-600 leading-relaxed">{medicine.description}</p>
            </div>
          )}

          {/* Side effects & Warnings */}
          {(medicine.side_effects || medicine.contraindications) && (
            <div className="space-y-2">
              {medicine.side_effects && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950">
                  <p className="font-bold text-[11px] uppercase tracking-wider text-amber-800">Side Effects</p>
                  <p className="mt-0.5">{medicine.side_effects}</p>
                </div>
              )}
              {medicine.contraindications && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-950">
                  <p className="font-bold text-[11px] uppercase tracking-wider text-rose-800">
                    Contraindications &amp; Black Box Warnings
                  </p>
                  <p className="mt-0.5">{medicine.contraindications}</p>
                </div>
              )}
            </div>
          )}

          {/* Active Batches Section */}
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>Inventory Batches ({batches.length})</span>
              <span className="text-[10px] font-normal text-slate-500">Sorted by FEFO (First-Expiry-First-Out)</span>
            </h4>

            {batches.length === 0 ? (
              <p className="text-slate-400 py-3 text-center bg-slate-50 rounded-xl">
                No active batches in stock for this medicine.
              </p>
            ) : (
              <div className="space-y-2">
                {batches.map((b) => (
                  <div key={b.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{b.batch_number}</span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            b.status === 'Expiring Soon'
                              ? 'bg-amber-100 text-amber-800'
                              : b.status === 'Expired'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Exp: <strong>{b.expiry_date}</strong> &bull; Location: {b.storage_location}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-black text-slate-900 text-sm">{b.current_quantity} units</p>
                      <p className="text-[10px] text-slate-400">Sell: ${b.selling_price.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            onClick={onEdit}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition-colors"
          >
            Edit Formulation
          </button>

          {onNavigateToPOS && medicine.total_stock > 0 && (
            <button
              onClick={() => {
                onNavigateToPOS(medicine);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all"
            >
              Dispense in POS &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
