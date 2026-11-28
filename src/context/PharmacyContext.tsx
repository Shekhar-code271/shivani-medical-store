import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type {
  Medicine,
  MedicineBatch,
  Supplier,
  PurchaseOrder,
  PurchaseOrderItem,
  Customer,
  Prescription,
  PrescriptionItem,
  Sale,
  SaleItem,
  PaymentMethod,
  CartItem,
  AuditLog,
  StockMovement,
  SupabaseConfig,
  BatchStatus,
  UserRole,
  PortalMode,
  OnlineOrder,
  OnlineOrderStatus,
  DeliveryAddress,
  OnlineOrderItem,
  TrackingStep,
  PatientCartItem,
} from '../types/pharmacy';
import {
  INITIAL_MEDICINES,
  INITIAL_BATCHES,
  INITIAL_SUPPLIERS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_CUSTOMERS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_SALES,
  INITIAL_AUDIT_LOGS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_ONLINE_ORDERS,
} from '../data/initialData';
import {
  getStoredSupabaseConfig,
  saveStoredSupabaseConfig,
  getSupabaseClient,
  testSupabaseConnection,
} from '../services/supabaseClient';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

interface PharmacyContextType {
  // Config & Status
  supabaseConfig: SupabaseConfig;
  updateSupabaseConfig: (config: Partial<SupabaseConfig>) => Promise<{ success: boolean; message: string }>;
  isSyncing: boolean;
  syncWithSupabase: () => Promise<void>;
  toasts: Toast[];
  addToast: (type: Toast['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;

  // Medicines
  medicines: Medicine[];
  addMedicine: (medicine: Omit<Medicine, 'id' | 'created_at' | 'updated_at' | 'total_stock'>) => Promise<Medicine>;
  updateMedicine: (id: string, updates: Partial<Medicine>) => Promise<void>;
  deleteMedicine: (id: string) => Promise<void>;

  // Batches & Expiry
  batches: MedicineBatch[];
  addBatch: (batch: Omit<MedicineBatch, 'id' | 'created_at' | 'updated_at'>) => Promise<MedicineBatch>;
  updateBatch: (id: string, updates: Partial<MedicineBatch>) => Promise<void>;
  getBatchesForMedicine: (medicineId: string, onlyAvailable?: boolean) => MedicineBatch[];
  getExpiringBatches: (withinDays?: number) => MedicineBatch[];
  quarantineBatch: (batchId: string, reason: string) => Promise<void>;

  // Suppliers & Purchase Orders
  suppliers: Supplier[];
  addSupplier: (supplier: Omit<Supplier, 'id' | 'created_at' | 'updated_at'>) => Promise<Supplier>;
  updateSupplier: (id: string, updates: Partial<Supplier>) => Promise<void>;
  purchaseOrders: PurchaseOrder[];
  createPurchaseOrder: (
    poData: Omit<PurchaseOrder, 'id' | 'created_at' | 'updated_at' | 'po_number' | 'status' | 'payment_status'>,
    items: Omit<PurchaseOrderItem, 'id' | 'po_id'>[]
  ) => Promise<PurchaseOrder>;
  updatePOStatus: (poId: string, status: PurchaseOrder['status'], notes?: string) => Promise<void>;
  receiveGoodsForPO: (
    poId: string,
    receivedBatches: Array<{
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

  // Customers
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'created_at' | 'updated_at' | 'total_spent' | 'total_orders' | 'loyalty_points'>) => Promise<Customer>;
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;

  // Prescriptions
  prescriptions: Prescription[];
  addPrescription: (
    prescription: Omit<Prescription, 'id' | 'created_at' | 'updated_at' | 'rx_number' | 'status' | 'refills_used'>,
    items: Omit<PrescriptionItem, 'id' | 'prescription_id'>[]
  ) => Promise<Prescription>;
  updatePrescriptionStatus: (id: string, status: Prescription['status']) => Promise<void>;
  loadPrescriptionToCart: (prescription: Prescription) => void;

  // POS Sales
  sales: Sale[];
  cart: CartItem[];
  cartCustomer: Customer | null;
  attachedPrescription: Prescription | null;
  addToCart: (medicine: Medicine, preferredBatchId?: string, quantity?: number) => void;
  updateCartItemQuantity: (batchId: string, delta: number) => void;
  setCartItemQuantity: (batchId: string, qty: number) => void;
  setCartItemDiscount: (batchId: string, discountPercent: number) => void;
  removeFromCart: (batchId: string) => void;
  clearCart: () => void;
  setCartCustomer: (customer: Customer | null) => void;
  setAttachedPrescription: (prescription: Prescription | null) => void;
  completeSale: (saleData: {
    paymentMethod: Sale['payment_method'];
    discountPercent: number;
    amountPaid: number;
    notes?: string;
  }) => Promise<Sale>;

  // Audit & Movements
  auditLogs: AuditLog[];
  stockMovements: StockMovement[];
  addAuditLog: (log: Omit<AuditLog, 'id' | 'created_at'>) => void;

  // Patient Portal & Online Store
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  staffLogin: (pinOrPass: string) => boolean;
  staffLogout: () => void;
  portalMode: PortalMode;
  setPortalMode: (mode: PortalMode) => void;
  activePatientId: string;
  setActivePatientId: (id: string) => void;
  activePatient: Customer | undefined;
  onlineOrders: OnlineOrder[];
  patientCart: PatientCartItem[];
  addToPatientCart: (medicine: Medicine, quantity?: number) => void;
  updatePatientCartQuantity: (medicineId: string, delta: number) => void;
  setPatientCartQuantity: (medicineId: string, quantity: number) => void;
  removeFromPatientCart: (medicineId: string) => void;
  clearPatientCart: () => void;
  placeOnlineOrder: (orderData: {
    deliveryAddress: DeliveryAddress;
    paymentMethod: OnlineOrder['payment_method'];
    prescriptionId?: string;
    uploadedRxUrl?: string;
    uploadedRxNotes?: string;
  }) => Promise<OnlineOrder>;
  updateOnlineOrderStatus: (orderId: string, status: OnlineOrderStatus, description?: string) => Promise<void>;
  uploadPatientPrescription: (data: {
    doctorName: string;
    doctorLicenseNo?: string;
    clinicName?: string;
    diagnosis?: string;
    fileName?: string;
    fileUrl?: string;
    notes?: string;
    items: {
      medicineName: string;
      dosage: string;
      frequency: string;
      duration: string;
      quantity: number;
      instructions?: string;
    }[];
  }) => Promise<Prescription>;
  requestRefillForPrescription: (prescriptionId: string) => Promise<void>;

  // Derived KPI Stats
  stats: {
    totalRevenue: number;
    todaySales: number;
    totalMedicines: number;
    lowStockCount: number;
    expiringBatchesCount: number;
    pendingOrdersCount: number;
    activePrescriptionsCount: number;
    inventoryTotalValue: number;
  };
}

const PharmacyContext = createContext<PharmacyContextType | null>(null);

const STORAGE_KEYS = {
  MEDICINES: 'pharmpulse_medicines',
  BATCHES: 'pharmpulse_batches',
  SUPPLIERS: 'pharmpulse_suppliers',
  ORDERS: 'pharmpulse_orders',
  CUSTOMERS: 'pharmpulse_customers',
  PRESCRIPTIONS: 'pharmpulse_prescriptions',
  SALES: 'pharmpulse_sales',
  AUDIT: 'pharmpulse_audit',
  MOVEMENTS: 'pharmpulse_movements',
  ONLINE_ORDERS: 'pharmpulse_online_orders',
};

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [medicines, setMedicines] = useState<Medicine[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MEDICINES);
    return saved ? JSON.parse(saved) : INITIAL_MEDICINES;
  });

  const [batches, setBatches] = useState<MedicineBatch[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BATCHES);
    return saved ? JSON.parse(saved) : INITIAL_BATCHES;
  });

  const [suppliers, setSuppliers] = useState<Supplier[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SUPPLIERS);
    return saved ? JSON.parse(saved) : INITIAL_SUPPLIERS;
  });

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return saved ? JSON.parse(saved) : INITIAL_PURCHASE_ORDERS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOMERS);
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PRESCRIPTIONS);
    return saved ? JSON.parse(saved) : INITIAL_PRESCRIPTIONS;
  });

  const [sales, setSales] = useState<Sale[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SALES);
    return saved ? JSON.parse(saved) : INITIAL_SALES;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.AUDIT);
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_LOGS;
  });

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.MOVEMENTS);
    return saved ? JSON.parse(saved) : INITIAL_STOCK_MOVEMENTS;
  });

  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(getStoredSupabaseConfig);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // POS State
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartCustomer, setCartCustomer] = useState<Customer | null>(null);
  const [attachedPrescription, setAttachedPrescription] = useState<Prescription | null>(null);

  // Patient Portal State
  const [userRole, setUserRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem('pharmpulse_user_role') as UserRole;
    return saved === 'staff' ? 'staff' : 'patient';
  });

  const setUserRole = useCallback((role: UserRole) => {
    setUserRoleState(role);
    localStorage.setItem('pharmpulse_user_role', role);
    if (role === 'patient') {
      setPortalMode('patient');
    }
  }, []);

  const [portalMode, setPortalMode] = useState<PortalMode>(() => {
    const savedRole = localStorage.getItem('pharmpulse_user_role');
    return savedRole === 'staff' ? 'staff' : 'patient';
  });
  const [activePatientId, setActivePatientId] = useState<string>('30000000-0000-0000-0000-000000000002'); // Rajesh Iyer
  const [onlineOrders, setOnlineOrders] = useState<OnlineOrder[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ONLINE_ORDERS);
    return saved ? JSON.parse(saved) : INITIAL_ONLINE_ORDERS;
  });
  const [patientCart, setPatientCart] = useState<PatientCartItem[]>([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ONLINE_ORDERS, JSON.stringify(onlineOrders));
  }, [onlineOrders]);

  const activePatient = useMemo(() => {
    return customers.find((c) => c.id === activePatientId) || customers[0];
  }, [customers, activePatientId]);

  // Toasts
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: Toast['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MEDICINES, JSON.stringify(medicines));
  }, [medicines]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(batches));
  }, [batches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(suppliers));
  }, [suppliers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(purchaseOrders));
  }, [purchaseOrders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRESCRIPTIONS, JSON.stringify(prescriptions));
  }, [prescriptions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(stockMovements));
  }, [stockMovements]);

  useEffect(() => {
    setMedicines((prevMeds) => {
      let changed = false;
      const updated = prevMeds.map((med) => {
        const medBatches = batches.filter(
          (b) => b.medicine_id === med.id && (b.status === 'Active' || b.status === 'Expiring Soon')
        );
        const computedStock = medBatches.reduce((acc, b) => acc + b.current_quantity, 0);
        if (med.total_stock !== computedStock) {
          changed = true;
          return { ...med, total_stock: computedStock };
        }
        return med;
      });
      return changed ? updated : prevMeds;
    });
  }, [batches]);

  useEffect(() => {
    const today = new Date();
    const in30Days = new Date();
    in30Days.setDate(today.getDate() + 30);

    setBatches((prevBatches) => {
      let changed = false;
      const updated = prevBatches.map((b) => {
        if (b.status === 'Quarantined') return b;
        const exp = new Date(b.expiry_date);
        let newStatus: BatchStatus = b.status;
        if (b.current_quantity <= 0) {
          newStatus = 'Depleted';
        } else if (exp < today) {
          newStatus = 'Expired';
        } else if (exp <= in30Days) {
          newStatus = 'Expiring Soon';
        } else {
          newStatus = 'Active';
        }

        if (b.status !== newStatus) {
          changed = true;
          return { ...b, status: newStatus };
        }
        return b;
      });
      return changed ? updated : prevBatches;
    });
  }, []);

  const addAuditLog = useCallback(
    (logData: Omit<AuditLog, 'id' | 'created_at'>) => {
      const newLog: AuditLog = {
        ...logData,
        id: crypto.randomUUID ? crypto.randomUUID() : 'log-' + Date.now(),
        created_at: new Date().toISOString(),
      };
      setAuditLogs((prev) => [newLog, ...prev]);

      const client = getSupabaseClient();
      if (client) {
        client.from('audit_logs').insert(newLog).then();
      }
    },
    []
  );

  const updateSupabaseConfig = useCallback(
    async (newConfig: Partial<SupabaseConfig>) => {
      const merged: SupabaseConfig = { ...supabaseConfig, ...newConfig };
      saveStoredSupabaseConfig(merged);
      setSupabaseConfig(merged);

      if (merged.url && merged.anonKey) {
        const testRes = await testSupabaseConnection(merged.url, merged.anonKey);
        const finalConfig: SupabaseConfig = {
          ...merged,
          isConnected: testRes.success,
          lastChecked: new Date().toISOString(),
        };
        saveStoredSupabaseConfig(finalConfig);
        setSupabaseConfig(finalConfig);
        if (testRes.success) {
          addToast('success', 'Supabase Connected', 'Connected to your PostgreSQL database successfully!');
          addAuditLog({
            entity_type: 'Inventory',
            entity_id: 'SUPABASE_CONFIG',
            action: 'LOGIN',
            severity: 'INFO',
            performed_by: 'Administrator',
            description: 'Supabase remote database connected successfully.',
          });
        } else {
          addToast('warning', 'Supabase Connection Alert', testRes.message);
        }
        return testRes;
      }

      return { success: false, message: 'URL and Anon Key cleared.' };
    },
    [supabaseConfig, addToast, addAuditLog]
  );

  const syncWithSupabase = useCallback(async () => {
    const client = getSupabaseClient();
    if (!client) {
      addToast('error', 'Sync Failed', 'Please connect your Supabase database first.');
      return;
    }

    setIsSyncing(true);
    try {
      const { data: remoteMeds } = await client.from('medicines').select('*');
      if (remoteMeds && remoteMeds.length > 0) {
        setMedicines(remoteMeds);
      }

      const { data: remoteBatches } = await client.from('medicine_batches').select('*');
      if (remoteBatches && remoteBatches.length > 0) {
        setBatches(remoteBatches);
      }

      const { data: remoteSuppliers } = await client.from('suppliers').select('*');
      if (remoteSuppliers && remoteSuppliers.length > 0) {
        setSuppliers(remoteSuppliers);
      }

      const { data: remoteCustomers } = await client.from('customers').select('*');
      if (remoteCustomers && remoteCustomers.length > 0) {
        setCustomers(remoteCustomers);
      }

      const { data: remotePOs } = await client.from('purchase_orders').select('*, items:purchase_order_items(*)');
      if (remotePOs && remotePOs.length > 0) {
        setPurchaseOrders(remotePOs);
      }

      const { data: remoteRxs } = await client.from('prescriptions').select('*, items:prescription_items(*)');
      if (remoteRxs && remoteRxs.length > 0) {
        setPrescriptions(remoteRxs);
      }

      const { data: remoteSales } = await client.from('sales').select('*, items:sale_items(*)');
      if (remoteSales && remoteSales.length > 0) {
        setSales(remoteSales);
      }

      const { data: remoteAudit } = await client.from('audit_logs').select('*').order('created_at', { ascending: false });
      if (remoteAudit && remoteAudit.length > 0) {
        setAuditLogs(remoteAudit);
      }

      addToast('success', 'Sync Complete', 'Pharmacy data synchronized with Supabase database!');
    } catch (err: any) {
      addToast('error', 'Sync Error', err?.message || 'Could not complete sync with Supabase.');
    } finally {
      setIsSyncing(false);
    }
  }, [addToast]);

  const addMedicine = useCallback(
    async (medData: Omit<Medicine, 'id' | 'created_at' | 'updated_at' | 'total_stock'>) => {
      const now = new Date().toISOString();
      const newMed: Medicine = {
        ...medData,
        id: crypto.randomUUID ? crypto.randomUUID() : 'med-' + Date.now(),
        total_stock: 0,
        created_at: now,
        updated_at: now,
      };

      setMedicines((prev) => [newMed, ...prev]);

      const client = getSupabaseClient();
      if (client) {
        client.from('medicines').insert(newMed).then();
      }

      addAuditLog({
        entity_type: 'Medicine',
        entity_id: newMed.sku,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: 'Staff Pharmacist',
        new_values: newMed,
        description: `Created new medicine: ${newMed.brand_name} (${newMed.strength}) - SKU: ${newMed.sku}`,
      });

      addToast('success', 'Medicine Added', `${newMed.brand_name} catalog entry created.`);
      return newMed;
    },
    [addAuditLog, addToast]
  );

  const updateMedicine = useCallback(
    async (id: string, updates: Partial<Medicine>) => {
      const now = new Date().toISOString();
      let updatedMed: Medicine | undefined;

      setMedicines((prev) =>
        prev.map((m) => {
          if (m.id === id) {
            updatedMed = { ...m, ...updates, updated_at: now };
            return updatedMed;
          }
          return m;
        })
      );

      const client = getSupabaseClient();
      if (client && updatedMed) {
        client.from('medicines').update(updates).eq('id', id).then();
      }

      addAuditLog({
        entity_type: 'Medicine',
        entity_id: id,
        action: 'UPDATE',
        severity: 'INFO',
        performed_by: 'Pharmacist',
        new_values: updates,
        description: `Updated medicine attributes for ID ${id}`,
      });

      addToast('info', 'Medicine Updated', 'Medicine catalog details updated.');
    },
    [addAuditLog, addToast]
  );

  const deleteMedicine = useCallback(
    async (id: string) => {
      const med = medicines.find((m) => m.id === id);
      setMedicines((prev) => prev.filter((m) => m.id !== id));
      setBatches((prev) => prev.filter((b) => b.medicine_id !== id));

      const client = getSupabaseClient();
      if (client) {
        client.from('medicines').delete().eq('id', id).then();
      }

      addAuditLog({
        entity_type: 'Medicine',
        entity_id: id,
        action: 'DELETE',
        severity: 'WARNING',
        performed_by: 'Lead Pharmacist',
        description: `Deleted medicine: ${med?.brand_name || id}`,
      });

      addToast('warning', 'Medicine Removed', `${med?.brand_name || 'Item'} removed from catalog.`);
    },
    [medicines, addAuditLog, addToast]
  );

  const addBatch = useCallback(
    async (batchData: Omit<MedicineBatch, 'id' | 'created_at' | 'updated_at'>) => {
      const now = new Date().toISOString();
      const newBatch: MedicineBatch = {
        ...batchData,
        id: crypto.randomUUID ? crypto.randomUUID() : 'batch-' + Date.now(),
        created_at: now,
        updated_at: now,
      };

      setBatches((prev) => [newBatch, ...prev]);

      const client = getSupabaseClient();
      if (client) {
        client.from('medicine_batches').insert(newBatch).then();
      }

      const med = medicines.find((m) => m.id === newBatch.medicine_id);
      const prevStock = med ? med.total_stock : 0;
      const movement: StockMovement = {
        id: crypto.randomUUID ? crypto.randomUUID() : 'sm-' + Date.now(),
        medicine_id: newBatch.medicine_id,
        medicine_name: med?.brand_name,
        batch_id: newBatch.id,
        batch_number: newBatch.batch_number,
        movement_type: 'PURCHASE_RECEIPT',
        reference_type: 'ManualAudit',
        reference_id: newBatch.batch_number,
        previous_stock: prevStock,
        quantity_delta: newBatch.initial_quantity,
        new_stock: prevStock + newBatch.initial_quantity,
        performed_by: 'Pharmacist',
        reason: 'New batch entry',
        created_at: now,
      };
      setStockMovements((prev) => [movement, ...prev]);

      addAuditLog({
        entity_type: 'Batch',
        entity_id: newBatch.batch_number,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: 'Inventory Pharmacist',
        description: `Added batch ${newBatch.batch_number} for ${med?.brand_name} (${newBatch.initial_quantity} units, exp: ${newBatch.expiry_date})`,
      });

      addToast('success', 'Batch Registered', `Batch ${newBatch.batch_number} added with ${newBatch.initial_quantity} units.`);
      return newBatch;
    },
    [medicines, addAuditLog, addToast]
  );

  const updateBatch = useCallback(
    async (id: string, updates: Partial<MedicineBatch>) => {
      const now = new Date().toISOString();
      setBatches((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...updates, updated_at: now } : b))
      );

      const client = getSupabaseClient();
      if (client) {
        client.from('medicine_batches').update(updates).eq('id', id).then();
      }
    },
    []
  );

  const getBatchesForMedicine = useCallback(
    (medicineId: string, onlyAvailable = true): MedicineBatch[] => {
      return batches
        .filter((b) => {
          if (b.medicine_id !== medicineId) return false;
          if (onlyAvailable && (b.current_quantity <= 0 || b.status === 'Expired' || b.status === 'Quarantined')) {
            return false;
          }
          return true;
        })
        .sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());
    },
    [batches]
  );

  const getExpiringBatches = useCallback(
    (withinDays = 60): MedicineBatch[] => {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + withinDays);

      return batches
        .filter((b) => {
          if (b.status === 'Depleted' || b.status === 'Quarantined') return false;
          const exp = new Date(b.expiry_date);
          return exp <= targetDate;
        })
        .map((b) => {
          const med = medicines.find((m) => m.id === b.medicine_id);
          const diffDays = Math.ceil((new Date(b.expiry_date).getTime() - new Date().getTime()) / (1000 * 3600 * 24));
          return { ...b, medicine: med, days_to_expiry: diffDays };
        })
        .sort((a, b) => new Date(a.expiry_date).getTime() - new Date(b.expiry_date).getTime());
    },
    [batches, medicines]
  );

  const quarantineBatch = useCallback(
    async (batchId: string, reason: string) => {
      const batch = batches.find((b) => b.id === batchId);
      if (!batch) return;

      const now = new Date().toISOString();
      setBatches((prev) =>
        prev.map((b) => (b.id === batchId ? { ...b, status: 'Quarantined', updated_at: now } : b))
      );

      const client = getSupabaseClient();
      if (client) {
        client.from('medicine_batches').update({ status: 'Quarantined', updated_at: now }).eq('id', batchId).then();
      }

      addAuditLog({
        entity_type: 'Batch',
        entity_id: batch.batch_number,
        action: 'STATUS_CHANGE',
        severity: 'CRITICAL',
        performed_by: 'Safety Inspector',
        description: `Quarantined batch ${batch.batch_number}. Reason: ${reason}`,
      });

      addToast('warning', 'Batch Quarantined', `Batch ${batch.batch_number} is locked from sale.`);
    },
    [batches, addAuditLog, addToast]
  );

  const addSupplier = useCallback(
    async (supplierData: Omit<Supplier, 'id' | 'created_at' | 'updated_at'>) => {
      const now = new Date().toISOString();
      const newSup: Supplier = {
        ...supplierData,
        id: crypto.randomUUID ? crypto.randomUUID() : 'sup-' + Date.now(),
        created_at: now,
        updated_at: now,
      };

      setSuppliers((prev) => [newSup, ...prev]);

      const client = getSupabaseClient();
      if (client) {
        client.from('suppliers').insert(newSup).then();
      }

      addAuditLog({
        entity_type: 'PurchaseOrder',
        entity_id: newSup.code,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: 'Procurement Officer',
        description: `Added new supplier: ${newSup.name} (${newSup.code})`,
      });

      addToast('success', 'Supplier Added', `${newSup.name} onboarded.`);
      return newSup;
    },
    [addAuditLog, addToast]
  );

  const updateSupplier = useCallback(
    async (id: string, updates: Partial<Supplier>) => {
      const now = new Date().toISOString();
      setSuppliers((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates, updated_at: now } : s))
      );

      const client = getSupabaseClient();
      if (client) {
        client.from('suppliers').update(updates).eq('id', id).then();
      }
      addToast('info', 'Supplier Updated', 'Supplier profile modified.');
    },
    [addToast]
  );

  const createPurchaseOrder = useCallback(
    async (
      poData: Omit<PurchaseOrder, 'id' | 'created_at' | 'updated_at' | 'po_number' | 'status' | 'payment_status'>,
      itemsData: Omit<PurchaseOrderItem, 'id' | 'po_id'>[]
    ) => {
      const now = new Date().toISOString();
      const poId = crypto.randomUUID ? crypto.randomUUID() : 'po-' + Date.now();
      const poNumber = `PO-${new Date().getFullYear()}-${String(purchaseOrders.length + 44).padStart(4, '0')}`;

      const items: PurchaseOrderItem[] = itemsData.map((it, idx) => ({
        ...it,
        id: crypto.randomUUID ? crypto.randomUUID() : `poi-${Date.now()}-${idx}`,
        po_id: poId,
      }));

      const newPO: PurchaseOrder = {
        ...poData,
        id: poId,
        po_number: poNumber,
        status: 'Submitted',
        payment_status: 'Pending',
        items,
        created_at: now,
        updated_at: now,
      };

      setPurchaseOrders((prev) => [newPO, ...prev]);

      const client = getSupabaseClient();
      if (client) {
        const { items: _, ...poRow } = newPO;
        client.from('purchase_orders').insert(poRow).then();
        client.from('purchase_order_items').insert(items).then();
      }

      addAuditLog({
        entity_type: 'PurchaseOrder',
        entity_id: poNumber,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: poData.created_by,
        description: `Created PO ${poNumber} for ${poData.supplier_name || 'Supplier'} ($${poData.total_amount.toFixed(2)}) with ${items.length} items`,
      });

      addToast('success', 'Purchase Order Created', `Order ${poNumber} submitted to supplier.`);
      return newPO;
    },
    [purchaseOrders.length, addAuditLog, addToast]
  );

  const updatePOStatus = useCallback(
    async (poId: string, status: PurchaseOrder['status'], notes?: string) => {
      const now = new Date().toISOString();
      let updatedPO: PurchaseOrder | undefined;

      setPurchaseOrders((prev) =>
        prev.map((po) => {
          if (po.id === poId) {
            updatedPO = { ...po, status, notes: notes || po.notes, updated_at: now };
            return updatedPO;
          }
          return po;
        })
      );

      const client = getSupabaseClient();
      if (client) {
        client.from('purchase_orders').update({ status, updated_at: now }).eq('id', poId).then();
      }

      addAuditLog({
        entity_type: 'PurchaseOrder',
        entity_id: updatedPO?.po_number || poId,
        action: 'STATUS_CHANGE',
        severity: 'INFO',
        performed_by: 'Procurement Lead',
        description: `Changed status of PO ${updatedPO?.po_number || poId} to ${status}`,
      });

      addToast('info', 'PO Status Updated', `Purchase order is now marked as ${status}.`);
    },
    [addAuditLog, addToast]
  );

  const receiveGoodsForPO = useCallback(
    async (
      poId: string,
      receivedBatches: Array<{
        medicineId: string;
        batchNumber: string;
        quantity: number;
        mfgDate: string;
        expiryDate: string;
        costPrice: number;
        sellingPrice: number;
        storageLocation: string;
      }>
    ) => {
      const po = purchaseOrders.find((p) => p.id === poId);
      if (!po) return;

      const now = new Date().toISOString();
      const newBatchesList: MedicineBatch[] = [];
      const newMovementsList: StockMovement[] = [];

      for (const item of receivedBatches) {
        const batchId = crypto.randomUUID ? crypto.randomUUID() : 'b-' + Date.now() + Math.random();
        const med = medicines.find((m) => m.id === item.medicineId);

        const newBatch: MedicineBatch = {
          id: batchId,
          medicine_id: item.medicineId,
          batch_number: item.batchNumber,
          mfg_date: item.mfgDate,
          expiry_date: item.expiryDate,
          initial_quantity: item.quantity,
          current_quantity: item.quantity,
          purchase_cost: item.costPrice,
          selling_price: item.sellingPrice,
          storage_location: item.storageLocation,
          status: 'Active',
          created_at: now,
          updated_at: now,
        };
        newBatchesList.push(newBatch);

        const prevStock = med ? med.total_stock : 0;
        newMovementsList.push({
          id: crypto.randomUUID ? crypto.randomUUID() : 'sm-' + Date.now() + Math.random(),
          medicine_id: item.medicineId,
          medicine_name: med?.brand_name,
          batch_id: batchId,
          batch_number: item.batchNumber,
          movement_type: 'PURCHASE_RECEIPT',
          reference_type: 'PurchaseOrder',
          reference_id: po.po_number,
          previous_stock: prevStock,
          quantity_delta: item.quantity,
          new_stock: prevStock + item.quantity,
          performed_by: 'Warehouse Inward Officer',
          reason: `Goods receipt note for PO ${po.po_number}`,
          created_at: now,
        });
      }

      setBatches((prev) => [...newBatchesList, ...prev]);
      setStockMovements((prev) => [...newMovementsList, ...prev]);

      setPurchaseOrders((prev) =>
        prev.map((p) => (p.id === poId ? { ...p, status: 'Received', payment_status: 'Paid', updated_at: now } : p))
      );

      const client = getSupabaseClient();
      if (client) {
        client.from('medicine_batches').insert(newBatchesList).then();
        client.from('stock_movements').insert(newMovementsList).then();
        client.from('purchase_orders').update({ status: 'Received', payment_status: 'Paid', updated_at: now }).eq('id', poId).then();
      }

      addAuditLog({
        entity_type: 'PurchaseOrder',
        entity_id: po.po_number,
        action: 'RECEIVE_STOCK',
        severity: 'INFO',
        performed_by: 'Warehouse Inward Officer',
        description: `Received goods for PO ${po.po_number}. Added ${newBatchesList.length} batches to inventory.`,
      });

      addToast('success', 'Stock Inwarded', `Goods received successfully for PO ${po.po_number}.`);
    },
    [purchaseOrders, medicines, addAuditLog, addToast]
  );

  const addCustomer = useCallback(
    async (customerData: Omit<Customer, 'id' | 'created_at' | 'updated_at' | 'total_spent' | 'total_orders' | 'loyalty_points'>) => {
      const now = new Date().toISOString();
      const code = `CUST-${1000 + customers.length + 1}`;
      const newCust: Customer = {
        ...customerData,
        id: crypto.randomUUID ? crypto.randomUUID() : 'cust-' + Date.now(),
        code,
        total_spent: 0,
        total_orders: 0,
        loyalty_points: 0,
        status: 'Active',
        created_at: now,
        updated_at: now,
      };

      setCustomers((prev) => [newCust, ...prev]);

      const client = getSupabaseClient();
      if (client) {
        client.from('customers').insert(newCust).then();
      }

      addAuditLog({
        entity_type: 'Customer',
        entity_id: newCust.code,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: 'Pharmacist',
        description: `Registered customer ${newCust.name} (${newCust.phone})`,
      });

      addToast('success', 'Customer Registered', `${newCust.name} added to records.`);
      return newCust;
    },
    [customers.length, addAuditLog, addToast]
  );

  const updateCustomer = useCallback(
    async (id: string, updates: Partial<Customer>) => {
      const now = new Date().toISOString();
      setCustomers((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates, updated_at: now } : c))
      );

      const client = getSupabaseClient();
      if (client) {
        client.from('customers').update(updates).eq('id', id).then();
      }

      addToast('info', 'Customer Profile Updated', 'Customer record updated.');
    },
    [addToast]
  );

  const addPrescription = useCallback(
    async (
      rxData: Omit<Prescription, 'id' | 'created_at' | 'updated_at' | 'rx_number' | 'status' | 'refills_used'>,
      itemsData: Omit<PrescriptionItem, 'id' | 'prescription_id'>[]
    ) => {
      const now = new Date().toISOString();
      const rxId = crypto.randomUUID ? crypto.randomUUID() : 'rx-' + Date.now();
      const rxNumber = `RX-${new Date().getFullYear()}-${String(prescriptions.length + 84).padStart(4, '0')}`;

      const items: PrescriptionItem[] = itemsData.map((it, idx) => ({
        ...it,
        id: crypto.randomUUID ? crypto.randomUUID() : `rxi-${Date.now()}-${idx}`,
        prescription_id: rxId,
      }));

      const newRx: Prescription = {
        ...rxData,
        id: rxId,
        rx_number: rxNumber,
        status: 'New',
        refills_used: 0,
        items,
        created_at: now,
        updated_at: now,
      };

      setPrescriptions((prev) => [newRx, ...prev]);

      const client = getSupabaseClient();
      if (client) {
        const { items: _, ...rxRow } = newRx;
        client.from('prescriptions').insert(rxRow).then();
        client.from('prescription_items').insert(items).then();
      }

      addAuditLog({
        entity_type: 'Prescription',
        entity_id: rxNumber,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: 'Staff Pharmacist',
        description: `Recorded Prescription ${rxNumber} for ${rxData.customer_name || 'Customer'} by ${rxData.doctor_name}`,
      });

      addToast('success', 'Prescription Saved', `Prescription ${rxNumber} digitized.`);
      return newRx;
    },
    [prescriptions.length, addAuditLog, addToast]
  );

  const updatePrescriptionStatus = useCallback(
    async (id: string, status: Prescription['status']) => {
      const now = new Date().toISOString();
      setPrescriptions((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, updated_at: now } : r))
      );

      const client = getSupabaseClient();
      if (client) {
        client.from('prescriptions').update({ status, updated_at: now }).eq('id', id).then();
      }
    },
    []
  );

  const addToCart = useCallback(
    (medicine: Medicine, preferredBatchId?: string, quantity = 1) => {
      const availableBatches = getBatchesForMedicine(medicine.id, true);
      if (availableBatches.length === 0) {
        addToast('error', 'Stock Out', `No active batches available for ${medicine.brand_name}.`);
        return;
      }

      let batchToUse = preferredBatchId
        ? availableBatches.find((b) => b.id === preferredBatchId) || availableBatches[0]
        : availableBatches[0];

      setCart((prevCart) => {
        const existingIdx = prevCart.findIndex((ci) => ci.selectedBatch.id === batchToUse.id);
        if (existingIdx >= 0) {
          const item = prevCart[existingIdx];
          const newQty = item.quantity + quantity;
          if (newQty > batchToUse.current_quantity) {
            addToast('warning', 'Batch Limit Reached', `Only ${batchToUse.current_quantity} units available in Batch ${batchToUse.batch_number}.`);
            return prevCart;
          }
          const updatedItem: CartItem = {
            ...item,
            quantity: newQty,
            total: Number((newQty * item.unit_price * (1 - item.discount_percent / 100)).toFixed(2)),
          };
          const copy = [...prevCart];
          copy[existingIdx] = updatedItem;
          return copy;
        } else {
          if (quantity > batchToUse.current_quantity) {
            addToast('warning', 'Batch Limit Exceeded', `Cannot add more than ${batchToUse.current_quantity} units.`);
            return prevCart;
          }
          const newItem: CartItem = {
            medicine,
            selectedBatch: batchToUse,
            quantity,
            unit_price: batchToUse.selling_price || medicine.unit_selling_price,
            mrp: medicine.mrp,
            discount_percent: 0,
            tax_percent: 5,
            total: Number((quantity * (batchToUse.selling_price || medicine.unit_selling_price)).toFixed(2)),
          };
          return [...prevCart, newItem];
        }
      });

      addToast('info', 'Cart Updated', `Added ${medicine.brand_name} (Batch: ${batchToUse.batch_number}).`);
    },
    [getBatchesForMedicine, addToast]
  );

  const updateCartItemQuantity = useCallback(
    (batchId: string, delta: number) => {
      setCart((prevCart) => {
        return prevCart
          .map((item) => {
            if (item.selectedBatch.id === batchId) {
              const newQty = item.quantity + delta;
              if (newQty <= 0) return null;
              if (newQty > item.selectedBatch.current_quantity) {
                addToast('warning', 'Batch Limit', `Maximum available is ${item.selectedBatch.current_quantity}.`);
                return item;
              }
              return {
                ...item,
                quantity: newQty,
                total: Number((newQty * item.unit_price * (1 - item.discount_percent / 100)).toFixed(2)),
              };
            }
            return item;
          })
          .filter(Boolean) as CartItem[];
      });
    },
    [addToast]
  );

  const setCartItemQuantity = useCallback(
    (batchId: string, qty: number) => {
      if (qty <= 0) {
        removeFromCart(batchId);
        return;
      }
      setCart((prevCart) => {
        return prevCart.map((item) => {
          if (item.selectedBatch.id === batchId) {
            const safeQty = Math.min(qty, item.selectedBatch.current_quantity);
            if (qty > item.selectedBatch.current_quantity) {
              addToast('warning', 'Batch Limit', `Maximum stock in this batch is ${item.selectedBatch.current_quantity}.`);
            }
            return {
              ...item,
              quantity: safeQty,
              total: Number((safeQty * item.unit_price * (1 - item.discount_percent / 100)).toFixed(2)),
            };
          }
          return item;
        });
      });
    },
    [addToast]
  );

  const setCartItemDiscount = useCallback((batchId: string, discountPercent: number) => {
    setCart((prev) =>
      prev.map((item) => {
        if (item.selectedBatch.id === batchId) {
          const discount = Math.min(Math.max(discountPercent, 0), 100);
          return {
            ...item,
            discount_percent: discount,
            total: Number((item.quantity * item.unit_price * (1 - discount / 100)).toFixed(2)),
          };
        }
        return item;
      })
    );
  }, []);

  const removeFromCart = useCallback((batchId: string) => {
    setCart((prev) => prev.filter((item) => item.selectedBatch.id !== batchId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartCustomer(null);
    setAttachedPrescription(null);
  }, []);

  const loadPrescriptionToCart = useCallback(
    (prescription: Prescription) => {
      const cust = customers.find((c) => c.id === prescription.customer_id);
      if (cust) {
        setCartCustomer(cust);
      }
      setAttachedPrescription(prescription);

      prescription.items.forEach((item) => {
        const remainingToDispense = item.prescribed_quantity - (item.dispensed_quantity || 0);
        if (remainingToDispense <= 0) return;

        const med = medicines.find(
          (m) =>
            m.id === item.medicine_id ||
            m.brand_name.toLowerCase().includes(item.medicine_name.toLowerCase()) ||
            item.medicine_name.toLowerCase().includes(m.brand_name.toLowerCase())
        );

        if (med) {
          addToCart(med, undefined, remainingToDispense);
        }
      });

      addToast(
        'success',
        'Prescription Loaded to POS',
        `Prescription ${prescription.rx_number} mapped to POS checkout.`
      );
    },
    [customers, medicines, addToCart, addToast]
  );

  const completeSale = useCallback(
    async (saleData: {
      paymentMethod: Sale['payment_method'];
      discountPercent: number;
      amountPaid: number;
      notes?: string;
    }): Promise<Sale> => {
      if (cart.length === 0) {
        throw new Error('Cart is empty.');
      }

      const now = new Date().toISOString();
      const saleId = crypto.randomUUID ? crypto.randomUUID() : 'sale-' + Date.now();
      const invoiceNumber = `INV-${new Date().getFullYear()}-${String(sales.length + 1052).padStart(4, '0')}`;

      const subtotal = Number(cart.reduce((sum, item) => sum + item.quantity * item.unit_price, 0).toFixed(2));
      const itemDiscounts = Number(
        cart.reduce((sum, item) => sum + (item.quantity * item.unit_price * item.discount_percent) / 100, 0).toFixed(2)
      );
      const overallDiscount = Number(((subtotal - itemDiscounts) * (saleData.discountPercent / 100)).toFixed(2));
      const totalDiscount = Number((itemDiscounts + overallDiscount).toFixed(2));
      const taxable = subtotal - totalDiscount;
      const taxAmount = Number((taxable * 0.05).toFixed(2));
      const totalAmount = Number((taxable + taxAmount).toFixed(2));
      const changeAmount = Number(Math.max(0, saleData.amountPaid - totalAmount).toFixed(2));

      const saleItems: SaleItem[] = cart.map((ci, idx) => ({
        id: crypto.randomUUID ? crypto.randomUUID() : `si-${Date.now()}-${idx}`,
        sale_id: saleId,
        medicine_id: ci.medicine.id,
        batch_id: ci.selectedBatch.id,
        medicine_name: ci.medicine.brand_name,
        batch_number: ci.selectedBatch.batch_number,
        expiry_date: ci.selectedBatch.expiry_date,
        quantity: ci.quantity,
        unit_price: ci.unit_price,
        mrp: ci.mrp,
        discount_amount: Number(((ci.quantity * ci.unit_price * ci.discount_percent) / 100).toFixed(2)),
        tax_amount: Number(((ci.total * 0.05) / 1.05).toFixed(2)),
        total_price: ci.total,
      }));

      const newSale: Sale = {
        id: saleId,
        invoice_number: invoiceNumber,
        customer_id: cartCustomer?.id,
        customer_name: cartCustomer?.name || 'Walk-in Customer',
        customer_phone: cartCustomer?.phone,
        prescription_id: attachedPrescription?.id,
        doctor_name: attachedPrescription?.doctor_name,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: totalDiscount,
        discount_percent: saleData.discountPercent,
        total_amount: totalAmount,
        paid_amount: saleData.amountPaid,
        change_amount: changeAmount,
        payment_method: saleData.paymentMethod,
        payment_status: 'Paid',
        cashier_name: 'Lead Pharmacist',
        status: 'Completed',
        notes: saleData.notes,
        items: saleItems,
        created_at: now,
        updated_at: now,
      };

      const movementsToAdd: StockMovement[] = [];
      setBatches((prevBatches) => {
        return prevBatches.map((batch) => {
          const cartItem = cart.find((ci) => ci.selectedBatch.id === batch.id);
          if (cartItem) {
            const newQty = Math.max(0, batch.current_quantity - cartItem.quantity);
            const med = medicines.find((m) => m.id === batch.medicine_id);
            const prevMedStock = med ? med.total_stock : 0;

            movementsToAdd.push({
              id: crypto.randomUUID ? crypto.randomUUID() : 'sm-' + Date.now() + Math.random(),
              medicine_id: batch.medicine_id,
              medicine_name: cartItem.medicine.brand_name,
              batch_id: batch.id,
              batch_number: batch.batch_number,
              movement_type: 'SALE_DISPENSE',
              reference_type: 'SaleInvoice',
              reference_id: invoiceNumber,
              previous_stock: prevMedStock,
              quantity_delta: -cartItem.quantity,
              new_stock: Math.max(0, prevMedStock - cartItem.quantity),
              performed_by: 'Lead Pharmacist',
              reason: `Sale ${invoiceNumber}`,
              created_at: now,
            });

            return {
              ...batch,
              current_quantity: newQty,
              status: newQty === 0 ? 'Depleted' : batch.status,
              updated_at: now,
            };
          }
          return batch;
        });
      });

      setStockMovements((prev) => [...movementsToAdd, ...prev]);
      setSales((prev) => [newSale, ...prev]);

      if (cartCustomer) {
        setCustomers((prev) =>
          prev.map((c) => {
            if (c.id === cartCustomer.id) {
              const spent = Number((c.total_spent + totalAmount).toFixed(2));
              const orders = c.total_orders + 1;
              const points = c.loyalty_points + Math.floor(totalAmount);
              return { ...c, total_spent: spent, total_orders: orders, loyalty_points: points, updated_at: now };
            }
            return c;
          })
        );
      }

      if (attachedPrescription) {
        setPrescriptions((prev) =>
          prev.map((rx) => {
            if (rx.id === attachedPrescription.id) {
              const updatedItems = rx.items.map((rxi) => {
                const soldItem = cart.find(
                  (ci) => ci.medicine.id === rxi.medicine_id || ci.medicine.brand_name.includes(rxi.medicine_name)
                );
                if (soldItem) {
                  return { ...rxi, dispensed_quantity: (rxi.dispensed_quantity || 0) + soldItem.quantity };
                }
                return rxi;
              });

              const allFullyDispensed = updatedItems.every((it) => it.dispensed_quantity >= it.prescribed_quantity);
              return {
                ...rx,
                status: allFullyDispensed ? 'Dispensed' : 'Partially Dispensed',
                refills_used: rx.refills_used + 1,
                items: updatedItems,
                updated_at: now,
              };
            }
            return rx;
          })
        );
      }

      const client = getSupabaseClient();
      if (client) {
        const { items: _, ...saleRow } = newSale;
        client.from('sales').insert(saleRow).then();
        client.from('sale_items').insert(saleItems).then();
        client.from('stock_movements').insert(movementsToAdd).then();
      }

      addAuditLog({
        entity_type: 'Sale',
        entity_id: invoiceNumber,
        action: 'DISPENSE',
        severity: 'INFO',
        performed_by: 'Lead Pharmacist',
        description: `Completed sale ${invoiceNumber} for $${totalAmount.toFixed(2)} (${newSale.customer_name}, Payment: ${newSale.payment_method})`,
      });

      addToast('success', 'Sale Completed!', `Invoice ${invoiceNumber} generated.`);
      clearCart();
      return newSale;
    },
    [cart, attachedPrescription, sales.length, cartCustomer, medicines, addAuditLog, addToast, clearCart]
  );

  // ---------------------------------------------------------------------------
  // PATIENT PORTAL & ONLINE MEDICINE PURCHASE METHODS
  // ---------------------------------------------------------------------------

  const addToPatientCart = useCallback(
    (medicine: Medicine, quantity: number = 1) => {
      if (medicine.total_stock <= 0) {
        addToast('error', 'Out of Stock', `${medicine.brand_name} is currently out of stock.`);
        return;
      }
      setPatientCart((prev) => {
        const existing = prev.find((item) => item.medicine.id === medicine.id);
        if (existing) {
          const newQty = existing.quantity + quantity;
          if (newQty > medicine.total_stock) {
            addToast('warning', 'Stock Limit', `Only ${medicine.total_stock} units available.`);
            return prev;
          }
          addToast('success', 'Cart Updated', `Updated ${medicine.brand_name} quantity to ${newQty}.`);
          return prev.map((item) =>
            item.medicine.id === medicine.id
              ? { ...item, quantity: newQty, total: Number((newQty * item.unit_price).toFixed(2)) }
              : item
          );
        } else {
          const qty = Math.min(quantity, medicine.total_stock);
          addToast('success', 'Added to Cart', `${medicine.brand_name} added to your basket.`);
          return [
            ...prev,
            {
              medicine,
              quantity: qty,
              unit_price: medicine.unit_selling_price,
              mrp: medicine.mrp,
              total: Number((qty * medicine.unit_selling_price).toFixed(2)),
            },
          ];
        }
      });
    },
    [addToast]
  );

  const updatePatientCartQuantity = useCallback(
    (medicineId: string, delta: number) => {
      setPatientCart((prev) => {
        return prev
          .map((item) => {
            if (item.medicine.id === medicineId) {
              const newQty = item.quantity + delta;
              if (newQty <= 0) return null;
              if (newQty > item.medicine.total_stock) {
                addToast('warning', 'Stock Limit', `Maximum available is ${item.medicine.total_stock}.`);
                return item;
              }
              return {
                ...item,
                quantity: newQty,
                total: Number((newQty * item.unit_price).toFixed(2)),
              };
            }
            return item;
          })
          .filter(Boolean) as PatientCartItem[];
      });
    },
    [addToast]
  );

  const setPatientCartQuantity = useCallback(
    (medicineId: string, quantity: number) => {
      if (quantity <= 0) {
        setPatientCart((prev) => prev.filter((i) => i.medicine.id !== medicineId));
        return;
      }
      setPatientCart((prev) =>
        prev.map((item) => {
          if (item.medicine.id === medicineId) {
            const safeQty = Math.min(quantity, item.medicine.total_stock);
            return {
              ...item,
              quantity: safeQty,
              total: Number((safeQty * item.unit_price).toFixed(2)),
            };
          }
          return item;
        })
      );
    },
    []
  );

  const removeFromPatientCart = useCallback((medicineId: string) => {
    setPatientCart((prev) => prev.filter((item) => item.medicine.id !== medicineId));
  }, []);

  const clearPatientCart = useCallback(() => {
    setPatientCart([]);
  }, []);

  const placeOnlineOrder = useCallback(
    async (orderData: {
      deliveryAddress: DeliveryAddress;
      paymentMethod: OnlineOrder['payment_method'];
      prescriptionId?: string;
      uploadedRxUrl?: string;
      uploadedRxNotes?: string;
    }): Promise<OnlineOrder> => {
      if (patientCart.length === 0) {
        throw new Error('Your cart is empty.');
      }
      const patient = activePatient || customers[0];
      const now = new Date().toISOString();
      const orderId = crypto.randomUUID ? crypto.randomUUID() : 'ord-' + Date.now();
      const orderNumber = `ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const subtotal = Number(patientCart.reduce((sum, item) => sum + item.quantity * item.unit_price, 0).toFixed(2));
      const taxAmount = Number((subtotal * 0.05).toFixed(2));
      const deliveryFee = subtotal >= 500 ? 0 : 40;
      const discountAmount = subtotal > 1000 ? 50 : 0;
      const totalAmount = Number((subtotal + taxAmount + deliveryFee - discountAmount).toFixed(2));

      // FEFO Batch Allocation & Stock Deductions
      const orderItems: OnlineOrderItem[] = [];
      const movementsToAdd: StockMovement[] = [];

      patientCart.forEach((ci) => {
        const availableBatches = getBatchesForMedicine(ci.medicine.id, true);
        const bestBatch = availableBatches[0];

        orderItems.push({
          medicine_id: ci.medicine.id,
          medicine_name: ci.medicine.brand_name,
          dosage_form: ci.medicine.dosage_form,
          strength: ci.medicine.strength,
          quantity: ci.quantity,
          unit_price: ci.unit_price,
          mrp: ci.mrp,
          total_price: ci.total,
          prescription_required: ci.medicine.prescription_required,
          batch_number: bestBatch?.batch_number || 'LOT-AUTO-DISP',
        });
      });

      // Update batches stock via FEFO
      setBatches((prevBatches) => {
        return prevBatches.map((batch) => {
          const cartItem = patientCart.find((ci) => ci.medicine.id === batch.medicine_id);
          if (cartItem) {
            const deduct = Math.min(batch.current_quantity, cartItem.quantity);
            if (deduct > 0) {
              const med = medicines.find((m) => m.id === batch.medicine_id);
              const prevMedStock = med ? med.total_stock : 0;
              movementsToAdd.push({
                id: crypto.randomUUID ? crypto.randomUUID() : 'sm-' + Date.now() + Math.random(),
                medicine_id: batch.medicine_id,
                medicine_name: cartItem.medicine.brand_name,
                batch_id: batch.id,
                batch_number: batch.batch_number,
                movement_type: 'SALE_DISPENSE',
                reference_type: 'SaleInvoice',
                reference_id: orderNumber,
                previous_stock: prevMedStock,
                quantity_delta: -deduct,
                new_stock: Math.max(0, prevMedStock - deduct),
                performed_by: 'Online Patient Portal Auto-FEFO',
                reason: `Online Order ${orderNumber} for patient ${patient.name}`,
                created_at: now,
              });
              return {
                ...batch,
                current_quantity: batch.current_quantity - deduct,
                status: (batch.current_quantity - deduct === 0 ? 'Depleted' : batch.status) as BatchStatus,
                updated_at: now,
              };
            }
          }
          return batch;
        });
      });

      if (movementsToAdd.length > 0) {
        setStockMovements((prev) => [...movementsToAdd, ...prev]);
      }

      // Record Sales row for financial tracking & tax invoice reprint
      const saleId = crypto.randomUUID ? crypto.randomUUID() : 'sale-' + Date.now();
      const newSale: Sale = {
        id: saleId,
        invoice_number: `INV-ONL-${orderNumber.substring(4)}`,
        customer_id: patient.id,
        customer_name: patient.name,
        customer_phone: patient.phone,
        prescription_id: orderData.prescriptionId,
        doctor_name: orderData.prescriptionId ? prescriptions.find((p) => p.id === orderData.prescriptionId)?.doctor_name : undefined,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: discountAmount,
        discount_percent: discountAmount > 0 ? 5 : 0,
        total_amount: totalAmount,
        paid_amount: orderData.paymentMethod === 'COD' ? 0 : totalAmount,
        change_amount: 0,
        payment_method: (orderData.paymentMethod === 'COD' ? 'Cash' : orderData.paymentMethod) as PaymentMethod,
        payment_status: orderData.paymentMethod === 'COD' ? 'Pending' : 'Paid',
        cashier_name: 'Online Patient Store',
        status: 'Completed',
        notes: `Online delivery to ${orderData.deliveryAddress.city} (${orderData.deliveryAddress.pincode})`,
        items: orderItems.map((oi, idx) => ({
          id: `si-onl-${Date.now()}-${idx}`,
          sale_id: saleId,
          medicine_id: oi.medicine_id,
          batch_id: batches.find((b) => b.medicine_id === oi.medicine_id)?.id || 'batch-auto',
          medicine_name: oi.medicine_name,
          batch_number: oi.batch_number || 'LOT-AUTO',
          expiry_date: '2027-12-31',
          quantity: oi.quantity,
          unit_price: oi.unit_price,
          mrp: oi.mrp,
          discount_amount: 0,
          tax_amount: Number(((oi.total_price * 0.05) / 1.05).toFixed(2)),
          total_price: oi.total_price,
        })),
        created_at: now,
        updated_at: now,
      };

      setSales((prev) => [newSale, ...prev]);

      const initialTracking: TrackingStep[] = [
        {
          status: 'Order Placed',
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          description: `Order received with ${orderData.paymentMethod} payment.`,
          completed: true,
        },
        {
          status: 'Prescription Verified',
          timestamp: 'In Review',
          description: orderData.prescriptionId || orderData.uploadedRxUrl
            ? 'Prescription linked and undergoing pharmacist clinical sign-off.'
            : 'OTC verification automated.',
          completed: !orderData.prescriptionId && !orderData.uploadedRxUrl,
        },
        {
          status: 'Dispensing & Packed',
          timestamp: 'Pending',
          description: 'Medicines verified against FEFO lots and cold-chain sealed.',
          completed: false,
        },
        {
          status: 'Out for Delivery',
          timestamp: 'Scheduled',
          description: 'Assigned to nearest local pharmacy rider.',
          completed: false,
        },
        {
          status: 'Delivered',
          timestamp: 'Expected in 2 hours',
          description: 'Doorstep contactless delivery.',
          completed: false,
        },
      ];

      const newOrder: OnlineOrder = {
        id: orderId,
        order_number: orderNumber,
        customer_id: patient.id,
        customer_name: patient.name,
        customer_phone: patient.phone,
        prescription_id: orderData.prescriptionId,
        uploaded_rx_url: orderData.uploadedRxUrl,
        uploaded_rx_notes: orderData.uploadedRxNotes,
        items: orderItems,
        subtotal,
        tax_amount: taxAmount,
        delivery_fee: deliveryFee,
        discount_amount: discountAmount,
        total_amount: totalAmount,
        payment_method: orderData.paymentMethod,
        payment_status: orderData.paymentMethod === 'COD' ? 'Pending' : 'Paid',
        delivery_status: 'Order Placed',
        delivery_address: orderData.deliveryAddress,
        estimated_delivery: 'Today within 2-3 hours (Express Courier)',
        tracking_history: initialTracking,
        created_at: now,
        updated_at: now,
      };

      setOnlineOrders((prev) => [newOrder, ...prev]);

      // Update customer total spend
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === patient.id
            ? {
                ...c,
                total_spent: Number((c.total_spent + totalAmount).toFixed(2)),
                total_orders: c.total_orders + 1,
                loyalty_points: c.loyalty_points + Math.floor(totalAmount / 10),
                updated_at: now,
              }
            : c
        )
      );

      addAuditLog({
        entity_type: 'Sale',
        entity_id: orderNumber,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: patient.name,
        description: `Placed online medicine order ${orderNumber} for ₹${totalAmount.toFixed(2)} (${orderItems.length} items, ${orderData.paymentMethod}).`,
      });

      addToast('success', 'Order Placed Successfully!', `Order ${orderNumber} is confirmed! Tracking active.`);
      clearPatientCart();
      return newOrder;
    },
    [patientCart, activePatient, customers, getBatchesForMedicine, medicines, batches, prescriptions, addAuditLog, addToast, clearPatientCart]
  );

  const updateOnlineOrderStatus = useCallback(
    async (orderId: string, status: OnlineOrderStatus, description?: string) => {
      const now = new Date().toISOString();
      const timeStr = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

      setOnlineOrders((prev) =>
        prev.map((ord) => {
          if (ord.id === orderId) {
            const updatedTracking = ord.tracking_history.map((step) => {
              if (step.status === status) {
                return { ...step, completed: true, timestamp: timeStr, description: description || step.description };
              }
              return step;
            });

            return {
              ...ord,
              delivery_status: status,
              payment_status: status === 'Delivered' ? 'Paid' : ord.payment_status,
              tracking_history: updatedTracking,
              updated_at: now,
            };
          }
          return ord;
        })
      );

      addToast('info', 'Order Status Updated', `Order marked as "${status}".`);
    },
    [addToast]
  );

  const uploadPatientPrescription = useCallback(
    async (data: {
      doctorName: string;
      doctorLicenseNo?: string;
      clinicName?: string;
      diagnosis?: string;
      fileName?: string;
      fileUrl?: string;
      notes?: string;
      items: {
        medicineName: string;
        dosage: string;
        frequency: string;
        duration: string;
        quantity: number;
        instructions?: string;
      }[];
    }): Promise<Prescription> => {
      const patient = activePatient || customers[0];
      const now = new Date().toISOString();
      const rxId = crypto.randomUUID ? crypto.randomUUID() : 'rx-' + Date.now();
      const rxNumber = `RX-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const validUntil = new Date();
      validUntil.setMonth(validUntil.getMonth() + 6);

      const newRx: Prescription = {
        id: rxId,
        rx_number: rxNumber,
        customer_id: patient.id,
        customer_name: patient.name,
        doctor_name: data.doctorName,
        doctor_license_no: data.doctorLicenseNo || 'MCI-REG-VERIFY',
        clinic_hospital_name: data.clinicName || 'Online Prescription Upload',
        issue_date: now.slice(0, 10),
        valid_until: validUntil.toISOString().slice(0, 10),
        diagnosis: data.diagnosis || 'Self-Uploaded Prescription',
        file_url: data.fileUrl,
        file_name: data.fileName || 'Prescription_Slip.pdf',
        status: 'New',
        refills_allowed: 3,
        refills_used: 0,
        notes: data.notes || 'Patient uploaded via Shivani Medical Store Online Portal',
        items: data.items.map((it, idx) => ({
          id: `rxi-${Date.now()}-${idx}`,
          prescription_id: rxId,
          medicine_name: it.medicineName,
          dosage: it.dosage,
          frequency: it.frequency,
          duration: it.duration,
          prescribed_quantity: it.quantity,
          dispensed_quantity: 0,
          instructions: it.instructions,
        })),
        created_at: now,
        updated_at: now,
      };

      setPrescriptions((prev) => [newRx, ...prev]);

      addAuditLog({
        entity_type: 'Prescription',
        entity_id: rxNumber,
        action: 'CREATE',
        severity: 'INFO',
        performed_by: patient.name,
        description: `Patient uploaded new prescription ${rxNumber} from Dr. ${data.doctorName}`,
      });

      addToast('success', 'Prescription Uploaded', `Prescription ${rxNumber} registered for verification.`);
      return newRx;
    },
    [activePatient, customers, addAuditLog, addToast]
  );

  const requestRefillForPrescription = useCallback(
    async (prescriptionId: string) => {
      const rx = prescriptions.find((p) => p.id === prescriptionId);
      if (!rx) return;

      if (rx.refills_used >= rx.refills_allowed) {
        addToast('error', 'No Refills Left', 'All authorized refills have been dispensed. Please consult your physician.');
        return;
      }

      let itemsAdded = 0;
      rx.items.forEach((item) => {
        const med = medicines.find(
          (m) =>
            m.brand_name.toLowerCase().includes(item.medicine_name.toLowerCase()) ||
            item.medicine_name.toLowerCase().includes(m.brand_name.toLowerCase())
        );
        if (med) {
          addToPatientCart(med, item.prescribed_quantity);
          itemsAdded++;
        }
      });

      addToast('success', 'Refill Added to Basket', `Loaded ${itemsAdded} medicines from Rx ${rx.rx_number} into your cart.`);
    },
    [prescriptions, medicines, addToPatientCart, addToast]
  );

  const stats = useMemo(() => {
    const totalRevenue = sales.reduce((sum, s) => sum + s.total_amount, 0);
    const today = new Date().toISOString().slice(0, 10);
    const todaySales = sales
      .filter((s) => s.created_at.slice(0, 10) === today)
      .reduce((sum, s) => sum + s.total_amount, 0);

    const totalMeds = medicines.length;
    const lowStockCount = medicines.filter((m) => m.total_stock <= m.reorder_level).length;

    const in60Days = new Date();
    in60Days.setDate(in60Days.getDate() + 60);
    const expiringBatchesCount = batches.filter((b) => {
      if (b.status === 'Depleted' || b.status === 'Quarantined') return false;
      return new Date(b.expiry_date) <= in60Days;
    }).length;

    const pendingOrdersCount = purchaseOrders.filter((po) => po.status === 'Draft' || po.status === 'Submitted' || po.status === 'Approved').length;
    const activePrescriptionsCount = prescriptions.filter((rx) => rx.status === 'New' || rx.status === 'Partially Dispensed').length;

    const inventoryTotalValue = batches
      .filter((b) => b.status === 'Active' || b.status === 'Expiring Soon')
      .reduce((sum, b) => sum + b.current_quantity * b.purchase_cost, 0);

    return {
      totalRevenue,
      todaySales,
      totalMedicines: totalMeds,
      lowStockCount,
      expiringBatchesCount,
      pendingOrdersCount,
      activePrescriptionsCount,
      inventoryTotalValue,
    };
  }, [sales, medicines, batches, purchaseOrders, prescriptions]);

  const staffLogin = useCallback((pinOrPass: string): boolean => {
    const clean = pinOrPass.trim().toLowerCase();
    if (clean === '1234' || clean === 'admin' || clean === 'pharmacy') {
      setUserRole('staff');
      setPortalMode('staff');
      addToast('success', 'Staff Access Granted', 'Authenticated as Dr. Julian Thorne (Head Pharmacist)');
      return true;
    } else {
      addToast('error', 'Authentication Failed', 'Invalid Staff PIN. Use PIN: 1234');
      return false;
    }
  }, [setUserRole, addToast]);

  const staffLogout = useCallback(() => {
    setUserRole('patient');
    setPortalMode('patient');
    addToast('info', 'Switched to Patient View', 'Staff OS locked. You are now browsing in Patient Mode.');
  }, [setUserRole, addToast]);

  return (
    <PharmacyContext.Provider
      value={{
        supabaseConfig,
        updateSupabaseConfig,
        isSyncing,
        syncWithSupabase,
        toasts,
        addToast,
        removeToast,
        medicines,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        batches,
        addBatch,
        updateBatch,
        getBatchesForMedicine,
        getExpiringBatches,
        quarantineBatch,
        suppliers,
        addSupplier,
        updateSupplier,
        purchaseOrders,
        createPurchaseOrder,
        updatePOStatus,
        receiveGoodsForPO,
        customers,
        addCustomer,
        updateCustomer,
        prescriptions,
        addPrescription,
        updatePrescriptionStatus,
        loadPrescriptionToCart,
        sales,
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
        auditLogs,
        stockMovements,
        addAuditLog,
        userRole,
        setUserRole,
        staffLogin,
        staffLogout,
        portalMode,
        setPortalMode,
        activePatientId,
        setActivePatientId,
        activePatient,
        onlineOrders,
        patientCart,
        addToPatientCart,
        updatePatientCartQuantity,
        setPatientCartQuantity,
        removeFromPatientCart,
        clearPatientCart,
        placeOnlineOrder,
        updateOnlineOrderStatus,
        uploadPatientPrescription,
        requestRefillForPrescription,
        stats,
      }}
    >
      {children}
    </PharmacyContext.Provider>
  );
};

export const usePharmacy = () => {
  const context = useContext(PharmacyContext);
  if (!context) {
    throw new Error('usePharmacy must be used within a PharmacyProvider');
  }
  return context;
};
