import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import type { Medicine, MedicineBatch, Customer, Prescription, PaymentMethod, Sale } from '../../types/pharmacy';
import { InvoiceModal } from './InvoiceModal';
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  User,
  FileText,
  AlertTriangle,
  CreditCard,
  Banknote,
  QrCode,
  Sparkles,
  Check,
  Receipt,
  X,
  Layers,
  History,
  Copy,
  CheckCircle2,
  Smartphone,
  IndianRupee,
} from 'lucide-react';

export const PosView: React.FC = () => {
  const {
    medicines,
    cart,
    cartCustomer,
    attachedPrescription,
    addToCart,
    updateCartItemQuantity,
    setCartItemQuantity,
    setCartItemDiscount,
    removeFromCart,
    clearCart,
    setCartCustomer,
    setAttachedPrescription,
    completeSale,
    getBatchesForMedicine,
    customers,
    prescriptions,
    sales,
    addCustomer,
    addToast,
  } = usePharmacy();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Checkout states
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');

  // Modals & Drawers
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState<boolean>(false);
  const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState<boolean>(false);
  const [isHistoryDrawerOpen, setIsHistoryDrawerOpen] = useState<boolean>(false);

  // Financial calculations
  const subtotal = useMemo(() => {
    return Number(cart.reduce((sum, item) => sum + item.quantity * item.unit_price, 0).toFixed(2));
  }, [cart]);

  const itemDiscounts = useMemo(() => {
    return Number(
      cart.reduce((sum, item) => sum + (item.quantity * item.unit_price * item.discount_percent) / 100, 0).toFixed(2)
    );
  }, [cart]);

  const billDiscount = useMemo(() => {
    return Number(((subtotal - itemDiscounts) * (discountPercent / 100)).toFixed(2));
  }, [subtotal, itemDiscounts, discountPercent]);

  const totalDiscount = Number((itemDiscounts + billDiscount).toFixed(2));
  const taxable = subtotal - totalDiscount;
  const taxAmount = Number((taxable * 0.05).toFixed(2));
  const grandTotal = Number((taxable + taxAmount).toFixed(2));

  // Change due
  const changeDue = Math.max(0, Number((amountPaid - grandTotal).toFixed(2)));

  // Filtered medicines for POS catalog
  const filteredMeds = useMemo(() => {
    return medicines.filter((m) => {
      const matchSearch =
        searchQuery === '' ||
        m.brand_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.barcode && m.barcode.includes(searchQuery));

      const matchCat = selectedCategory === 'All' || m.category === selectedCategory;
      return matchSearch && matchCat;
    });
  }, [medicines, searchQuery, selectedCategory]);

  // Categories list
  const categories = useMemo(() => {
    const set = new Set<string>();
    medicines.forEach((m) => set.add(m.category));
    return ['All', ...Array.from(set)];
  }, [medicines]);

  // Check if any cart item requires Rx
  const hasRxItem = useMemo(() => {
    return cart.some((ci) => ci.medicine.prescription_required);
  }, [cart]);

  // Customer allergy check
  const customerAllergyWarning = useMemo(() => {
    if (!cartCustomer || !cartCustomer.allergies || cartCustomer.allergies === 'None') return null;
    const allergiesLower = cartCustomer.allergies.toLowerCase();

    for (const item of cart) {
      const medName = item.medicine.brand_name.toLowerCase();
      const genName = item.medicine.generic_name.toLowerCase();
      if (allergiesLower.includes('penicillin') && (genName.includes('amoxicillin') || medName.includes('amoxil'))) {
        return `ALLERGY ALERT: Patient is allergic to Penicillin. ${item.medicine.brand_name} contains Amoxicillin!`;
      }
      if (allergiesLower.includes('aspirin') && (genName.includes('ibuprofen') || genName.includes('aspirin'))) {
        return `ALLERGY ALERT: Patient is sensitive to NSAIDs/Aspirin!`;
      }
    }
    return null;
  }, [cartCustomer, cart]);

  // Handle Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      const effectivePaid = amountPaid >= grandTotal ? amountPaid : grandTotal;
      const sale = await completeSale({
        paymentMethod,
        discountPercent,
        amountPaid: effectivePaid,
        notes,
      });
      setCompletedSale(sale);
      setAmountPaid(0);
      setDiscountPercent(0);
      setNotes('');
    } catch (err: any) {
      addToast('error', 'Checkout Error', err?.message || 'Failed to complete transaction.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Top POS Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-emerald-600 text-white">
            <ShoppingCart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-base text-slate-900 tracking-tight">Point of Sale Terminal</h1>
            <p className="text-[11px] text-slate-500">Fast barcode lookup, FEFO auto-selection &amp; tax billing</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsHistoryDrawerOpen(true)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            <span>Past Invoices ({sales.length})</span>
          </button>
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Cart</span>
            </button>
          )}
        </div>
      </div>

      {/* POS Main Grid: Left Catalog, Right Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: Catalog & Item Selection (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          {/* Search & Category Pills */}
          <div className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-2.5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Scan barcode or type medicine name / generic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 transition-colors ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Medicines Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
            {filteredMeds.map((med) => {
              const availableBatches = getBatchesForMedicine(med.id, true);
              const bestBatch = availableBatches[0]; // FEFO auto-pick
              const isOutOfStock = med.total_stock <= 0;

              return (
                <div
                  key={med.id}
                  onClick={() => {
                    if (!isOutOfStock) {
                      addToCart(med);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border transition-all text-left flex flex-col justify-between ${
                    isOutOfStock
                      ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                      : 'bg-white border-slate-200 hover:border-emerald-500 hover:shadow-md cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <div>
                        <h4 className="font-extrabold text-sm text-slate-900 leading-snug">{med.brand_name}</h4>
                        <p className="text-[11px] text-slate-500 italic">{med.generic_name}</p>
                      </div>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-md font-bold bg-slate-100 text-slate-700 shrink-0">
                        {med.strength}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 mt-2">
                      {med.prescription_required ? (
                        <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-sm bg-rose-100 text-rose-800">
                          Rx
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800">
                          OTC
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">{med.dosage_form} &bull; {med.uom}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="font-black text-emerald-700 text-sm">{formatINR(med.unit_selling_price)}</span>
                      {bestBatch && (
                        <p className="text-[10px] text-amber-700 font-medium">
                          FEFO Lot: {bestBatch.batch_number} (Exp: {bestBatch.expiry_date})
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span
                        className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          isOutOfStock
                            ? 'bg-rose-100 text-rose-700'
                            : med.total_stock <= med.reorder_level
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isOutOfStock ? 'Out of Stock' : `${med.total_stock} in stock`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Active Cart & Checkout (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm p-4 space-y-3.5">
          {/* Customer & Prescription Header */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Customer</span>
                  <p className="font-bold text-slate-900 leading-tight">
                    {cartCustomer ? cartCustomer.name : 'Walk-in Customer'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCustomerModalOpen(true)}
                className="text-[11px] font-bold text-emerald-700 hover:underline"
              >
                {cartCustomer ? 'Change' : 'Attach Patient'}
              </button>
            </div>

            {/* Prescription attached pill */}
            {attachedPrescription ? (
              <div className="flex items-center justify-between p-2 rounded-xl bg-purple-50 border border-purple-200 text-xs text-purple-950">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-700 shrink-0" />
                  <div>
                    <span className="text-[10px] font-bold text-purple-600 uppercase">Prescription Linked</span>
                    <p className="font-bold">{attachedPrescription.rx_number} &bull; Dr: {attachedPrescription.doctor_name}</p>
                  </div>
                </div>
                <button
                  onClick={() => setAttachedPrescription(null)}
                  className="text-purple-400 hover:text-purple-700 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : hasRxItem ? (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Cart contains Rx prescription medication.</span>
                </div>
                <button
                  onClick={() => setIsPrescriptionModalOpen(true)}
                  className="text-[11px] font-bold text-amber-800 underline hover:text-amber-950"
                >
                  Link Rx
                </button>
              </div>
            ) : null}

            {/* Allergy Warning if any */}
            {customerAllergyWarning && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-950 text-xs flex items-center gap-2 animate-pulse">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-bold">{customerAllergyWarning}</span>
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {cart.length === 0 ? (
              <div className="py-8 text-center text-slate-400 text-xs">
                <ShoppingCart className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="font-bold text-slate-600">Cart is empty</p>
                <p className="text-[11px] mt-0.5">Click any medicine from the formulary on the left to add.</p>
              </div>
            ) : (
              cart.map((ci) => {
                const availableBatches = getBatchesForMedicine(ci.medicine.id, true);

                return (
                  <div
                    key={ci.selectedBatch.id}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-slate-900">{ci.medicine.brand_name}</h4>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono mt-0.5">
                          <span className="font-semibold text-amber-800 bg-amber-100 px-1 rounded-sm">
                            Lot: {ci.selectedBatch.batch_number}
                          </span>
                          <span>Exp: {ci.selectedBatch.expiry_date}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-black text-sm text-slate-900 font-mono">
                          {formatINR(ci.total)}
                        </span>
                        <p className="text-[10px] text-slate-400">@ {formatINR(ci.unit_price)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {/* Quantity stepper */}
                      <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-1.5 py-1">
                        <button
                          onClick={() => updateCartItemQuantity(ci.selectedBatch.id, -1)}
                          className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          max={ci.selectedBatch.current_quantity}
                          value={ci.quantity}
                          onChange={(e) => setCartItemQuantity(ci.selectedBatch.id, Number(e.target.value))}
                          className="w-10 text-center font-bold text-slate-900 focus:outline-hidden"
                        />
                        <button
                          onClick={() => updateCartItemQuantity(ci.selectedBatch.id, 1)}
                          className="p-1 rounded-lg text-slate-500 hover:bg-slate-100"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Line discount */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-slate-400">Disc%:</span>
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={ci.discount_percent}
                          onChange={(e) => setCartItemDiscount(ci.selectedBatch.id, Number(e.target.value))}
                          className="w-12 px-1.5 py-1 rounded-lg border border-slate-200 text-center font-mono font-bold"
                        />
                      </div>

                      {/* Remove item */}
                      <button
                        onClick={() => removeFromCart(ci.selectedBatch.id)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                        title="Remove from cart"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bill Totals & Discount presets */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs font-mono">
            <div className="flex justify-between text-slate-500">
              <span>Items Subtotal:</span>
              <span>{formatINR(subtotal)}</span>
            </div>

            <div className="flex items-center justify-between text-slate-600">
              <span className="text-slate-500">Bill Discount:</span>
              <div className="flex items-center gap-1 font-sans">
                {[0, 5, 10, 15].map((pct) => (
                  <button
                    key={pct}
                    onClick={() => setDiscountPercent(pct)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                      discountPercent === pct ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            {totalDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Total Discount Saved:</span>
                <span>-{formatINR(totalDiscount)}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-500">
              <span>GST (CGST 2.5% + SGST 2.5%):</span>
              <span>{formatINR(taxAmount)}</span>
            </div>

            <div className="flex justify-between text-base font-black text-slate-950 pt-1.5 border-t border-slate-200">
              <span>Total Payable:</span>
              <span className="text-emerald-700 text-lg">{formatINR(grandTotal)}</span>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Payment Method
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(['Cash', 'Card', 'UPI', 'Net Banking'] as PaymentMethod[]).map((pm) => (
                <button
                  key={pm}
                  onClick={() => setPaymentMethod(pm)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold transition-all border flex flex-col items-center gap-1 ${
                    paymentMethod === pm
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {pm === 'Cash' && <Banknote className="w-4 h-4" />}
                  {pm === 'Card' && <CreditCard className="w-4 h-4" />}
                  {pm === 'UPI' && <QrCode className="w-4 h-4" />}
                  {pm === 'Net Banking' && <Receipt className="w-4 h-4" />}
                  <span className="text-[10px]">{pm}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Cash Tender Presets & Change Calculation */}
          {paymentMethod === 'Cash' && (
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-semibold">Cash Tendered (₹):</span>
                <div className="relative">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    step="1"
                    placeholder={`${grandTotal}`}
                    value={amountPaid || ''}
                    onChange={(e) => setAmountPaid(Number(e.target.value))}
                    className="w-32 pl-6 pr-2 py-1.5 rounded-lg border border-slate-300 font-mono font-bold text-right text-sm focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Indian Currency Presets */}
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Denomination Shortcuts:</span>
                <div className="flex flex-wrap items-center gap-1.5 font-sans">
                  <button
                    onClick={() => setAmountPaid(Math.ceil(grandTotal))}
                    className="px-2 py-1 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[10px] hover:bg-emerald-200 border border-emerald-300"
                  >
                    Exact ({formatINR(grandTotal)})
                  </button>
                  {[50, 100, 200, 500, 2000].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setAmountPaid(preset)}
                      className={`px-2 py-1 rounded-md text-[10px] font-bold border transition-colors ${
                        amountPaid === preset
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      ₹{preset >= 1000 ? `${preset / 1000}k` : preset}
                    </button>
                  ))}
                </div>
              </div>

              {changeDue > 0 && (
                <div className="flex justify-between items-center text-emerald-800 font-bold pt-1.5 border-t border-slate-200 font-mono">
                  <span>Change Return to Customer:</span>
                  <span className="text-sm font-black bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                    {formatINR(changeDue)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* UPI Dynamic QR Code & Instant Scan */}
          {paymentMethod === 'UPI' && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-b from-indigo-50/50 to-purple-50/50 border border-indigo-200 text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
                    <QrCode className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-extrabold text-indigo-950">Scan &amp; Pay via UPI</span>
                    <p className="text-[10px] text-indigo-700">GPay &bull; PhonePe &bull; Paytm &bull; BHIM</p>
                  </div>
                </div>
                <span className="font-mono font-black text-sm text-indigo-950">{formatINR(grandTotal)}</span>
              </div>

              {/* Dynamic QR Display & UPI VPA */}
              <div className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-indigo-100 shadow-2xs">
                {/* SVG QR Code Pattern */}
                <div className="w-20 h-20 bg-slate-950 p-1.5 rounded-lg shrink-0 flex flex-col justify-between">
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-2 border-white p-0.5"><div className="w-full h-full bg-emerald-400"></div></div>
                    <div className="w-4 h-4 border-2 border-white p-0.5"><div className="w-full h-full bg-emerald-400"></div></div>
                  </div>
                  <div className="flex justify-center items-center">
                    <div className="w-3 h-3 bg-white rounded-xs flex items-center justify-center text-[7px] font-black text-slate-900">₹</div>
                  </div>
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-2 border-white p-0.5"><div className="w-full h-full bg-emerald-400"></div></div>
                    <div className="w-4 h-4 grid grid-cols-2 gap-0.5"><div className="bg-white"></div><div className="bg-emerald-400"></div><div className="bg-emerald-400"></div><div className="bg-white"></div></div>
                  </div>
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Merchant VPA / UPI ID</p>
                  <div className="flex items-center gap-1 font-mono font-bold text-slate-900 text-xs">
                    <span className="truncate">shivanimedical@icici</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText('shivanimedical@icici');
                        addToast('info', 'UPI ID Copied', 'VPA: shivanimedical@icici copied to clipboard');
                      }}
                      className="p-1 rounded-md text-slate-400 hover:text-slate-700"
                      title="Copy UPI ID"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-500">Auto-verified instantly on receipt</p>
                </div>
              </div>

              {/* Supported apps badges */}
              <div className="flex items-center justify-between text-[10px] pt-1 border-t border-indigo-100 text-slate-500">
                <span className="font-semibold">Apps:</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 font-bold">GPay</span>
                <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">PhonePe</span>
                <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 font-bold">Paytm</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">BHIM</span>
              </div>
            </div>
          )}

          {/* Card / POS Terminal */}
          {paymentMethod === 'Card' && (
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-slate-600" />
                  <span className="font-semibold text-slate-700">EDC Card Machine</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{formatINR(grandTotal)}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Swipe or Tap RuPay, Visa, or MasterCard on PineLabs / Innoviti POS device.
              </p>
            </div>
          )}

          {/* Net Banking */}
          {paymentMethod === 'Net Banking' && (
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-slate-600" />
                  <span className="font-semibold text-slate-700">Direct Bank Transfer</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{formatINR(grandTotal)}</span>
              </div>
              <p className="text-[11px] text-slate-500">
                IMPS / NEFT payment to ICICI Bank A/C: <strong>001205009821</strong> (IFSC: ICIC0000012).
              </p>
            </div>
          )}

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/30 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <Receipt className="w-4 h-4" />
            <span>Complete Sale &amp; Print Tax Invoice ({formatINR(grandTotal)})</span>
          </button>
        </div>
      </div>

      {/* Invoice Modal after completion */}
      {completedSale && (
        <InvoiceModal sale={completedSale} onClose={() => setCompletedSale(null)} />
      )}

      {/* Customer Selector Modal */}
      {isCustomerModalOpen && (
        <CustomerPickerModal
          onClose={() => setIsCustomerModalOpen(false)}
          onSelect={(c) => {
            setCartCustomer(c);
            setIsCustomerModalOpen(false);
          }}
          onSelectWalkIn={() => {
            setCartCustomer(null);
            setIsCustomerModalOpen(false);
          }}
        />
      )}

      {/* Prescription Selector Modal */}
      {isPrescriptionModalOpen && (
        <PrescriptionPickerModal
          onClose={() => setIsPrescriptionModalOpen(false)}
          onSelect={(rx) => {
            setAttachedPrescription(rx);
            const cust = customers.find((c) => c.id === rx.customer_id);
            if (cust) setCartCustomer(cust);
            setIsPrescriptionModalOpen(false);
          }}
        />
      )}

      {/* Past Invoices Drawer */}
      {isHistoryDrawerOpen && (
        <PastInvoicesDrawer
          sales={sales}
          onClose={() => setIsHistoryDrawerOpen(false)}
          onSelectForReprint={(s) => {
            setCompletedSale(s);
            setIsHistoryDrawerOpen(false);
          }}
        />
      )}
    </div>
  );
};

// Customer Picker Modal
interface CustomerPickerModalProps {
  onClose: () => void;
  onSelect: (customer: Customer) => void;
  onSelectWalkIn: () => void;
}

const CustomerPickerModal: React.FC<CustomerPickerModalProps> = ({ onClose, onSelect, onSelectWalkIn }) => {
  const { customers, addCustomer } = usePharmacy();
  const [search, setSearch] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAllergies, setNewAllergies] = useState('');

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.code.toLowerCase().includes(search.toLowerCase())
  );

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;
    const created = await addCustomer({
      name: newName,
      phone: newPhone,
      email: '',
      gender: 'Other',
      dob: '1990-01-01',
      blood_group: 'O+',
      allergies: newAllergies || 'None',
      address: 'Local Springfield',
      status: 'Active',
      code: '',
    });
    onSelect(created);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base">Select Customer</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-3.5 flex-1 text-xs">
          {!isAddingNew ? (
            <>
              <button
                onClick={onSelectWalkIn}
                className="w-full py-2.5 px-3 rounded-xl border border-dashed border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors text-center"
              >
                &bull; Proceed as Walk-in Customer (Anonymous) &bull;
              </button>

              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search registered patient by name, phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto">
                {filtered.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => onSelect(c)}
                    className="p-3 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/40 cursor-pointer transition-all flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="text-[11px] text-slate-500">{c.phone} &bull; {c.code}</p>
                      {c.allergies && c.allergies !== 'None' && (
                        <p className="text-[10px] text-rose-700 font-bold mt-0.5">
                          Allergies: {c.allergies}
                        </p>
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700">Select &rarr;</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setIsAddingNew(true)}
                className="w-full py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
              >
                + Register New Customer
              </button>
            </>
          ) : (
            <form onSubmit={handleCreateCustomer} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Patient name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="text"
                  required
                  placeholder="+1 555-000-0000"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Known Drug Allergies</label>
                <input
                  type="text"
                  placeholder="e.g. Penicillin, Sulfa, Aspirin"
                  value={newAllergies}
                  onChange={(e) => setNewAllergies(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-rose-700 font-bold"
                />
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="text-slate-500 hover:underline"
                >
                  &larr; Back to List
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Save &amp; Attach
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

// Prescription Picker Modal
interface PrescriptionPickerModalProps {
  onClose: () => void;
  onSelect: (prescription: Prescription) => void;
}

const PrescriptionPickerModal: React.FC<PrescriptionPickerModalProps> = ({ onClose, onSelect }) => {
  const { prescriptions } = usePharmacy();
  const activeRxs = prescriptions.filter((rx) => rx.status !== 'Expired' && rx.status !== 'Cancelled');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 bg-purple-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-base">Select Valid Prescription</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-purple-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-2.5 flex-1 text-xs">
          {activeRxs.map((rx) => (
            <div
              key={rx.id}
              onClick={() => onSelect(rx)}
              className="p-3.5 rounded-xl border border-slate-200 hover:border-purple-500 hover:bg-purple-50/40 cursor-pointer transition-all space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-purple-900">{rx.rx_number}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-purple-100 text-purple-800">
                  {rx.status}
                </span>
              </div>
              <p className="font-bold text-slate-800">{rx.customer_name || 'Patient'}</p>
              <p className="text-[11px] text-slate-500">Dr: {rx.doctor_name} &bull; Valid to: {rx.valid_until}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Past Invoices Drawer
interface PastInvoicesDrawerProps {
  sales: Sale[];
  onClose: () => void;
  onSelectForReprint: (sale: Sale) => void;
}

const PastInvoicesDrawer: React.FC<PastInvoicesDrawerProps> = ({ sales, onClose, onSelectForReprint }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right">
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base">Sales Invoices History</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-3 text-xs">
          {sales.map((s) => (
            <div
              key={s.id}
              onClick={() => onSelectForReprint(s)}
              className="p-3.5 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/30 cursor-pointer transition-all space-y-1"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-slate-900">{s.invoice_number}</span>
                <span className="font-mono font-black text-emerald-700 text-sm">{formatINR(s.total_amount)}</span>
              </div>
              <p className="font-semibold text-slate-800">{s.customer_name}</p>
              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                <span>{new Date(s.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} &bull; {s.payment_method}</span>
                <span className="text-emerald-700 font-bold">Reprint &rarr;</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
