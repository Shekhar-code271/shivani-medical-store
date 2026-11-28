import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import type { Medicine } from '../../types/pharmacy';
import { formatINR } from '../../utils/currency';
import {
  Search,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle2,
  FileText,
  AlertCircle,
  Info,
  ShieldCheck,
  Tag,
  X,
  Pill,
} from 'lucide-react';

interface PatientShopProps {
  onOpenCart: () => void;
  onNavigateToPrescriptions: () => void;
}

export const PatientShop: React.FC<PatientShopProps> = ({ onOpenCart, onNavigateToPrescriptions }) => {
  const { medicines, patientCart, addToPatientCart, updatePatientCartQuantity, activePatient } = usePharmacy();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDrugForInfo, setSelectedDrugForInfo] = useState<Medicine | null>(null);

  const categories = useMemo(() => {
    const list = Array.from(new Set(medicines.map((m) => m.category)));
    return ['All', ...list];
  }, [medicines]);

  const filteredMedicines = useMemo(() => {
    return medicines.filter((m) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        q === '' ||
        m.brand_name.toLowerCase().includes(q) ||
        m.generic_name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        (m.description && m.description.toLowerCase().includes(q));

      const matchCategory = selectedCategory === 'All' || m.category === selectedCategory;
      return matchSearch && matchCategory;
    });
  }, [medicines, searchQuery, selectedCategory]);

  const getCartQuantity = (medId: string) => {
    const item = patientCart.find((ci) => ci.medicine.id === medId);
    return item ? item.quantity : 0;
  };

  // Check if patient is allergic to this medicine
  const isPatientAllergic = (med: Medicine) => {
    if (!activePatient || !activePatient.allergies || activePatient.allergies === 'None') return false;
    const allergiesLower = activePatient.allergies.toLowerCase();
    const brandLower = med.brand_name.toLowerCase();
    const genericLower = med.generic_name.toLowerCase();

    if (allergiesLower.includes('penicillin') && (genericLower.includes('amoxicillin') || brandLower.includes('amoxil'))) {
      return true;
    }
    if (allergiesLower.includes('aspirin') && (genericLower.includes('ibuprofen') || genericLower.includes('aspirin') || brandLower.includes('brufen'))) {
      return true;
    }
    if (allergiesLower.includes('sulfa') && genericLower.includes('sulfa')) {
      return true;
    }
    return false;
  };

  return (
    <div className="space-y-5">
      {/* Search & Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-teal-700 via-emerald-800 to-slate-900 p-6 sm:p-8 text-white shadow-xl overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            100% Genuine Certified Medicines &bull; Express Doorstep Delivery
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Order Medicines &amp; Healthcare Essentials
          </h2>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
            Order genuine prescription and OTC medications online. Enjoy free express delivery within 2 hours across Mumbai, Bengaluru, Delhi &amp; Pune on orders over ₹500!
          </p>

          <div className="pt-2">
            <div className="relative">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by brand name (e.g. Calpol, Lipitor, Amoxil), generic formula, or symptom..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium shadow-lg focus:outline-hidden focus:ring-3 focus:ring-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Decorative background watermark */}
        <div className="absolute right-[-40px] bottom-[-40px] opacity-10 pointer-events-none">
          <Pill className="w-72 h-72 text-white" />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all shadow-2xs ${
              selectedCategory === cat
                ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                : 'bg-white/95 text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredMedicines.map((med) => {
          const inCartQty = getCartQuantity(med.id);
          const isOutOfStock = med.total_stock <= 0;
          const allergic = isPatientAllergic(med);
          const discountPct = med.mrp > med.unit_selling_price ? Math.round(((med.mrp - med.unit_selling_price) / med.mrp) * 100) : 0;

          return (
            <div
              key={med.id}
              className={`rounded-2xl border transition-all flex flex-col justify-between overflow-hidden bg-white/95 backdrop-blur-md shadow-xs hover:shadow-md ${
                allergic
                  ? 'border-rose-300 ring-2 ring-rose-500/20'
                  : isOutOfStock
                  ? 'border-slate-200 opacity-60'
                  : 'border-slate-200 hover:border-emerald-500'
              }`}
            >
              <div className="p-4 space-y-2.5">
                {/* Header tags: Rx, Discount, Form */}
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5">
                    {med.prescription_required ? (
                      <span className="px-2 py-0.5 rounded-md font-extrabold text-[10px] bg-rose-100 text-rose-800 border border-rose-200" title="Valid Doctor Prescription Required">
                        Rx Required
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-200">
                        OTC (No Rx)
                      </span>
                    )}
                    <span className="text-[10px] font-semibold text-slate-500">
                      {med.dosage_form}
                    </span>
                  </div>

                  {discountPct > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md font-bold text-[10px] bg-amber-100 text-amber-900 inline-flex items-center gap-0.5">
                      <Tag className="w-2.5 h-2.5" />
                      {discountPct}% OFF
                    </span>
                  )}
                </div>

                {/* Medicine Title & Generic Formula */}
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 leading-snug">
                    {med.brand_name}
                  </h3>
                  <p className="text-xs text-slate-500 italic mt-0.5 font-medium">
                    {med.generic_name} ({med.strength})
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    By {med.manufacturer} &bull; {med.units_per_pack} per {med.uom}
                  </p>
                </div>

                {/* Allergy warning flag if applicable */}
                {allergic && (
                  <div className="p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] flex items-start gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-rose-600" />
                    <span className="font-bold">
                      Allergy Warning: Contains ingredient you are sensitive to!
                    </span>
                  </div>
                )}

                {/* Short indication description */}
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {med.description}
                </p>
              </div>

              {/* Price & Action Footer */}
              <div className="p-4 pt-2 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-extrabold text-lg text-slate-950 font-mono">
                      {formatINR(med.unit_selling_price)}
                    </span>
                    {med.mrp > med.unit_selling_price && (
                      <span className="text-xs text-slate-400 line-through font-mono">
                        {formatINR(med.mrp)}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedDrugForInfo(med)}
                    className="text-[10px] font-bold text-emerald-700 hover:underline flex items-center gap-0.5 mt-0.5 cursor-pointer"
                  >
                    <Info className="w-3 h-3" />
                    <span>Uses &amp; Side Effects</span>
                  </button>
                </div>

                <div>
                  {isOutOfStock ? (
                    <span className="text-xs font-bold text-slate-400 px-3 py-1.5 rounded-xl bg-slate-200">
                      Out of Stock
                    </span>
                  ) : inCartQty > 0 ? (
                    <div className="flex items-center gap-1.5 bg-emerald-600 text-white rounded-xl px-2 py-1 shadow-xs">
                      <button
                        onClick={() => updatePatientCartQuantity(med.id, -1)}
                        className="p-1 hover:bg-emerald-700 rounded-lg cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-bold text-xs px-1 min-w-4 text-center">{inCartQty}</span>
                      <button
                        onClick={() => updatePatientCartQuantity(med.id, 1)}
                        className="p-1 hover:bg-emerald-700 rounded-lg cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToPatientCart(med, 1)}
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Basket</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredMedicines.length === 0 && (
        <div className="p-12 text-center bg-white/95 rounded-3xl border border-slate-200 text-slate-500 space-y-2">
          <Pill className="w-10 h-10 mx-auto text-slate-300" />
          <h3 className="text-base font-bold text-slate-800">No matching medicines found</h3>
          <p className="text-xs">Try adjusting your search terms or select "All" categories.</p>
        </div>
      )}

      {/* Drug Info & Side Effects Modal */}
      {selectedDrugForInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{selectedDrugForInfo.brand_name}</h3>
                <p className="text-xs text-slate-400">{selectedDrugForInfo.generic_name} &bull; {selectedDrugForInfo.strength}</p>
              </div>
              <button
                onClick={() => setSelectedDrugForInfo(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs text-slate-700 flex-1">
              <div>
                <h4 className="font-bold text-slate-900 uppercase text-[10px] tracking-wider mb-1">Indications &amp; Therapeutic Uses</h4>
                <p className="leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {selectedDrugForInfo.description}
                </p>
              </div>

              {selectedDrugForInfo.side_effects && (
                <div>
                  <h4 className="font-bold text-amber-800 uppercase text-[10px] tracking-wider mb-1">Possible Common Side Effects</h4>
                  <p className="leading-relaxed bg-amber-50/60 p-3 rounded-xl border border-amber-200 text-amber-900">
                    {selectedDrugForInfo.side_effects}
                  </p>
                </div>
              )}

              {selectedDrugForInfo.contraindications && (
                <div>
                  <h4 className="font-bold text-rose-800 uppercase text-[10px] tracking-wider mb-1">Contraindications &amp; Precautions</h4>
                  <p className="leading-relaxed bg-rose-50/60 p-3 rounded-xl border border-rose-200 text-rose-900">
                    {selectedDrugForInfo.contraindications}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Manufacturer:</span>
                  <strong className="text-slate-900">{selectedDrugForInfo.manufacturer}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Storage:</span>
                  <strong className="text-slate-900">{selectedDrugForInfo.storage_condition}</strong>
                </div>
              </div>
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="font-bold text-base text-slate-950 font-mono">
                {formatINR(selectedDrugForInfo.unit_selling_price)}
              </span>
              <button
                onClick={() => {
                  addToPatientCart(selectedDrugForInfo, 1);
                  setSelectedDrugForInfo(null);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
              >
                Add to Basket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
