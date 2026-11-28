import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import type { OnlineOrder, OnlineOrderStatus } from '../../types/pharmacy';
import { formatINR } from '../../utils/currency';
import { InvoiceModal } from '../pos/InvoiceModal';
import {
  Package,
  Truck,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  MapPin,
  QrCode,
  Banknote,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';

interface PatientOrdersProps {
  onOpenCart: () => void;
}

export const PatientOrders: React.FC<PatientOrdersProps> = ({ onOpenCart }) => {
  const {
    onlineOrders,
    activePatient,
    medicines,
    sales,
    addToPatientCart,
    updateOnlineOrderStatus,
    addToast,
  } = usePharmacy();

  const [selectedInvoiceSale, setSelectedInvoiceSale] = useState<any | null>(null);

  // Filter orders for active patient
  const patientOrders = useMemo(() => {
    if (!activePatient) return [];
    return onlineOrders.filter((ord) => ord.customer_id === activePatient.id);
  }, [onlineOrders, activePatient]);

  const handleReorder = (order: OnlineOrder) => {
    let count = 0;
    order.items.forEach((it) => {
      const med = medicines.find((m) => m.id === it.medicine_id);
      if (med && med.total_stock > 0) {
        addToPatientCart(med, it.quantity);
        count++;
      }
    });
    if (count > 0) {
      addToast('success', 'Reorder Loaded', `Added ${count} items to your basket.`);
      onOpenCart();
    } else {
      addToast('error', 'Stock Unavailable', 'Selected medicines are currently out of stock.');
    }
  };

  const handleViewInvoice = (order: OnlineOrder) => {
    // Find matching sale row or construct invoice representation
    const matchingSale = sales.find((s) => s.invoice_number.includes(order.order_number.substring(4)));
    if (matchingSale) {
      setSelectedInvoiceSale(matchingSale);
    } else {
      // Synthesize invoice for viewing
      setSelectedInvoiceSale({
        id: order.id,
        invoice_number: `INV-${order.order_number}`,
        customer_name: order.customer_name,
        customer_phone: order.customer_phone,
        doctor_name: undefined,
        subtotal: order.subtotal,
        tax_amount: order.tax_amount,
        discount_amount: order.discount_amount,
        discount_percent: 0,
        total_amount: order.total_amount,
        paid_amount: order.payment_status === 'Paid' ? order.total_amount : 0,
        change_amount: 0,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        cashier_name: 'Online Patient Store',
        status: 'Completed',
        created_at: order.created_at,
        items: order.items.map((oi) => ({
          medicine_name: oi.medicine_name,
          batch_number: oi.batch_number || 'LOT-ONL-DISP',
          expiry_date: '2027-12-31',
          quantity: oi.quantity,
          unit_price: oi.unit_price,
          total_price: oi.total_price,
        })),
      });
    }
  };

  // Demo step simulator
  const handleAdvanceStep = async (order: OnlineOrder) => {
    const steps: OnlineOrderStatus[] = [
      'Order Placed',
      'Prescription Verified',
      'Dispensing & Packed',
      'Out for Delivery',
      'Delivered',
    ];
    const currentIndex = steps.indexOf(order.delivery_status);
    if (currentIndex < steps.length - 1) {
      const nextStatus = steps[currentIndex + 1];
      await updateOnlineOrderStatus(order.id, nextStatus);
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="p-5 rounded-3xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              My Medicine Deliveries &amp; Tracking
            </h2>
            <p className="text-xs text-slate-500">
              Live order fulfillment status, temperature tracking &amp; GST tax invoices
            </p>
          </div>
        </div>

        <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-100 text-blue-900">
          {patientOrders.length} {patientOrders.length === 1 ? 'Order' : 'Orders'} Total
        </span>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {patientOrders.map((order) => {
          const isDelivered = order.delivery_status === 'Delivered';

          return (
            <div
              key={order.id}
              className="rounded-3xl border border-slate-200 bg-white/95 backdrop-blur-md shadow-xs p-6 space-y-4 hover:border-slate-300 transition-all"
            >
              {/* Top Row: Order ID, Date, Amount, Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-slate-100 text-slate-700">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-slate-900 text-sm">
                        {order.order_number}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-extrabold ${
                          isDelivered
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.delivery_status === 'Out for Delivery'
                            ? 'bg-blue-100 text-blue-800 animate-pulse'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.delivery_status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Placed on {new Date(order.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span className="font-mono font-black text-lg text-emerald-700 block">
                    {formatINR(order.total_amount)}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    {order.payment_method} &bull; {order.payment_status}
                  </span>
                </div>
              </div>

              {/* Live Tracking Progress Bar */}
              <div className="py-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Fulfillment &amp; Delivery Progress
                  </span>
                  <span className="text-[11px] text-emerald-700 font-bold">
                    {order.estimated_delivery}
                  </span>
                </div>

                {/* Tracking Milestones Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                  {order.tracking_history.map((step, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-xl border text-xs space-y-1 transition-all ${
                        step.completed
                          ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                          : 'bg-slate-50/60 border-slate-200 text-slate-400 opacity-60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px]">{step.status}</span>
                        {step.completed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 font-mono">{step.timestamp}</p>
                      <p className="text-[10px] line-clamp-2 leading-tight opacity-90">{step.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Items & Delivery Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-3 border-t border-slate-100 text-xs">
                {/* Items column */}
                <div className="md:col-span-7 space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Ordered Medications ({order.items.length}):
                  </span>
                  <div className="border border-slate-200 rounded-2xl p-2.5 bg-slate-50/50 space-y-1 divide-y divide-slate-100">
                    {order.items.map((it, idx) => (
                      <div key={idx} className="pt-1.5 first:pt-0 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-900">{it.medicine_name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">
                            Lot: {it.batch_number} &bull; Qty: {it.quantity} @ {formatINR(it.unit_price)}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-slate-900">
                          {formatINR(it.total_price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Address & Actions column */}
                <div className="md:col-span-5 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                      Delivery Address:
                    </span>
                    <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-0.5">
                      <p className="font-bold text-slate-900">{order.delivery_address.recipient_name} ({order.delivery_address.phone})</p>
                      <p>{order.delivery_address.street_address}</p>
                      <p>{order.delivery_address.city}, {order.delivery_address.state} - {order.delivery_address.pincode}</p>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => handleViewInvoice(order)}
                      className="px-3.5 py-1.5 rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-100 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5 text-slate-500" />
                      <span>Tax Invoice (GST)</span>
                    </button>

                    <button
                      onClick={() => handleReorder(order)}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reorder Items</span>
                    </button>

                    {/* Step simulator button for demo testing */}
                    {!isDelivered && (
                      <button
                        onClick={() => handleAdvanceStep(order)}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-[10px] border border-blue-200 transition-colors cursor-pointer"
                        title="Simulate dispatch / delivery step for demo"
                      >
                        Advance Status &rarr;
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {patientOrders.length === 0 && (
        <div className="p-12 text-center bg-white/95 rounded-3xl border border-slate-200 text-slate-500 space-y-3">
          <Truck className="w-12 h-12 mx-auto text-slate-300" />
          <h3 className="text-base font-bold text-slate-800">No online orders yet</h3>
          <p className="text-xs max-w-sm mx-auto">
            Order your medicines online from the store to enjoy 2-hour doorstep delivery and live rider tracking.
          </p>
        </div>
      )}

      {/* Printable Invoice Modal if selected */}
      {selectedInvoiceSale && (
        <InvoiceModal
          sale={selectedInvoiceSale}
          onClose={() => setSelectedInvoiceSale(null)}
        />
      )}
    </div>
  );
};
