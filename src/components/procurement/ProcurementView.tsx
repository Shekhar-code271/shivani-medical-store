import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatINR } from '../../utils/currency';
import type { Supplier, PurchaseOrder, PurchaseOrderItem, Medicine } from '../../types/pharmacy';
import {
  Truck,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck,
  Package,
  Building,
  Phone,
  Mail,
  Shield,
  FileSpreadsheet,
  X,
  Calendar,
  IndianRupee,
  ChevronRight,
  Layers,
  MapPin,
} from 'lucide-react';

export const ProcurementView: React.FC = () => {
  const {
    suppliers,
    purchaseOrders,
    medicines,
    addSupplier,
    updateSupplier,
    createPurchaseOrder,
    updatePOStatus,
    receiveGoodsForPO,
    addToast,
  } = usePharmacy();

  const [activeTab, setActiveTab] = useState<'orders' | 'suppliers'>('orders');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');

  // Modals
  const [isCreatePOModalOpen, setIsCreatePOModalOpen] = useState<boolean>(false);
  const [isAddSupplierModalOpen, setIsAddSupplierModalOpen] = useState<boolean>(false);
  const [viewingPO, setViewingPO] = useState<PurchaseOrder | null>(null);
  const [receivingPO, setReceivingPO] = useState<PurchaseOrder | null>(null);

  // Filtered Purchase Orders
  const filteredOrders = useMemo(() => {
    return purchaseOrders.filter((po) => {
      const matchSearch =
        searchQuery === '' ||
        po.po_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (po.supplier_name && po.supplier_name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchStatus = statusFilter === 'All' || po.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [purchaseOrders, searchQuery, statusFilter]);

  // Filtered Suppliers
  const filteredSuppliers = useMemo(() => {
    return suppliers.filter((s) => {
      return (
        searchQuery === '' ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.contact_person.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });
  }, [suppliers, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-800">
              <Truck className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Suppliers &amp; Purchase Orders</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Vendor management, procurement approval chains, and automated Goods Received Note (GRN) lot inwarding.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activeTab === 'orders' ? (
            <button
              onClick={() => setIsCreatePOModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Purchase Order</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAddSupplierModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Onboard Supplier</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200">
        <button
          onClick={() => {
            setActiveTab('orders');
            setSearchQuery('');
          }}
          className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>Purchase Orders ({purchaseOrders.length})</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('suppliers');
            setSearchQuery('');
          }}
          className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
            activeTab === 'suppliers'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Approved Suppliers ({suppliers.length})</span>
        </button>
      </div>

      {/* ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search PO # or supplier company..."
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
                <option value="All">All Order Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="Approved">Approved</option>
                <option value="Received">Received &amp; Inwarded</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-4">PO Number &amp; Date</th>
                    <th className="py-3.5 px-4">Supplier</th>
                    <th className="py-3.5 px-4">Items Count</th>
                    <th className="py-3.5 px-4">Total Amount</th>
                    <th className="py-3.5 px-4">Order Status</th>
                    <th className="py-3.5 px-4">Payment</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredOrders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-10 text-center text-slate-400">
                        <Package className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">No purchase orders found.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredOrders.map((po) => (
                      <tr key={po.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono">
                          <span className="font-extrabold text-slate-900 text-sm">{po.po_number}</span>
                          <p className="text-[10px] text-slate-400">{po.order_date}</p>
                        </td>

                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900">{po.supplier_name || 'Vendor'}</p>
                          <p className="text-[10px] text-slate-400">Delivery Est: {po.expected_delivery_date || 'N/A'}</p>
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-800">{po.items?.length || 0} line items</span>
                        </td>

                        <td className="py-3 px-4 font-mono">
                          <span className="text-sm font-extrabold text-slate-900">{formatINR(po.total_amount)}</span>
                          <p className="text-[10px] text-slate-400">GST: {formatINR(po.tax_amount)}</p>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] px-2.5 py-1 rounded-full font-bold ${
                              po.status === 'Received'
                                ? 'bg-emerald-100 text-emerald-800'
                                : po.status === 'Approved'
                                ? 'bg-blue-100 text-blue-800'
                                : po.status === 'Submitted'
                                ? 'bg-amber-100 text-amber-800'
                                : po.status === 'Cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {po.status}
                          </span>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${
                              po.payment_status === 'Paid'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {po.payment_status}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {/* Receive Goods Button */}
                            {po.status === 'Approved' && (
                              <button
                                onClick={() => setReceivingPO(po)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shadow-xs transition-all flex items-center gap-1"
                              >
                                <FileCheck className="w-3.5 h-3.5" />
                                <span>Receive Goods</span>
                              </button>
                            )}

                            {po.status === 'Submitted' && (
                              <button
                                onClick={() => updatePOStatus(po.id, 'Approved')}
                                className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] transition-all"
                              >
                                Approve PO
                              </button>
                            )}

                            <button
                              onClick={() => setViewingPO(po)}
                              className="px-2 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 text-[11px] font-semibold transition-colors"
                            >
                              Details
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

      {/* SUPPLIERS TAB */}
      {activeTab === 'suppliers' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search suppliers by name, code, contact person..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSuppliers.map((s) => (
              <div key={s.id} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 font-black text-sm flex items-center justify-center">
                      {s.code.substring(4)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900">{s.name}</h3>
                      <p className="text-[11px] font-mono text-slate-500">{s.code} &bull; Rating: {s.rating} ★</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                    {s.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{s.phone}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{s.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-mono text-[11px]">DL: {s.drug_license_no}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Lead time: {s.lead_time_days} days ({s.payment_terms})</span>
                  </div>
                </div>

                <div className="pt-2 text-[11px] text-slate-500 flex items-center justify-between">
                  <span>{s.address}, {s.city}</span>
                  <span className="font-mono">Tax ID: {s.tax_id}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CREATE PURCHASE ORDER MODAL */}
      {isCreatePOModalOpen && (
        <CreatePOModal
          onClose={() => setIsCreatePOModalOpen(false)}
          onCreate={async (poData, items) => {
            await createPurchaseOrder(poData as any, items);
            setIsCreatePOModalOpen(false);
          }}
        />
      )}

      {/* ONBOARD SUPPLIER MODAL */}
      {isAddSupplierModalOpen && (
        <AddSupplierModal
          onClose={() => setIsAddSupplierModalOpen(false)}
          onAdd={async (supplierData) => {
            await addSupplier(supplierData as any);
            setIsAddSupplierModalOpen(false);
          }}
        />
      )}

      {/* RECEIVE GOODS (GRN) MODAL */}
      {receivingPO && (
        <ReceiveGoodsModal
          po={receivingPO}
          onClose={() => setReceivingPO(null)}
          onConfirm={async (receivedBatches) => {
            await receiveGoodsForPO(receivingPO.id, receivedBatches);
            setReceivingPO(null);
          }}
        />
      )}

      {/* VIEW PO DETAIL MODAL */}
      {viewingPO && (
        <PODetailModal
          po={viewingPO}
          onClose={() => setViewingPO(null)}
          onUpdateStatus={async (status) => {
            await updatePOStatus(viewingPO.id, status);
            setViewingPO(null);
          }}
        />
      )}
    </div>
  );
};

// Create PO Modal
interface CreatePOModalProps {
  onClose: () => void;
  onCreate: (poData: Partial<PurchaseOrder>, items: Omit<PurchaseOrderItem, 'id' | 'po_id'>[]) => Promise<void>;
}

const CreatePOModal: React.FC<CreatePOModalProps> = ({ onClose, onCreate }) => {
  const { suppliers, medicines } = usePharmacy();

  const [supplierId, setSupplierId] = useState<string>(suppliers[0]?.id || '');
  const [expectedDate, setExpectedDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toISOString().slice(0, 10);
  });
  const [notes, setNotes] = useState<string>('Standard inventory replenishment.');

  // Items
  const [items, setItems] = useState<
    Array<{
      medicineId: string;
      quantity: number;
      unitCost: number;
      taxPercent: number;
    }>
  >([
    {
      medicineId: medicines[0]?.id || '',
      quantity: 100,
      unitCost: medicines[0]?.unit_cost_price || 4.5,
      taxPercent: 5.0,
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        medicineId: medicines[0]?.id || '',
        quantity: 50,
        unitCost: medicines[0]?.unit_cost_price || 3.0,
        taxPercent: 5.0,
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
        if (med) copy[idx].unitCost = med.unit_cost_price;
      }
      return copy;
    });
  };

  // Calculations
  const subtotal = Number(items.reduce((sum, it) => sum + it.quantity * it.unitCost, 0).toFixed(2));
  const taxAmount = Number(items.reduce((sum, it) => sum + (it.quantity * it.unitCost * it.taxPercent) / 100, 0).toFixed(2));
  const totalAmount = Number((subtotal + taxAmount).toFixed(2));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert('Please add at least one line item.');
      return;
    }

    const supplier = suppliers.find((s) => s.id === supplierId);
    setIsSubmitting(true);

    const formattedItems = items.map((it) => {
      const med = medicines.find((m) => m.id === it.medicineId);
      return {
        medicine_id: it.medicineId,
        medicine_name: med ? `${med.brand_name} (${med.strength})` : 'Medicine',
        quantity_ordered: it.quantity,
        quantity_received: 0,
        unit_cost: it.unitCost,
        tax_percent: it.taxPercent,
        line_total: Number((it.quantity * it.unitCost * (1 + it.taxPercent / 100)).toFixed(2)),
      };
    });

    await onCreate(
      {
        supplier_id: supplierId,
        supplier_name: supplier?.name,
        order_date: new Date().toISOString().slice(0, 10),
        expected_delivery_date: expectedDate,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: 0,
        total_amount: totalAmount,
        created_by: 'Lead Pharmacist',
        notes,
      },
      formattedItems
    );

    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Create Purchase Order</h2>
              <p className="text-xs text-slate-400">Issue replenishment order to registered supplier</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Select Supplier *</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-emerald-500"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code}) &bull; {s.payment_terms}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Expected Delivery Date</label>
              <input
                type="date"
                required
                value={expectedDate}
                onChange={(e) => setExpectedDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Line items table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Order Line Items
              </label>
              <button
                type="button"
                onClick={addItem}
                className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Item</span>
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-50">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200">
                  <select
                    value={item.medicineId}
                    onChange={(e) => updateItem(idx, 'medicineId', e.target.value)}
                    className="flex-1 px-2 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
                  >
                    {medicines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.brand_name} ({m.strength}) &bull; SKU: {m.sku}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateItem(idx, 'quantity', Number(e.target.value))}
                    className="w-20 px-2 py-1.5 rounded-lg border border-slate-300 font-bold text-center"
                    title="Quantity"
                  />

                  <div className="flex items-center gap-1 font-mono">
                    <span className="text-slate-400">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={item.unitCost}
                      onChange={(e) => updateItem(idx, 'unitCost', Number(e.target.value))}
                      className="w-20 px-2 py-1.5 rounded-lg border border-slate-300"
                      title="Unit Cost"
                    />
                  </div>

                  <span className="font-mono font-bold text-slate-900 w-24 text-right">
                    {formatINR(item.quantity * item.unitCost * 1.05)}
                  </span>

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
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Order Notes / Instructions</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Financial summary */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <p className="text-slate-500">Subtotal: {formatINR(subtotal)}</p>
              <p className="text-slate-500">Estimated GST (5%): {formatINR(taxAmount)}</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 uppercase font-bold">Total PO Amount</span>
              <p className="text-xl font-black text-slate-900">{formatINR(totalAmount)}</p>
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
              {isSubmitting ? 'Submitting...' : 'Submit Purchase Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Add Supplier Modal
interface AddSupplierModalProps {
  onClose: () => void;
  onAdd: (data: Partial<Supplier>) => Promise<void>;
}

const AddSupplierModal: React.FC<AddSupplierModalProps> = ({ onClose, onAdd }) => {
  const [code, setCode] = useState(`SUP-${Math.floor(100 + Math.random() * 900)}`);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [taxId, setTaxId] = useState('');
  const [drugLicenseNo, setDrugLicenseNo] = useState('');
  const [paymentTerms, setPaymentTerms] = useState('Net 30');
  const [leadTimeDays, setLeadTimeDays] = useState(3);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Supplier name and phone are required.');
      return;
    }

    setIsSubmitting(true);
    await onAdd({
      code,
      name,
      contact_person: contactPerson,
      email,
      phone,
      address,
      city,
      tax_id: taxId,
      drug_license_no: drugLicenseNo,
      payment_terms: paymentTerms,
      lead_time_days: Number(leadTimeDays),
      rating: 4.8,
      status: 'Active',
    });
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Onboard New Supplier</h2>
              <p className="text-xs text-slate-400">Register distributor with drug license and credit terms</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Company Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Novartis Distribution Ltd"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Vendor Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Contact Person</label>
              <input
                type="text"
                placeholder="Account manager name"
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone Number *</label>
              <input
                type="text"
                required
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                placeholder="orders@vendor.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Drug License Number</label>
              <input
                type="text"
                placeholder="DL-XX-00000"
                value={drugLicenseNo}
                onChange={(e) => setDrugLicenseNo(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Payment Terms</label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Net 15">Net 15</option>
                <option value="Net 30">Net 30</option>
                <option value="Net 45">Net 45</option>
                <option value="Cash on Delivery">Cash on Delivery</option>
                <option value="Advance">Advance</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Lead Time (Days)</label>
              <input
                type="number"
                min="1"
                value={leadTimeDays}
                onChange={(e) => setLeadTimeDays(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Address &amp; City</label>
            <input
              type="text"
              placeholder="Warehouse address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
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
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md shadow-emerald-600/25 disabled:opacity-50"
            >
              {isSubmitting ? 'Registering...' : 'Add Supplier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Receive Goods (GRN) Modal
interface ReceiveGoodsModalProps {
  po: PurchaseOrder;
  onClose: () => void;
  onConfirm: (
    batches: Array<{
      medicineId: string;
      batchNumber: string;
      quantity: number;
      mfgDate: string;
      expiryDate: string;
      costPrice: number;
      sellingPrice: number;
      storageLocation: string;
    }>
  ) => Promise<void>;
}

const ReceiveGoodsModal: React.FC<ReceiveGoodsModalProps> = ({ po, onClose, onConfirm }) => {
  const { medicines } = usePharmacy();

  // Initialize receipt state for each item in the PO
  const [receiptData, setReceiptData] = useState(() => {
    return (po.items || []).map((it) => {
      const med = medicines.find((m) => m.id === it.medicine_id);
      const defaultExp = new Date();
      defaultExp.setFullYear(defaultExp.getFullYear() + 2);

      return {
        medicineId: it.medicine_id,
        medicineName: it.medicine_name || med?.brand_name || 'Medicine',
        quantity: it.quantity_ordered,
        batchNumber: `GRN-${po.po_number.substring(8)}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`,
        mfgDate: new Date().toISOString().slice(0, 10),
        expiryDate: defaultExp.toISOString().slice(0, 10),
        costPrice: it.unit_cost,
        sellingPrice: med ? med.unit_selling_price : Number((it.unit_cost * 1.8).toFixed(2)),
        storageLocation: 'Shelf A-01',
      };
    });
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const updateRow = (idx: number, field: string, val: any) => {
    setReceiptData((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], [field]: val };
      return copy;
    });
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onConfirm(receiptData);
    setIsSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-emerald-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-800 text-white">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold">Goods Received Note (GRN) Inwarding</h2>
              <p className="text-xs text-emerald-300">
                Inward stock for Order: <span className="font-mono font-bold text-white">{po.po_number}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-emerald-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirm} className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs">
            <p className="font-bold">Stock Inward Process:</p>
            <p className="mt-0.5">
              Confirming this receipt will automatically generate official batch records, update physical stock
              quantities in the formulary, and register stock movements in the audit trail.
            </p>
          </div>

          <div className="space-y-3">
            {receiptData.map((row, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm text-slate-900">{row.medicineName}</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 font-bold text-[10px]">
                    Receiving: {row.quantity} units
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Batch Lot Number</label>
                    <input
                      type="text"
                      required
                      value={row.batchNumber}
                      onChange={(e) => updateRow(idx, 'batchNumber', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Mfg Date</label>
                    <input
                      type="date"
                      required
                      value={row.mfgDate}
                      onChange={(e) => updateRow(idx, 'mfgDate', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Expiry Date *</label>
                    <input
                      type="date"
                      required
                      value={row.expiryDate}
                      onChange={(e) => updateRow(idx, 'expiryDate', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-xs font-bold text-rose-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase">Storage Shelf</label>
                    <input
                      type="text"
                      value={row.storageLocation}
                      onChange={(e) => updateRow(idx, 'storageLocation', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                    />
                  </div>
                </div>
              </div>
            ))}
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
              {isSubmitting ? 'Inwarding Stock...' : 'Confirm GRN & Inward Stock'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// PO Detail Modal
interface PODetailModalProps {
  po: PurchaseOrder;
  onClose: () => void;
  onUpdateStatus: (status: PurchaseOrder['status']) => Promise<void>;
}

const PODetailModal: React.FC<PODetailModalProps> = ({ po, onClose, onUpdateStatus }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-xl w-full overflow-hidden flex flex-col max-h-[85vh]">
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold font-mono">{po.po_number}</h2>
            <p className="text-xs text-slate-400">Supplier: {po.supplier_name}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Order Date</span>
              <p className="font-mono font-bold text-slate-900 mt-0.5">{po.order_date}</p>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase">Status</span>
              <p className="font-bold text-emerald-700 mt-0.5">{po.status} &bull; {po.payment_status}</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">Line Items</h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
              {(po.items || []).map((it, idx) => (
                <div key={idx} className="p-3 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{it.medicine_name || 'Item'}</p>
                    <p className="text-[10px] text-slate-400">Qty Ordered: {it.quantity_ordered} @ {formatINR(it.unit_cost)}</p>
                  </div>
                  <span className="font-mono font-black text-slate-900">{formatINR(it.line_total)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-right space-y-1">
            <p className="text-slate-500">Subtotal: {formatINR(po.subtotal)}</p>
            <p className="text-slate-500">GST: {formatINR(po.tax_amount)}</p>
            <p className="text-base font-black text-slate-900">Total: {formatINR(po.total_amount)}</p>
          </div>

          {po.notes && (
            <div className="p-3 rounded-xl bg-slate-50 text-slate-600">
              <span className="font-bold text-slate-700 block mb-0.5">Notes:</span>
              <p>{po.notes}</p>
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          {po.status === 'Submitted' && (
            <button
              onClick={() => onUpdateStatus('Cancelled')}
              className="px-3 py-1.5 rounded-lg border border-rose-300 text-rose-700 font-semibold text-xs hover:bg-rose-50"
            >
              Cancel PO
            </button>
          )}
          <button
            onClick={onClose}
            className="ml-auto px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
