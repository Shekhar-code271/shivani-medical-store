import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import type { DeliveryAddress, OnlineOrder } from '../../types/pharmacy';
import { formatINR } from '../../utils/currency';
import {
  X,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  CheckCircle2,
  Upload,
  FileText,
  AlertTriangle,
  QrCode,
  CreditCard,
  Banknote,
  Truck,
  MapPin,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface PatientCartModalProps {
  onClose: () => void;
  onOrderPlaced: (order: OnlineOrder) => void;
}

export const PatientCartModal: React.FC<PatientCartModalProps> = ({ onClose, onOrderPlaced }) => {
  const {
    patientCart,
    updatePatientCartQuantity,
    removeFromPatientCart,
    clearPatientCart,
    activePatient,
    prescriptions,
    placeOnlineOrder,
    addToast,
  } = usePharmacy();

  // Address State (prefilled from activePatient)
  const [recipientName, setRecipientName] = useState(activePatient?.name || '');
  const [phone, setPhone] = useState(activePatient?.phone || '');
  const [streetAddress, setStreetAddress] = useState(activePatient?.address || 'Flat 402, Sunrise Towers');
  const [landmark, setLandmark] = useState('Near Central Hospital');
  const [city, setCity] = useState(activePatient?.address?.includes('Bengaluru') ? 'Bengaluru' : activePatient?.address?.includes('Delhi') ? 'New Delhi' : 'Mumbai');
  const [state, setState] = useState(activePatient?.address?.includes('Bengaluru') ? 'Karnataka' : activePatient?.address?.includes('Delhi') ? 'Delhi' : 'Maharashtra');
  const [pincode, setPincode] = useState('400050');
  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>('Home');

  // Checkout Options
  const [paymentMethod, setPaymentMethod] = useState<OnlineOrder['payment_method']>('UPI');
  const [selectedRxId, setSelectedRxId] = useState<string>('');
  const [uploadedRxFile, setUploadedRxFile] = useState<string | null>(null);
  const [uploadedRxNotes, setUploadedRxNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Financial calculations
  const subtotal = useMemo(() => {
    return Number(patientCart.reduce((sum, item) => sum + item.quantity * item.unit_price, 0).toFixed(2));
  }, [patientCart]);

  const taxAmount = Number((subtotal * 0.05).toFixed(2));
  const deliveryFee = subtotal >= 500 || subtotal === 0 ? 0 : 40;
  const discountAmount = subtotal > 1000 ? 50 : 0;
  const grandTotal = Number((subtotal + taxAmount + deliveryFee - discountAmount).toFixed(2));

  // Check if any cart item requires prescription
  const hasRxItem = useMemo(() => {
    return patientCart.some((ci) => ci.medicine.prescription_required);
  }, [patientCart]);

  // Patient's active prescriptions on file
  const activePrescriptions = useMemo(() => {
    if (!activePatient) return [];
    return prescriptions.filter(
      (rx) => rx.customer_id === activePatient.id && rx.status !== 'Expired' && rx.status !== 'Cancelled'
    );
  }, [prescriptions, activePatient]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (patientCart.length === 0) return;

    if (hasRxItem && !selectedRxId && !uploadedRxFile) {
      addToast(
        'error',
        'Prescription Required',
        'Your basket contains prescription medication (Rx). Please link your prescription on file or upload a prescription slip.'
      );
      return;
    }

    try {
      setIsSubmitting(true);
      const deliveryAddress: DeliveryAddress = {
        recipient_name: recipientName,
        phone,
        street_address: streetAddress,
        landmark,
        city,
        state,
        pincode,
        address_type: addressType,
      };

      const order = await placeOnlineOrder({
        deliveryAddress,
        paymentMethod,
        prescriptionId: selectedRxId || undefined,
        uploadedRxUrl: uploadedRxFile || undefined,
        uploadedRxNotes,
      });

      setIsSubmitting(false);
      onOrderPlaced(order);
    } catch (err: any) {
      setIsSubmitting(false);
      addToast('error', 'Order Error', err?.message || 'Failed to place order.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-base">Your Medicine Basket &amp; Checkout</h2>
              <p className="text-xs text-slate-400">
                {patientCart.length} {patientCart.length === 1 ? 'item' : 'items'} &bull; Delivery to {city}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {patientCart.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-3 flex-1 flex flex-col items-center justify-center">
            <ShoppingCart className="w-12 h-12 text-slate-300" />
            <h3 className="font-bold text-base text-slate-700">Your basket is empty</h3>
            <p className="text-xs text-slate-500 max-w-sm">
              Explore the medicine catalog to add OTC and prescription drugs for fast home delivery.
            </p>
            <button
              onClick={onClose}
              className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs text-slate-800">
            {/* Cart Items List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                  Selected Medications
                </span>
                <button
                  type="button"
                  onClick={clearPatientCart}
                  className="text-[11px] text-rose-600 font-semibold hover:underline flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear All</span>
                </button>
              </div>

              <div className="space-y-2 border border-slate-200 rounded-2xl p-3 bg-slate-50/70 divide-y divide-slate-100 max-h-48 overflow-y-auto">
                {patientCart.map((item) => (
                  <div key={item.medicine.id} className="pt-2 first:pt-0 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-slate-900 truncate">{item.medicine.brand_name}</span>
                        {item.medicine.prescription_required && (
                          <span className="px-1.5 py-0.2 rounded font-extrabold text-[9px] bg-rose-100 text-rose-800">
                            Rx
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 italic">
                        {item.medicine.generic_name} ({item.medicine.strength}) &bull; {formatINR(item.unit_price)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-1.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => updatePatientCartQuantity(item.medicine.id, -1)}
                          className="p-0.5 text-slate-500 hover:text-slate-800"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-bold text-xs px-1 w-5 text-center font-mono">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updatePatientCartQuantity(item.medicine.id, 1)}
                          className="p-0.5 text-slate-500 hover:text-slate-800"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-mono font-bold text-slate-900 text-right w-16">
                        {formatINR(item.total)}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeFromPatientCart(item.medicine.id)}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Prescription Requirement Verification if hasRxItem */}
            {hasRxItem && (
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-300 space-y-3">
                <div className="flex items-start gap-2 text-amber-950">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">Prescription Verification Required (Rx)</span>
                    <p className="text-[11px] text-amber-800">
                      As per Indian Drugs &amp; Cosmetics Rules, Schedule H/X drugs require a valid medical prescription from a registered medical practitioner.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-[11px] text-amber-900 block">Choose Verification Option:</span>

                  {/* Option 1: Link Existing Prescription on File */}
                  {activePrescriptions.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-amber-700 font-semibold uppercase">1. Link Prescription on File:</span>
                      <div className="grid grid-cols-1 gap-2">
                        {activePrescriptions.map((rx) => (
                          <label
                            key={rx.id}
                            className={`p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                              selectedRxId === rx.id
                                ? 'bg-white border-amber-500 ring-2 ring-amber-400'
                                : 'bg-white/80 border-amber-200 hover:bg-white'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="radio"
                                name="prescriptionLink"
                                checked={selectedRxId === rx.id}
                                onChange={() => {
                                  setSelectedRxId(rx.id);
                                  setUploadedRxFile(null);
                                }}
                                className="text-amber-600 focus:ring-amber-500"
                              />
                              <div>
                                <span className="font-bold font-mono text-slate-900">{rx.rx_number}</span>
                                <span className="text-[11px] text-slate-500 block">
                                  Dr: {rx.doctor_name} &bull; Valid to {rx.valid_until}
                                </span>
                              </div>
                            </div>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                              Verified
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Option 2: Upload prescription slip */}
                  <div className="pt-1">
                    <span className="text-[10px] text-amber-700 font-semibold uppercase block mb-1">
                      2. Or Upload Doctor's Prescription Slip:
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 border-2 border-dashed border-amber-300 rounded-xl p-2.5 text-center cursor-pointer hover:bg-amber-100/40 transition-colors">
                        <Upload className="w-4 h-4 mx-auto text-amber-600 mb-1" />
                        <span className="font-bold text-amber-900 text-[11px] block">
                          {uploadedRxFile ? 'Prescription Slip Attached ✓' : 'Click to Upload Rx Slip (JPG, PNG, PDF)'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setUploadedRxFile(e.target.files[0].name);
                              setSelectedRxId('');
                              addToast('success', 'File Attached', `${e.target.files[0].name} uploaded.`);
                            }
                          }}
                        />
                      </label>
                    </div>
                    {uploadedRxFile && (
                      <p className="text-[10px] text-emerald-700 font-bold mt-1">
                        Attached: {uploadedRxFile}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Delivery Address Details */}
            <div className="space-y-2.5">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                <span>Delivery Address (Within 2 Hours)</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Recipient Full Name *</label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Mobile Number *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Flat / House No / Street Address *</label>
                  <input
                    type="text"
                    required
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Landmark</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">City *</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Pincode *</label>
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Payment Option
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'UPI', label: 'UPI / QR', icon: QrCode, badge: 'Instant' },
                  { id: 'COD', label: 'Cash on Deliv.', icon: Banknote, badge: 'Pay at Door' },
                  { id: 'Card', label: 'Debit / Card', icon: CreditCard, badge: 'RuPay/Visa' },
                  { id: 'Net Banking', label: 'Net Banking', icon: FileText, badge: 'All Banks' },
                ].map((pm) => {
                  const Icon = pm.icon;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id as any)}
                      className={`p-3 rounded-2xl border text-center transition-all cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                          : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800'
                      }`}
                    >
                      <Icon className="w-5 h-5 mx-auto mb-1" />
                      <span className="font-bold block text-xs">{pm.label}</span>
                      <span className="text-[10px] opacity-75">{pm.badge}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal:</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee (Express 2-Hr):</span>
                <span>{deliveryFee === 0 ? <strong className="text-emerald-700">FREE</strong> : formatINR(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Estimated GST (5%):</span>
                <span>{formatINR(taxAmount)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Special Patient Discount:</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-slate-950 pt-2 border-t border-slate-200 font-sans">
                <span>Total Amount Payable:</span>
                <span className="text-emerald-800 font-mono text-lg">{formatINR(grandTotal)}</span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-sm shadow-xl shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
              >
                <span>Confirm &amp; Place Medicine Order ({formatINR(grandTotal)})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-[10px] text-center text-slate-400 mt-2">
                🔒 Tamper-evident packaging &bull; Temperature monitored &bull; Doorstep delivery within 2 hours
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
