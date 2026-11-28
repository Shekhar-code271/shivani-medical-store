export type MedicineCategory =
  | 'Antibiotic'
  | 'Analgesic'
  | 'Antipyretic'
  | 'Cardiovascular'
  | 'Antidiabetic'
  | 'Respiratory'
  | 'Gastrointestinal'
  | 'Dermatology'
  | 'Vitamins & Supplements'
  | 'Neurology'
  | 'Ophthalmology'
  | 'Other';

export type DosageForm =
  | 'Tablet'
  | 'Capsule'
  | 'Syrup'
  | 'Injection'
  | 'Ointment'
  | 'Inhaler'
  | 'Drops'
  | 'Powder'
  | 'Suppository';

export type UnitOfMeasure =
  | 'Strip'
  | 'Bottle'
  | 'Box'
  | 'Vial'
  | 'Ampoule'
  | 'Tube'
  | 'Sachet'
  | 'Unit';

export type BatchStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Depleted' | 'Quarantined';

export type POStatus = 'Draft' | 'Submitted' | 'Approved' | 'Partially Received' | 'Received' | 'Cancelled';

export type PaymentStatus = 'Pending' | 'Partial' | 'Paid' | 'Refunded';

export type PaymentMethod = 'Cash' | 'Card' | 'UPI' | 'Net Banking' | 'Split';

export type PrescriptionStatus = 'New' | 'Partially Dispensed' | 'Dispensed' | 'Expired' | 'Cancelled';

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'STATUS_CHANGE'
  | 'DISPENSE'
  | 'RECEIVE_STOCK'
  | 'STOCK_ADJUSTMENT'
  | 'EXPIRY_DISPOSAL'
  | 'LOGIN';

export type AuditSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export interface Medicine {
  id: string;
  sku: string;
  barcode?: string;
  brand_name: string;
  generic_name: string;
  category: MedicineCategory;
  dosage_form: DosageForm;
  strength: string;
  route: string;
  manufacturer: string;
  uom: UnitOfMeasure;
  units_per_pack: number;
  unit_cost_price: number;
  unit_selling_price: number;
  mrp: number;
  prescription_required: boolean;
  storage_condition: string;
  reorder_level: number;
  max_stock_level: number;
  total_stock: number;
  description?: string;
  side_effects?: string;
  contraindications?: string;
  status: 'Active' | 'Discontinued' | 'Out of Stock';
  created_at: string;
  updated_at: string;
}

export interface MedicineBatch {
  id: string;
  medicine_id: string;
  batch_number: string;
  mfg_date: string;
  expiry_date: string;
  initial_quantity: number;
  current_quantity: number;
  purchase_cost: number;
  selling_price: number;
  storage_location: string;
  supplier_id?: string;
  status: BatchStatus;
  created_at: string;
  updated_at: string;
  // joined/virtual fields
  medicine?: Medicine;
  days_to_expiry?: number;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contact_person: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  tax_id: string;
  drug_license_no: string;
  payment_terms: string;
  lead_time_days: number;
  rating: number;
  bank_name?: string;
  bank_account?: string;
  status: 'Active' | 'Inactive';
  created_at: string;
  updated_at: string;
}

export interface PurchaseOrderItem {
  id: string;
  po_id: string;
  medicine_id: string;
  medicine_name?: string;
  quantity_ordered: number;
  quantity_received: number;
  unit_cost: number;
  tax_percent: number;
  line_total: number;
  created_at?: string;
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  supplier_id: string;
  supplier_name?: string;
  order_date: string;
  expected_delivery_date: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  total_amount: number;
  status: POStatus;
  payment_status: PaymentStatus;
  notes?: string;
  created_by: string;
  items: PurchaseOrderItem[];
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  abha_id?: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  blood_group: string;
  allergies?: string;
  chronic_diseases?: string;
  address: string;
  emergency_contact?: string;
  total_spent: number;
  total_orders: number;
  loyalty_points: number;
  status: 'Active' | 'Inactive';
  created_at: string;
  updated_at: string;
}

export interface PrescriptionItem {
  id: string;
  prescription_id: string;
  medicine_id?: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  prescribed_quantity: number;
  dispensed_quantity: number;
  instructions?: string;
}

export interface Prescription {
  id: string;
  rx_number: string;
  customer_id: string;
  customer_name?: string;
  doctor_name: string;
  doctor_license_no?: string;
  clinic_hospital_name?: string;
  issue_date: string;
  valid_until: string;
  diagnosis?: string;
  file_url?: string;
  file_name?: string;
  status: PrescriptionStatus;
  refills_allowed: number;
  refills_used: number;
  notes?: string;
  items: PrescriptionItem[];
  created_at: string;
  updated_at: string;
}

export interface SaleItem {
  id: string;
  sale_id: string;
  medicine_id: string;
  batch_id: string;
  medicine_name: string;
  batch_number: string;
  expiry_date: string;
  quantity: number;
  unit_price: number;
  mrp: number;
  discount_amount: number;
  tax_amount: number;
  total_price: number;
}

export interface Sale {
  id: string;
  invoice_number: string;
  customer_id?: string;
  customer_name: string;
  customer_phone?: string;
  prescription_id?: string;
  doctor_name?: string;
  subtotal: number;
  tax_amount: number;
  discount_amount: number;
  discount_percent: number;
  total_amount: number;
  paid_amount: number;
  change_amount: number;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  cashier_name: string;
  status: 'Completed' | 'Refunded' | 'Cancelled';
  notes?: string;
  items: SaleItem[];
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  medicine: Medicine;
  selectedBatch: MedicineBatch;
  quantity: number;
  unit_price: number;
  mrp: number;
  discount_percent: number;
  tax_percent: number;
  total: number;
}

export interface AuditLog {
  id: string;
  entity_type: 'Medicine' | 'Batch' | 'PurchaseOrder' | 'Sale' | 'Prescription' | 'Customer' | 'Inventory';
  entity_id: string;
  action: AuditAction;
  severity: AuditSeverity;
  performed_by: string;
  old_values?: any;
  new_values?: any;
  description: string;
  ip_address?: string;
  created_at: string;
}

export interface StockMovement {
  id: string;
  medicine_id: string;
  batch_id?: string;
  medicine_name?: string;
  batch_number?: string;
  movement_type:
    | 'PURCHASE_RECEIPT'
    | 'SALE_DISPENSE'
    | 'SALE_RETURN'
    | 'DAMAGE_DISPOSAL'
    | 'EXPIRED_REMOVAL'
    | 'AUDIT_CORRECTION';
  reference_type: 'PurchaseOrder' | 'SaleInvoice' | 'Prescription' | 'ManualAudit';
  reference_id: string;
  previous_stock: number;
  quantity_delta: number;
  new_stock: number;
  performed_by: string;
  reason?: string;
  created_at: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  lastChecked?: string;
  autoSync: boolean;
}

// -----------------------------------------------------------------------------
// PATIENT PORTAL & ONLINE ORDERING TYPES
// -----------------------------------------------------------------------------

export type UserRole = 'patient' | 'staff';

export type PortalMode = 'staff' | 'patient' | 'pharmacy';

export type OnlineOrderStatus =
  | 'Order Placed'
  | 'Prescription Verified'
  | 'Dispensing & Packed'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface DeliveryAddress {
  recipient_name: string;
  phone: string;
  street_address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  address_type: 'Home' | 'Work' | 'Other';
}

export interface OnlineOrderItem {
  medicine_id: string;
  medicine_name: string;
  dosage_form: string;
  strength: string;
  quantity: number;
  unit_price: number;
  mrp: number;
  total_price: number;
  prescription_required: boolean;
  batch_number?: string;
}

export interface TrackingStep {
  status: OnlineOrderStatus;
  timestamp: string;
  description: string;
  completed: boolean;
}

export interface OnlineOrder {
  id: string;
  order_number: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  prescription_id?: string;
  uploaded_rx_url?: string;
  uploaded_rx_notes?: string;
  items: OnlineOrderItem[];
  subtotal: number;
  tax_amount: number;
  delivery_fee: number;
  discount_amount: number;
  total_amount: number;
  payment_method: 'UPI' | 'COD' | 'Card' | 'Net Banking';
  payment_status: PaymentStatus;
  delivery_status: OnlineOrderStatus;
  delivery_address: DeliveryAddress;
  estimated_delivery: string;
  tracking_history: TrackingStep[];
  created_at: string;
  updated_at: string;
}

export interface PatientCartItem {
  medicine: Medicine;
  quantity: number;
  unit_price: number;
  mrp: number;
  total: number;
}

