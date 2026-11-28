import React, { useState, useMemo } from 'react';
import { usePharmacy } from '../../context/PharmacyContext';
import type { AuditLog, StockMovement, AuditSeverity, AuditAction } from '../../types/pharmacy';
import {
  History,
  ShieldAlert,
  Info,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Search,
  FileSpreadsheet,
  Layers,
  Clock,
  User,
  Activity,
  FileText,
  Filter,
  CheckCircle2,
  X,
  Code2,
} from 'lucide-react';

export const AuditView: React.FC = () => {
  const { auditLogs, stockMovements, addToast } = usePharmacy();

  const [activeTab, setActiveTab] = useState<'audit' | 'movements'>('audit');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedEntity, setSelectedEntity] = useState<string>('All');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [selectedMovementType, setSelectedMovementType] = useState<string>('All');
  const [inspectingLog, setInspectingLog] = useState<AuditLog | null>(null);

  // Filtered Audit Logs
  const filteredAudit = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchSearch =
        searchQuery === '' ||
        log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.entity_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.performed_by.toLowerCase().includes(searchQuery.toLowerCase());

      const matchEntity = selectedEntity === 'All' || log.entity_type === selectedEntity;
      const matchSeverity = selectedSeverity === 'All' || log.severity === selectedSeverity;

      return matchSearch && matchEntity && matchSeverity;
    });
  }, [auditLogs, searchQuery, selectedEntity, selectedSeverity]);

  // Filtered Stock Movements
  const filteredMovements = useMemo(() => {
    return stockMovements.filter((sm) => {
      const matchSearch =
        searchQuery === '' ||
        (sm.medicine_name && sm.medicine_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (sm.batch_number && sm.batch_number.toLowerCase().includes(searchQuery.toLowerCase())) ||
        sm.reference_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sm.performed_by.toLowerCase().includes(searchQuery.toLowerCase());

      const matchType = selectedMovementType === 'All' || sm.movement_type === selectedMovementType;
      return matchSearch && matchType;
    });
  }, [stockMovements, searchQuery, selectedMovementType]);

  // Export CSV
  const handleExportCSV = () => {
    if (activeTab === 'audit') {
      const headers = ['Timestamp', 'Severity', 'Entity Type', 'Entity ID', 'Action', 'Performed By', 'Description', 'IP Address'];
      const rows = filteredAudit.map((l) => [
        `"${l.created_at}"`,
        `"${l.severity}"`,
        `"${l.entity_type}"`,
        `"${l.entity_id}"`,
        `"${l.action}"`,
        `"${l.performed_by}"`,
        `"${l.description.replace(/"/g, '""')}"`,
        `"${l.ip_address || ''}"`,
      ]);
      const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const encoded = encodeURI(csv);
      const link = document.createElement('a');
      link.href = encoded;
      link.download = `pharmpulse_audit_trail_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      addToast('success', 'Exported', 'Audit trail exported to CSV.');
    } else {
      const headers = ['Timestamp', 'Medicine', 'Batch #', 'Movement Type', 'Ref Type', 'Ref ID', 'Prev Stock', 'Delta', 'New Stock', 'Performed By', 'Reason'];
      const rows = filteredMovements.map((m) => [
        `"${m.created_at}"`,
        `"${m.medicine_name || ''}"`,
        `"${m.batch_number || ''}"`,
        `"${m.movement_type}"`,
        `"${m.reference_type}"`,
        `"${m.reference_id}"`,
        m.previous_stock,
        m.quantity_delta,
        m.new_stock,
        `"${m.performed_by}"`,
        `"${(m.reason || '').replace(/"/g, '""')}"`,
      ]);
      const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const encoded = encodeURI(csv);
      const link = document.createElement('a');
      link.href = encoded;
      link.download = `pharmpulse_stock_ledger_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      addToast('success', 'Exported', 'Stock ledger exported to CSV.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-900 text-white">
              <History className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Audit &amp; Status History</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Immutable regulatory compliance log, security event monitoring, and granular stock movement ledgers.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 shadow-xs transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <span>Export {activeTab === 'audit' ? 'Audit Logs' : 'Stock Ledger'} CSV</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200">
        <button
          onClick={() => {
            setActiveTab('audit');
            setSearchQuery('');
          }}
          className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
            activeTab === 'audit'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>System Audit Trail ({auditLogs.length})</span>
        </button>
        <button
          onClick={() => {
            setActiveTab('movements');
            setSearchQuery('');
          }}
          className={`pb-3 text-sm font-bold border-b-2 transition-all px-2 flex items-center gap-2 ${
            activeTab === 'movements'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Inventory Movement Ledger ({stockMovements.length})</span>
        </button>
      </div>

      {/* AUDIT TAB */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search audit descriptions, entity ID, or user..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedEntity}
                onChange={(e) => setSelectedEntity(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Entities</option>
                <option value="Medicine">Medicine</option>
                <option value="Batch">Batch</option>
                <option value="PurchaseOrder">Purchase Order</option>
                <option value="Sale">Sale / POS</option>
                <option value="Prescription">Prescription</option>
                <option value="Customer">Customer</option>
                <option value="Inventory">Inventory</option>
              </select>

              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Severities</option>
                <option value="INFO">INFO</option>
                <option value="WARNING">WARNING</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
          </div>

          {/* Audit Timeline / Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-4">Timestamp</th>
                    <th className="py-3.5 px-4">Severity</th>
                    <th className="py-3.5 px-4">Entity &amp; Action</th>
                    <th className="py-3.5 px-4">Event Description</th>
                    <th className="py-3.5 px-4">Actor &amp; IP</th>
                    <th className="py-3.5 px-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredAudit.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        <Activity className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">No audit records found.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredAudit.map((log) => {
                      let sevBadge = 'bg-blue-100 text-blue-800';
                      let sevIcon = <Info className="w-3.5 h-3.5" />;
                      if (log.severity === 'WARNING') {
                        sevBadge = 'bg-amber-100 text-amber-800';
                        sevIcon = <AlertTriangle className="w-3.5 h-3.5" />;
                      } else if (log.severity === 'CRITICAL') {
                        sevBadge = 'bg-rose-100 text-rose-800';
                        sevIcon = <ShieldAlert className="w-3.5 h-3.5" />;
                      }

                      return (
                        <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {new Date(log.created_at).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit',
                            })}
                          </td>

                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold ${sevBadge}`}>
                              {sevIcon}
                              <span>{log.severity}</span>
                            </span>
                          </td>

                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900">{log.entity_type}</span>
                            <span className="text-[10px] font-mono text-slate-500 block">
                              {log.action} &bull; {log.entity_id}
                            </span>
                          </td>

                          <td className="py-3 px-4 max-w-md">
                            <p className="text-slate-700 leading-snug">{log.description}</p>
                          </td>

                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-800">{log.performed_by}</span>
                            <span className="text-[10px] font-mono text-slate-400 block">{log.ip_address || '127.0.0.1'}</span>
                          </td>

                          <td className="py-3 px-4 text-right">
                            {log.new_values && (
                              <button
                                onClick={() => setInspectingLog(log)}
                                className="px-2 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-[11px] font-semibold"
                              >
                                View Diff
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MOVEMENTS TAB */}
      {activeTab === 'movements' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search medicine name, batch lot, reference ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedMovementType}
                onChange={(e) => setSelectedMovementType(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50 text-slate-700 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="All">All Movements</option>
                <option value="PURCHASE_RECEIPT">Goods Inward (+)</option>
                <option value="SALE_DISPENSE">POS Dispense (-)</option>
                <option value="EXPIRED_REMOVAL">Expired Removal (-)</option>
                <option value="AUDIT_CORRECTION">Audit Correction</option>
              </select>
            </div>
          </div>

          {/* Movements Ledger Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-4">Timestamp</th>
                    <th className="py-3.5 px-4">Medicine &amp; Batch Lot</th>
                    <th className="py-3.5 px-4">Movement Type</th>
                    <th className="py-3.5 px-4">Reference Document</th>
                    <th className="py-3.5 px-4 text-center">Previous Stock</th>
                    <th className="py-3.5 px-4 text-center">Delta (&plusmn;)</th>
                    <th className="py-3.5 px-4 text-center">New Balance</th>
                    <th className="py-3.5 px-4">Performed By &amp; Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredMovements.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400">
                        <Layers className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                        <p className="font-semibold text-slate-600">No stock movements found.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredMovements.map((sm) => {
                      const isPositive = sm.quantity_delta > 0;
                      return (
                        <tr key={sm.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {new Date(sm.created_at).toLocaleString([], {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>

                          <td className="py-3 px-4">
                            <span className="font-bold text-slate-900">{sm.medicine_name || 'Medicine'}</span>
                            {sm.batch_number && (
                              <span className="text-[10px] font-mono text-slate-500 block">
                                Lot: {sm.batch_number}
                              </span>
                            )}
                          </td>

                          <td className="py-3 px-4">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                isPositive
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {sm.movement_type}
                            </span>
                          </td>

                          <td className="py-3 px-4 font-mono">
                            <span className="font-bold text-slate-800">{sm.reference_id}</span>
                            <span className="text-[10px] text-slate-400 block">{sm.reference_type}</span>
                          </td>

                          <td className="py-3 px-4 text-center font-mono text-slate-600">
                            {sm.previous_stock}
                          </td>

                          <td className="py-3 px-4 text-center font-mono font-black text-sm">
                            <span
                              className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md ${
                                isPositive
                                  ? 'text-emerald-700 bg-emerald-50'
                                  : 'text-rose-700 bg-rose-50'
                              }`}
                            >
                              {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                              {isPositive ? `+${sm.quantity_delta}` : sm.quantity_delta}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-center font-mono font-black text-slate-900 text-sm">
                            {sm.new_stock}
                          </td>

                          <td className="py-3 px-4">
                            <span className="font-semibold text-slate-800">{sm.performed_by}</span>
                            <span className="text-[11px] text-slate-500 block truncate max-w-xs">{sm.reason}</span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* INSPECT LOG MODAL */}
      {inspectingLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Code2 className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-base">Audit Event Inspector</h3>
              </div>
              <button onClick={() => setInspectingLog(null)} className="p-1 rounded-lg text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-3 flex-1 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-mono">
                <p><strong>Entity:</strong> {inspectingLog.entity_type} ({inspectingLog.entity_id})</p>
                <p><strong>Action:</strong> {inspectingLog.action}</p>
                <p><strong>User:</strong> {inspectingLog.performed_by}</p>
                <p><strong>Time:</strong> {inspectingLog.created_at}</p>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">State Payload (JSON)</label>
                <pre className="bg-slate-950 text-emerald-400 p-3 rounded-xl overflow-x-auto text-[11px] font-mono">
                  {JSON.stringify(inspectingLog.new_values, null, 2)}
                </pre>
              </div>
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setInspectingLog(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-semibold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
