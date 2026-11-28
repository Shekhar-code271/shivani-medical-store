import React from 'react';
import type { Sale } from '../../types/pharmacy';
import { formatINR, numberToWordsINR } from '../../utils/currency';
import { Printer, X, CheckCircle2, Activity, ShieldCheck, HeartPulse } from 'lucide-react';

interface InvoiceModalProps {
  sale: Sale;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ sale, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  const taxableSubtotal = sale.subtotal - sale.discount_amount;
  const cgstAmount = Number((sale.tax_amount / 2).toFixed(2));
  const sgstAmount = Number((sale.tax_amount / 2).toFixed(2));
  const amountWords = numberToWordsINR(sale.total_amount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Modal Top Bar (Hidden in print) */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between no-print shrink-0">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <div>
              <span className="font-bold text-sm block leading-tight">Sale Completed &bull; Tax Invoice</span>
              <span className="text-[11px] text-slate-400">{sale.invoice_number}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Tax Invoice (Ctrl+P)</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Tax Invoice Sheet */}
        <div
          className="p-6 sm:p-8 overflow-y-auto flex-1 text-slate-800 text-xs font-sans print:p-0 print:m-0 print:overflow-visible print:border-none"
          id="printable-receipt"
        >
          {/* Header */}
          <div className="border-b-2 border-slate-900 pb-3 mb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-xl font-black tracking-tight text-slate-950 uppercase">
                    Shivani Medical Store &amp; Chemists
                  </h1>
                  <p className="text-[11px] text-slate-600 font-medium">
                    Licensed Retail Chemist &amp; Druggist &bull; 24x7 Dispensing
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="px-2.5 py-1 rounded-md bg-slate-900 text-white font-extrabold text-[11px] tracking-wider uppercase inline-block">
                  TAX INVOICE
                </span>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">ORIGINAL FOR RECIPIENT</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-600 mt-2.5 pt-2 border-t border-slate-200">
              <div>
                <p><strong>Shop:</strong> 4, Ground Floor, Linking Road, Bandra West, Mumbai - 400050</p>
                <p><strong>Phone:</strong> +91 98201 54321 &bull; <strong>Email:</strong> care@shivanimedical.in</p>
              </div>
              <div className="text-right font-mono">
                <p><strong>GSTIN:</strong> 27AABCU9603R1ZM (State: 27-MH)</p>
                <p><strong>Drug Lic:</strong> MH-MZ4-192831 (Form 20/21)</p>
              </div>
            </div>
          </div>

          {/* Invoice Meta Grid */}
          <div className="grid grid-cols-2 gap-4 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs mb-3 font-sans">
            <div>
              <p className="font-mono">
                <span className="text-slate-500 font-medium">Invoice No: </span>
                <strong className="text-slate-950 font-extrabold">{sale.invoice_number}</strong>
              </p>
              <p className="text-slate-600 mt-0.5">
                <span className="text-slate-500 font-medium">Date &amp; Time: </span>
                <span className="font-mono">{new Date(sale.created_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</span>
              </p>
              <p className="text-slate-600 mt-0.5">
                <span className="text-slate-500 font-medium">Pharmacist / Cashier: </span>
                <span className="font-semibold">{sale.cashier_name}</span>
              </p>
            </div>

            <div className="text-right">
              <p className="font-bold text-slate-900 text-sm">
                <span className="text-slate-500 font-normal text-xs">Patient: </span>
                {sale.customer_name}
              </p>
              {sale.customer_phone && (
                <p className="text-slate-600 text-[11px] font-mono mt-0.5">
                  Phone: {sale.customer_phone}
                </p>
              )}
              {sale.doctor_name ? (
                <p className="text-emerald-800 font-semibold text-[11px] mt-0.5">
                  Dr: {sale.doctor_name}
                </p>
              ) : (
                <p className="text-slate-400 text-[10px] italic">Over-The-Counter Dispense</p>
              )}
            </div>
          </div>

          {/* Medicines Items Table */}
          <div className="overflow-x-auto mb-3">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] uppercase font-bold text-slate-600 bg-slate-100 border-y border-slate-300">
                  <th className="py-1.5 px-2">#</th>
                  <th className="py-1.5 px-2">Item Description</th>
                  <th className="py-1.5 px-2 font-mono text-center">HSN</th>
                  <th className="py-1.5 px-2 font-mono">Batch</th>
                  <th className="py-1.5 px-2 font-mono">Exp</th>
                  <th className="py-1.5 px-2 text-center">Qty</th>
                  <th className="py-1.5 px-2 text-right font-mono">Rate (₹)</th>
                  <th className="py-1.5 px-2 text-right font-mono">GST</th>
                  <th className="py-1.5 px-2 text-right font-mono">Amount (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                {sale.items.map((it, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-2 px-2 text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                    <td className="py-2 px-2 font-bold text-slate-900">
                      {it.medicine_name}
                    </td>
                    <td className="py-2 px-2 font-mono text-center text-slate-500 text-[11px]">3004</td>
                    <td className="py-2 px-2 font-mono text-[11px] text-slate-700 font-semibold">
                      {it.batch_number}
                    </td>
                    <td className="py-2 px-2 font-mono text-[10px] text-slate-500">{it.expiry_date}</td>
                    <td className="py-2 px-2 text-center font-bold text-slate-900">{it.quantity}</td>
                    <td className="py-2 px-2 text-right font-mono">{formatINR(it.unit_price)}</td>
                    <td className="py-2 px-2 text-right font-mono text-[11px] text-slate-500">5%</td>
                    <td className="py-2 px-2 text-right font-mono font-bold text-slate-950">
                      {formatINR(it.total_price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Calculations & GST Breakup */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-3 border-t-2 border-slate-900 text-xs font-mono">
            {/* Left: GST Tax Breakup */}
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-700 uppercase tracking-wider font-sans block">
                GST Tax Schedule (HSN 3004):
              </span>
              <div className="flex justify-between text-slate-600 text-[11px]">
                <span>Taxable Value:</span>
                <span>{formatINR(taxableSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 text-[11px]">
                <span>Central GST (CGST 2.5%):</span>
                <span>{formatINR(cgstAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-600 text-[11px]">
                <span>State GST (SGST 2.5%):</span>
                <span>{formatINR(sgstAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-800 font-bold text-[11px] pt-1 border-t border-slate-200">
                <span>Total Tax Amount (5%):</span>
                <span>{formatINR(sale.tax_amount)}</span>
              </div>
            </div>

            {/* Right: Totals & Net Payable */}
            <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (MRP Gross):</span>
                <span>{formatINR(sale.subtotal)}</span>
              </div>
              {sale.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Special Discount Applied:</span>
                  <span>-{formatINR(sale.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Total GST Component:</span>
                <span>{formatINR(sale.tax_amount)}</span>
              </div>

              <div className="flex justify-between text-base font-black text-slate-950 pt-2 border-t-2 border-slate-900">
                <span>Net Total Payable:</span>
                <span className="text-emerald-800 text-lg">{formatINR(sale.total_amount)}</span>
              </div>

              <div className="flex justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-200">
                <span>Payment Mode ({sale.payment_method}):</span>
                <span className="font-bold text-slate-900">{formatINR(sale.paid_amount)}</span>
              </div>
              {sale.change_amount > 0 && (
                <div className="flex justify-between text-[11px] text-emerald-800 font-bold">
                  <span>Change Tendered Back:</span>
                  <span>{formatINR(sale.change_amount)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Amount in Words (Indian Format) */}
          <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 my-2 text-xs">
            <span className="text-[10px] font-bold uppercase text-emerald-800 block">Amount in Words:</span>
            <p className="font-extrabold text-emerald-950 italic">{amountWords}</p>
          </div>

          {/* Signatures & Disclaimers */}
          <div className="pt-3 border-t border-slate-300 text-[10px] space-y-2">
            <div className="grid grid-cols-2 gap-4 pt-6">
              <div>
                <p className="font-bold text-slate-800">Terms &amp; Conditions:</p>
                <ol className="list-decimal pl-3 space-y-0.5 text-slate-500 mt-1">
                  <li>Medicines once sold will be taken back only within 7 days against this bill if intact.</li>
                  <li>Refrigerated items (Insulin, vaccines) are non-returnable.</li>
                  <li>Subject to Mumbai Jurisdiction.</li>
                </ol>
              </div>
              <div className="text-right flex flex-col justify-end">
                <div className="h-10 border-b border-dashed border-slate-400 w-44 ml-auto"></div>
                <p className="font-bold text-slate-900 mt-1">For Shivani Medical Store</p>
                <p className="text-slate-500">Registered Pharmacist Signature</p>
              </div>
            </div>

            <div className="text-center pt-3 text-slate-400 font-mono text-[9px] border-t border-slate-100">
              * {sale.invoice_number} * &bull; Good Pharmacy Practice (GPP) Compliant &bull; System Generated Tax Invoice
            </div>
          </div>
        </div>

        {/* Modal Bottom Actions */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between no-print shrink-0">
          <span className="text-xs text-slate-500">Invoice ready for printing or customer sharing</span>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Tax Invoice</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Start Next Sale
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
