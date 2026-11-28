export const SUPABASE_SCHEMA_SQL = `-- ==============================================================================
-- PHARMPULSE: ENTERPRISE PHARMACY MANAGEMENT SYSTEM (INDIA EDITION)
-- Supabase PostgreSQL Production Schema & Seed Migration (INR ₹)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Clean existing schema if re-running
DROP TABLE IF EXISTS stock_movements CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS sale_items CASCADE;
DROP TABLE IF EXISTS sales CASCADE;
DROP TABLE IF EXISTS prescription_items CASCADE;
DROP TABLE IF EXISTS prescriptions CASCADE;
DROP TABLE IF EXISTS customers CASCADE;
DROP TABLE IF EXISTS purchase_order_items CASCADE;
DROP TABLE IF EXISTS purchase_orders CASCADE;
DROP TABLE IF EXISTS suppliers CASCADE;
DROP TABLE IF EXISTS medicine_batches CASCADE;
DROP TABLE IF EXISTS medicines CASCADE;

-- ------------------------------------------------------------------------------
-- 1. MEDICINES CATALOG
-- ------------------------------------------------------------------------------
CREATE TABLE medicines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku VARCHAR(50) UNIQUE NOT NULL,
    barcode VARCHAR(100),
    brand_name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    dosage_form VARCHAR(50) NOT NULL,
    strength VARCHAR(100) NOT NULL,
    route VARCHAR(50) DEFAULT 'Oral',
    manufacturer VARCHAR(255) NOT NULL,
    uom VARCHAR(50) DEFAULT 'Strip',
    units_per_pack INTEGER DEFAULT 10,
    unit_cost_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    unit_selling_price NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    mrp NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    prescription_required BOOLEAN DEFAULT false,
    storage_condition VARCHAR(255) DEFAULT 'Store below 25°C in a dry place',
    reorder_level INTEGER NOT NULL DEFAULT 50,
    max_stock_level INTEGER DEFAULT 500,
    total_stock INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    side_effects TEXT,
    contraindications TEXT,
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_medicines_brand ON medicines(brand_name);
CREATE INDEX idx_medicines_generic ON medicines(generic_name);
CREATE INDEX idx_medicines_sku ON medicines(sku);
CREATE INDEX idx_medicines_category ON medicines(category);

-- ------------------------------------------------------------------------------
-- 2. MEDICINE BATCHES (BATCH & EXPIRY TRACKING - FEFO)
-- ------------------------------------------------------------------------------
CREATE TABLE medicine_batches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
    batch_number VARCHAR(100) NOT NULL,
    mfg_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    initial_quantity INTEGER NOT NULL,
    current_quantity INTEGER NOT NULL CHECK (current_quantity >= 0),
    purchase_cost NUMERIC(12, 2) NOT NULL,
    selling_price NUMERIC(12, 2) NOT NULL,
    storage_location VARCHAR(100) DEFAULT 'Rack A-1',
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT unique_medicine_batch UNIQUE (medicine_id, batch_number)
);

CREATE INDEX idx_batches_expiry ON medicine_batches(expiry_date);
CREATE INDEX idx_batches_medicine ON medicine_batches(medicine_id);
CREATE INDEX idx_batches_status ON medicine_batches(status);

-- ------------------------------------------------------------------------------
-- 3. SUPPLIERS (INDIAN PHARMA DISTRIBUTORS)
-- ------------------------------------------------------------------------------
CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50) NOT NULL,
    address TEXT,
    city VARCHAR(100),
    tax_id VARCHAR(100), -- GSTIN
    drug_license_no VARCHAR(100),
    payment_terms VARCHAR(100) DEFAULT 'Net 30',
    lead_time_days INTEGER DEFAULT 3,
    rating NUMERIC(3, 1) DEFAULT 4.5,
    bank_name VARCHAR(150),
    bank_account VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 4. PURCHASE ORDERS & ITEMS (INR ₹)
-- ------------------------------------------------------------------------------
CREATE TABLE purchase_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expected_delivery_date DATE,
    subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(50) DEFAULT 'Draft',
    payment_status VARCHAR(50) DEFAULT 'Pending',
    notes TEXT,
    created_by VARCHAR(100) DEFAULT 'Chief Pharmacist',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE purchase_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    po_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES medicines(id),
    quantity_ordered INTEGER NOT NULL CHECK (quantity_ordered > 0),
    quantity_received INTEGER NOT NULL DEFAULT 0 CHECK (quantity_received >= 0),
    unit_cost NUMERIC(12, 2) NOT NULL,
    tax_percent NUMERIC(5, 2) DEFAULT 5.00,
    line_total NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 5. CUSTOMERS / PATIENTS
-- ------------------------------------------------------------------------------
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255),
    gender VARCHAR(20),
    dob DATE,
    blood_group VARCHAR(10),
    allergies TEXT,
    chronic_diseases TEXT,
    address TEXT,
    emergency_contact VARCHAR(100),
    total_spent NUMERIC(12, 2) DEFAULT 0.00,
    total_orders INTEGER DEFAULT 0,
    loyalty_points INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_customers_phone ON customers(phone);

-- ------------------------------------------------------------------------------
-- 6. PRESCRIPTIONS & PRESCRIPTION ITEMS
-- ------------------------------------------------------------------------------
CREATE TABLE prescriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rx_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID NOT NULL REFERENCES customers(id),
    doctor_name VARCHAR(255) NOT NULL,
    doctor_license_no VARCHAR(100),
    clinic_hospital_name VARCHAR(255),
    issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
    valid_until DATE NOT NULL,
    diagnosis TEXT,
    file_url TEXT,
    file_name VARCHAR(255),
    status VARCHAR(50) DEFAULT 'New',
    refills_allowed INTEGER DEFAULT 0,
    refills_used INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE prescription_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
    medicine_id UUID REFERENCES medicines(id),
    medicine_name VARCHAR(255) NOT NULL,
    dosage VARCHAR(100) NOT NULL,
    frequency VARCHAR(50),
    duration VARCHAR(50),
    prescribed_quantity INTEGER NOT NULL,
    dispensed_quantity INTEGER NOT NULL DEFAULT 0,
    instructions TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 7. SALES (POS INVOICES) & SALE ITEMS (GST INVOICE INR ₹)
-- ------------------------------------------------------------------------------
CREATE TABLE sales (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id UUID REFERENCES customers(id),
    customer_name VARCHAR(255) NOT NULL DEFAULT 'Walk-in Customer',
    customer_phone VARCHAR(50),
    prescription_id UUID REFERENCES prescriptions(id),
    doctor_name VARCHAR(255),
    subtotal NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    discount_percent NUMERIC(5, 2) DEFAULT 0.00,
    total_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    paid_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    change_amount NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
    payment_method VARCHAR(50) NOT NULL DEFAULT 'Cash',
    payment_status VARCHAR(50) NOT NULL DEFAULT 'Paid',
    cashier_name VARCHAR(100) NOT NULL DEFAULT 'Pharmacist',
    status VARCHAR(50) DEFAULT 'Completed',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sale_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    medicine_id UUID NOT NULL REFERENCES medicines(id),
    batch_id UUID NOT NULL REFERENCES medicine_batches(id),
    medicine_name VARCHAR(255) NOT NULL,
    batch_number VARCHAR(100) NOT NULL,
    expiry_date DATE NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(12, 2) NOT NULL,
    mrp NUMERIC(12, 2) NOT NULL,
    discount_amount NUMERIC(12, 2) DEFAULT 0.00,
    tax_amount NUMERIC(12, 2) DEFAULT 0.00,
    total_price NUMERIC(12, 2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- 8. AUDIT LOGS & STOCK MOVEMENTS (COMPLIANCE LEDGER)
-- ------------------------------------------------------------------------------
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100) NOT NULL,
    action VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'INFO',
    performed_by VARCHAR(100) NOT NULL DEFAULT 'Pharmacist',
    old_values JSONB,
    new_values JSONB,
    description TEXT NOT NULL,
    ip_address VARCHAR(50) DEFAULT '127.0.0.1',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
    batch_id UUID REFERENCES medicine_batches(id) ON DELETE SET NULL,
    movement_type VARCHAR(50) NOT NULL,
    reference_type VARCHAR(50) NOT NULL,
    reference_id VARCHAR(100) NOT NULL,
    batch_number VARCHAR(100),
    previous_stock INTEGER NOT NULL,
    quantity_delta INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    performed_by VARCHAR(100) NOT NULL DEFAULT 'Pharmacist',
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ------------------------------------------------------------------------------
-- AUTOMATED STOCK SYNC TRIGGER
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_medicine_total_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        UPDATE medicines
        SET total_stock = COALESCE((
            SELECT SUM(current_quantity)
            FROM medicine_batches
            WHERE medicine_id = OLD.medicine_id
              AND status IN ('Active', 'Expiring Soon')
        ), 0),
        updated_at = NOW()
        WHERE id = OLD.medicine_id;
        RETURN OLD;
    ELSE
        UPDATE medicines
        SET total_stock = COALESCE((
            SELECT SUM(current_quantity)
            FROM medicine_batches
            WHERE medicine_id = NEW.medicine_id
              AND status IN ('Active', 'Expiring Soon')
        ), 0),
        updated_at = NOW()
        WHERE id = NEW.medicine_id;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_medicine_stock
AFTER INSERT OR UPDATE OR DELETE ON medicine_batches
FOR EACH ROW
EXECUTE FUNCTION update_medicine_total_stock();

-- ------------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE prescription_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public full access medicines" ON medicines FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access batches" ON medicine_batches FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access suppliers" ON suppliers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access po" ON purchase_orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access po_items" ON purchase_order_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access customers" ON customers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access prescriptions" ON prescriptions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access rx_items" ON prescription_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access sales" ON sales FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access sale_items" ON sale_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access audit" ON audit_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access movements" ON stock_movements FOR ALL USING (true) WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- SEED DATA (INDIAN PHARMACEUTICAL CONTEXT IN INR ₹)
-- ------------------------------------------------------------------------------

-- 1. Insert Suppliers
INSERT INTO suppliers (id, code, name, contact_person, email, phone, address, city, tax_id, drug_license_no, payment_terms, lead_time_days, rating)
VALUES
('00000000-0000-0000-0000-000000000001', 'SUP-001', 'Sun Pharma Distributors Ltd', 'Rajesh Gupta', 'orders@sunpharma-dist.com', '+91 98201 12345', 'Plot 20, MIDC Industrial Area, Andheri East', 'Mumbai, MH', '27AABCS1429B1Z1', 'MH-MZ4-192831', 'Net 30', 2, 4.8),
('00000000-0000-0000-0000-000000000002', 'SUP-002', 'Cipla Logistics India Pvt Ltd', 'Vikram Deshmukh', 'supply@cipla-logistics.in', '+91 98450 67890', '120 Hinjewadi IT Park Phase 1', 'Pune, MH', '27AAACC2034J1ZP', 'MH-PZ1-441292', 'Net 15', 3, 4.9),
('00000000-0000-0000-0000-000000000003', 'SUP-003', 'Dr. Reddy''s Wholesale Med Supply', 'Anand Kulkarni', 'contact@drreddys-wholesale.com', '+91 97110 54321', '88 Ameerpet Commercial Complex', 'Hyderabad, TS', '36AAACD1234M1ZX', 'TS-HYD-882103', 'Cash on Delivery', 1, 4.6),
('00000000-0000-0000-0000-000000000004', 'SUP-004', 'Mankind Pharma Supply Hub', 'Suresh Sharma', 'sales@mankind-hub.in', '+91 94220 98765', '770 Okhla Industrial Area Phase 3', 'New Delhi, DL', '07AAACM5678P1ZQ', 'DL-ND-332194', 'Net 45', 5, 4.3);

-- 2. Insert Medicines (INR Pricing)
INSERT INTO medicines (id, sku, barcode, brand_name, generic_name, category, dosage_form, strength, route, manufacturer, uom, units_per_pack, unit_cost_price, unit_selling_price, mrp, prescription_required, storage_condition, reorder_level, max_stock_level, total_stock, description, side_effects, contraindications, status)
VALUES
('10000000-0000-0000-0000-000000000001', 'MED-AMOX-500', '890103001201', 'Amoxil Forte', 'Amoxicillin Trihydrate', 'Antibiotic', 'Capsule', '500 mg', 'Oral', 'GlaxoSmithKline India', 'Strip', 10, 75.00, 110.00, 125.00, true, 'Store below 25°C in a dry place', 50, 500, 240, 'Broad-spectrum penicillin antibiotic used for bacterial respiratory & ENT infections.', 'Nausea, mild diarrhea, skin rash', 'Penicillin hypersensitivity, infectious mononucleosis', 'Active'),
('10000000-0000-0000-0000-000000000002', 'MED-PARA-650', '890103001202', 'Calpol T', 'Paracetamol / Acetaminophen', 'Antipyretic', 'Tablet', '650 mg', 'Oral', 'GSK Consumer Healthcare India', 'Strip', 15, 22.00, 32.00, 35.00, false, 'Store below 30°C', 80, 800, 420, 'Fast-acting antipyretic and analgesic for fever, body aches and headaches.', 'Rare: liver toxicity in excessive dosages', 'Severe hepatic impairment', 'Active'),
('10000000-0000-0000-0000-000000000003', 'MED-ATOR-20', '890103001203', 'Lipitor Gold', 'Atorvastatin Calcium', 'Cardiovascular', 'Tablet', '20 mg', 'Oral', 'Pfizer India Ltd', 'Strip', 10, 120.00, 185.00, 210.00, true, 'Store at 20°C to 25°C', 40, 400, 180, 'HMG-CoA reductase inhibitor (statin) used to lower LDL cholesterol and triglycerides.', 'Myalgia, headache, mild digestive discomfort', 'Active liver disease, pregnancy, nursing', 'Active'),
('10000000-0000-0000-0000-000000000004', 'MED-METF-500', '890103001204', 'Glucophage XR', 'Metformin Hydrochloride', 'Antidiabetic', 'Tablet', '500 mg', 'Oral', 'Merck Specialities India', 'Strip', 14, 38.00, 58.00, 65.00, true, 'Store at room temperature', 60, 600, 310, 'Biguanide oral antihyperglycemic agent for Type 2 diabetes glycemic regulation.', 'Abdominal discomfort, diarrhea, metallic taste', 'Severe renal impairment (eGFR <30), metabolic acidosis', 'Active'),
('10000000-0000-0000-0000-000000000005', 'MED-AZIT-500', '890103001205', 'Zithromax', 'Azithromycin Dihydrate', 'Antibiotic', 'Tablet', '500 mg', 'Oral', 'Pfizer India', 'Strip', 3, 140.00, 220.00, 250.00, true, 'Store below 25°C', 30, 300, 95, 'Macrolide antibiotic for upper and lower respiratory, skin, and ENT infections.', 'Nausea, vomiting, abdominal pain', 'Hypersensitivity to macrolides, hepatic impairment', 'Active'),
('10000000-0000-0000-0000-000000000006', 'MED-OMEP-20', '890103001206', 'Prilosec Extra', 'Omeprazole', 'Gastrointestinal', 'Capsule', '20 mg', 'Oral', 'AstraZeneca Pharma India', 'Strip', 14, 60.00, 95.00, 110.00, false, 'Store in original strip to protect from moisture', 50, 450, 210, 'Proton pump inhibitor (PPI) decreasing gastric acid production for GERD & peptic ulcers.', 'Headache, mild diarrhea, abdominal fullness', 'Hypersensitivity to substituted benzimidazoles', 'Active'),
('10000000-0000-0000-0000-000000000007', 'MED-CETR-10', '890103001207', 'Zyrtec Relief', 'Cetirizine Hydrochloride', 'Respiratory', 'Tablet', '10 mg', 'Oral', 'Dr. Reddy''s Laboratories', 'Strip', 10, 28.00, 45.00, 52.00, false, 'Store below 25°C', 40, 500, 350, 'Non-sedating antihistamine for seasonal allergic rhinitis, sneezing and chronic urticaria.', 'Mild drowsiness, dry mouth', 'Severe renal impairment (CrCl < 10 ml/min)', 'Active'),
('10000000-0000-0000-0000-000000000008', 'MED-VENT-100', '890103001208', 'Ventolin Inhaler', 'Salbutamol / Albuterol', 'Respiratory', 'Inhaler', '100 mcg/puff', 'Inhalation', 'GlaxoSmithKline Pharmaceuticals India', 'Bottle', 1, 145.00, 210.00, 240.00, true, 'Store upright between 15°C and 25°C', 20, 150, 42, 'Selective beta-2 adrenergic bronchodilator for asthma and COPD bronchospasm relief.', 'Fine tremors, mild palpitations, headache', 'Hypersensitivity to salbutamol', 'Active'),
('10000000-0000-0000-0000-000000000009', 'MED-INSU-100', '890103001209', 'Lantus SoloStar', 'Insulin Glargine', 'Antidiabetic', 'Injection', '100 IU/ml', 'Subcutaneous', 'Sanofi India Ltd', 'Vial', 1, 550.00, 795.00, 890.00, true, 'Refrigerate at 2°C to 8°C. Do not freeze.', 15, 100, 28, 'Long-acting recombinant human insulin analog for once-daily 24-hr basal glycemic control.', 'Hypoglycemia, lipodystrophy at injection site', 'During episodes of hypoglycemia', 'Active'),
('10000000-0000-0000-0000-000000000010', 'MED-IBUP-400', '890103001210', 'Brufen Max', 'Ibuprofen', 'Analgesic', 'Tablet', '400 mg', 'Oral', 'Abbott India', 'Strip', 15, 25.00, 42.00, 48.00, false, 'Store below 25°C', 50, 600, 390, 'Nonsteroidal anti-inflammatory drug (NSAID) for arthritis, pain, fever and swelling.', 'Dyspepsia, heartburn, gastric irritation', 'Active peptic ulcer, third trimester of pregnancy, severe heart failure', 'Active');

-- 3. Insert Batches (INR Pricing & FEFO Countdown)
INSERT INTO medicine_batches (id, medicine_id, batch_number, mfg_date, expiry_date, initial_quantity, current_quantity, purchase_cost, selling_price, storage_location, status)
VALUES
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'LOT-AMX-2025-A1', '2025-01-10', '2026-12-25', 150, 40, 75.00, 110.00, 'Rack A-01', 'Expiring Soon'),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'LOT-AMX-2026-B3', '2026-06-15', '2028-06-30', 200, 200, 76.00, 110.00, 'Rack A-02', 'Active'),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'LOT-PAR-2026-08', '2026-02-01', '2028-02-28', 500, 420, 22.00, 32.00, 'Rack B-04', 'Active'),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000003', 'LOT-LIP-2025-99', '2025-05-10', '2027-05-30', 200, 180, 120.00, 185.00, 'Rack C-02', 'Active'),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000004', 'LOT-GLU-2026-01', '2026-01-20', '2027-01-20', 350, 310, 38.00, 58.00, 'Rack C-05', 'Active'),
('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000005', 'LOT-AZI-2025-EX', '2025-02-14', '2026-12-16', 100, 25, 140.00, 220.00, 'Rack A-09', 'Expiring Soon'),
('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000005', 'LOT-AZI-2026-N1', '2026-07-01', '2028-07-01', 80, 70, 142.00, 220.00, 'Rack A-10', 'Active'),
('20000000-0000-0000-0000-000000000008', '10000000-0000-0000-0000-000000000006', 'LOT-OMP-2026-11', '2026-03-01', '2028-03-01', 250, 210, 60.00, 95.00, 'Rack D-01', 'Active'),
('20000000-0000-0000-0000-000000000009', '10000000-0000-0000-0000-000000000007', 'LOT-CET-2026-04', '2026-04-10', '2028-10-10', 400, 350, 28.00, 45.00, 'Rack D-08', 'Active'),
('20000000-0000-0000-0000-000000000010', '10000000-0000-0000-0000-000000000008', 'LOT-VNT-2026-02', '2026-02-01', '2027-08-30', 50, 42, 145.00, 210.00, 'Inhaler Cabinet', 'Active'),
('20000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000009', 'LOT-INS-2026-COLD', '2026-05-01', '2027-05-01', 30, 28, 550.00, 795.00, 'Cold Fridge Unit 1', 'Active'),
('20000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000010', 'LOT-BRU-2026-33', '2026-01-15', '2028-01-15', 450, 390, 25.00, 42.00, 'Rack B-01', 'Active');

-- 4. Insert Customers (Indian Contact Details)
INSERT INTO customers (id, code, name, phone, email, gender, dob, blood_group, allergies, chronic_diseases, address, emergency_contact, total_spent, total_orders, loyalty_points)
VALUES
('30000000-0000-0000-0000-000000000001', 'CUST-1001', 'Rajesh Sharma', '+91 98201 12345', 'rajesh.sharma@example.in', 'Male', '1984-04-12', 'O+', 'Sulfa Drugs', 'Hypertension', 'Flat 402, Sea Green Apartments, Worli, Mumbai', 'Sunita Sharma (+91 98201 12399)', 2480.00, 6, 248),
('30000000-0000-0000-0000-000000000002', 'CUST-1002', 'Priya Nair', '+91 98450 67890', 'priya.nair@business.in', 'Female', '1976-11-23', 'A+', 'None', 'Type 2 Diabetes', '12 Palm Meadows, Whitefield, Bengaluru', 'Arjun Nair (+91 98450 67891)', 4820.00, 9, 480),
('30000000-0000-0000-0000-000000000003', 'CUST-1003', 'Dr. Amit Verma', '+91 97110 54321', 'amit.verma@health.in', 'Male', '1992-08-30', 'B+', 'Penicillin (Severe anaphylaxis)', 'Asthma', '240 Greater Kailash II, New Delhi', 'Neha Verma (+91 97110 54322)', 1850.00, 4, 185),
('30000000-0000-0000-0000-000000000004', 'CUST-1004', 'Sunita Deshmukh', '+91 94220 98765', 'sunita.d@seniorcare.org.in', 'Female', '1955-02-14', 'AB+', 'Aspirin', 'Hyperlipidemia, Mild Osteoarthritis', '89 Deccan Gymkhana, Pune', 'Ramesh Deshmukh (+91 94220 98760)', 7200.00, 14, 720);

-- 5. Insert Prescriptions
INSERT INTO prescriptions (id, rx_number, customer_id, doctor_name, doctor_license_no, clinic_hospital_name, issue_date, valid_until, diagnosis, status, refills_allowed, refills_used, notes)
VALUES
('40000000-0000-0000-0000-000000000001', 'RX-2026-0081', '30000000-0000-0000-0000-000000000002', 'Dr. Rohan Mehta, MBBS, MD', 'MCI-44819', 'Apollo Endocrine & Diabetes Centre, Mumbai', '2026-11-15', '2027-05-15', 'Type 2 Diabetes Mellitus with elevated HbA1c (7.8%)', 'Partially Dispensed', 3, 1, 'Patient requires fasting glucose log with each refill.'),
('40000000-0000-0000-0000-000000000002', 'RX-2026-0082', '30000000-0000-0000-0000-000000000003', 'Dr. Ananya Sen, MD (Chest)', 'MCI-99201', 'Fortis Memorial Hospital, Gurugram', '2026-11-20', '2026-12-20', 'Acute Bronchospasm & Seasonal Allergic Rhinitis flare-up', 'New', 1, 0, 'ALLERGY WARNING: Patient is anaphylactic to Penicillin derivatives.'),
('40000000-0000-0000-0000-000000000003', 'RX-2026-0083', '30000000-0000-0000-0000-000000000004', 'Dr. Sanjay Kapoor, MD (Cardiology)', 'MCI-31088', 'Asian Heart Institute, Bandra Kurla Complex', '2026-11-01', '2027-11-01', 'Primary Hypercholesterolemia management & CVD prophylaxis', 'Dispensed', 5, 1, 'Check serum lipid profile and LFT enzymes at 6-month interval.');

-- Prescription Items
INSERT INTO prescription_items (id, prescription_id, medicine_id, medicine_name, dosage, frequency, duration, prescribed_quantity, dispensed_quantity, instructions)
VALUES
('41000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000004', 'Glucophage XR 500mg', '1 tablet with dinner', 'Once daily', '30 days', 30, 14, 'Take with dinner to prevent abdominal discomfort'),
('41000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000008', 'Ventolin Inhaler 100mcg', '2 puffs as needed for wheezing', 'SOS / PRN', '30 days', 1, 0, 'Rinse mouth with water after inhalation'),
('41000000-0000-0000-0000-000000000003', '40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000007', 'Zyrtec Relief 10mg', '1 tablet at bedtime', 'Once daily', '14 days', 14, 0, 'Avoid driving or machinery if drowsy'),
('41000000-0000-0000-0000-000000000004', '40000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Lipitor Gold 20mg', '1 tablet at bedtime', 'Once daily', '30 days', 30, 30, 'Avoid grapefruit juice while taking statins');

-- 6. Insert Purchase Orders (INR ₹)
INSERT INTO purchase_orders (id, po_number, supplier_id, order_date, expected_delivery_date, subtotal, tax_amount, discount_amount, total_amount, status, payment_status, notes, created_by)
VALUES
('50000000-0000-0000-0000-000000000001', 'PO-2026-0041', '00000000-0000-0000-0000-000000000001', '2026-11-20', '2026-11-24', 20600.00, 1030.00, 0.00, 21630.00, 'Received', 'Paid', 'Bi-weekly replenishment order for antibiotics and emergency stock.', 'Chief Pharmacist'),
('50000000-0000-0000-0000-000000000002', 'PO-2026-0042', '00000000-0000-0000-0000-000000000002', '2026-11-25', '2026-11-30', 42750.00, 2137.50, 500.00, 44387.50, 'Approved', 'Pending', 'Urgent cardiovascular and refrigerated insulin stock refill.', 'Chief Pharmacist'),
('50000000-0000-0000-0000-000000000003', 'PO-2026-0043', '00000000-0000-0000-0000-000000000003', '2026-11-27', '2026-12-02', 12500.00, 625.00, 0.00, 13125.00, 'Submitted', 'Pending', 'OTC antipyretic Calpol and Brufen bulk commercial packs.', 'Pharmacist Neha');

-- Purchase Order Items
INSERT INTO purchase_order_items (id, po_id, medicine_id, quantity_ordered, quantity_received, unit_cost, tax_percent, line_total)
VALUES
('51000000-0000-0000-0000-000000000001', '50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 200, 200, 75.00, 5.00, 15750.00),
('51000000-0000-0000-0000-000000000002', '50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 40, 40, 140.00, 5.00, 5880.00),
('51000000-0000-0000-0000-000000000003', '50000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000003', 150, 0, 120.00, 5.00, 18900.00),
('51000000-0000-0000-0000-000000000004', '50000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000009', 45, 0, 550.00, 5.00, 25987.50);

-- 7. Insert Recent Sales (INR ₹ GST Invoices)
INSERT INTO sales (id, invoice_number, customer_id, customer_name, customer_phone, prescription_id, doctor_name, subtotal, tax_amount, discount_amount, discount_percent, total_amount, paid_amount, change_amount, payment_method, payment_status, cashier_name, status)
VALUES
('60000000-0000-0000-0000-000000000001', 'INV-2026-1049', '30000000-0000-0000-0000-000000000004', 'Sunita Deshmukh', '+91 94220 98765', '40000000-0000-0000-0000-000000000003', 'Dr. Sanjay Kapoor, MD', 555.00, 24.98, 55.50, 10.00, 524.48, 550.00, 25.52, 'Card', 'Paid', 'Lead Pharmacist', 'Completed'),
('60000000-0000-0000-0000-000000000002', 'INV-2026-1050', '30000000-0000-0000-0000-000000000001', 'Rajesh Sharma', '+91 98201 12345', NULL, NULL, 138.00, 6.90, 0.00, 0.00, 144.90, 200.00, 55.10, 'Cash', 'Paid', 'Staff Pharmacist', 'Completed'),
('60000000-0000-0000-0000-000000000003', 'INV-2026-1051', NULL, 'Walk-in Customer', NULL, NULL, NULL, 210.00, 10.50, 0.00, 0.00, 220.50, 220.50, 0.00, 'UPI', 'Paid', 'Staff Pharmacist', 'Completed');

-- Sale Items
INSERT INTO sale_items (id, sale_id, medicine_id, batch_id, medicine_name, batch_number, expiry_date, quantity, unit_price, mrp, discount_amount, tax_amount, total_price)
VALUES
('61000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000004', 'Lipitor Gold 20mg', 'LOT-LIP-2025-99', '2027-05-30', 3, 185.00, 210.00, 55.50, 24.98, 524.48),
('61000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000003', 'Calpol T 650mg', 'LOT-PAR-2026-08', '2028-02-28', 3, 32.00, 35.00, 0.00, 4.80, 100.80),
('61000000-0000-0000-0000-000000000003', '60000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000010', '20000000-0000-0000-0000-000000000012', 'Brufen Max 400mg', 'LOT-BRU-2026-33', '2028-01-15', 1, 42.00, 48.00, 0.00, 2.10, 44.10),
('61000000-0000-0000-0000-000000000004', '60000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000008', '20000000-0000-0000-0000-000000000010', 'Ventolin Inhaler 100mcg', 'LOT-VNT-2026-02', '2027-08-30', 1, 210.00, 240.00, 0.00, 10.50, 220.50);

-- 8. Insert Audit Logs
INSERT INTO audit_logs (id, entity_type, entity_id, action, severity, performed_by, description, created_at)
VALUES
('70000000-0000-0000-0000-000000000001', 'PurchaseOrder', 'PO-2026-0041', 'RECEIVE_STOCK', 'INFO', 'Lead Pharmacist', 'Received 200 units of Amoxil Forte (Batch LOT-AMX-2026-B3) and 40 units of Zithromax.', NOW() - INTERVAL '4 days'),
('70000000-0000-0000-0000-000000000002', 'Batch', 'LOT-AZI-2025-EX', 'STATUS_CHANGE', 'WARNING', 'Automated Health Monitor', 'Batch LOT-AZI-2025-EX flagged as EXPIRING SOON (< 30 days remaining). FEFO priority active.', NOW() - INTERVAL '2 days'),
('70000000-0000-0000-0000-000000000003', 'Sale', 'INV-2026-1049', 'DISPENSE', 'INFO', 'Lead Pharmacist', 'Dispensed 3 strips Lipitor Gold against Prescription RX-2026-0083 for Sunita Deshmukh (₹524.48).', NOW() - INTERVAL '1 day'),
('70000000-0000-0000-0000-000000000004', 'Prescription', 'RX-2026-0082', 'CREATE', 'INFO', 'Staff Pharmacist', 'Digitized new prescription for Dr. Amit Verma from Dr. Ananya Sen (Allergy flagged: Penicillin).', NOW() - INTERVAL '8 hours'),
('70000000-0000-0000-0000-000000000005', 'PurchaseOrder', 'PO-2026-0042', 'STATUS_CHANGE', 'INFO', 'Chief Pharmacist', 'Approved Purchase Order PO-2026-0042 to Cipla Logistics for ₹44,387.50.', NOW() - INTERVAL '3 hours');

-- 9. Insert Stock Movements
INSERT INTO stock_movements (medicine_id, batch_id, movement_type, reference_type, reference_id, batch_number, previous_stock, quantity_delta, new_stock, performed_by, reason, created_at)
VALUES
('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', 'PURCHASE_RECEIPT', 'PurchaseOrder', 'PO-2026-0041', 'LOT-AMX-2026-B3', 40, 200, 240, 'Lead Pharmacist', 'Goods Received from Sun Pharma', NOW() - INTERVAL '4 days'),
('10000000-0000-0000-0000-000000000003', '20000000-0000-0000-0000-000000000004', 'SALE_DISPENSE', 'SaleInvoice', 'INV-2026-1049', 'LOT-LIP-2025-99', 183, -3, 180, 'Lead Pharmacist', 'POS Dispense against Rx RX-2026-0083', NOW() - INTERVAL '1 day'),
('10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000003', 'SALE_DISPENSE', 'SaleInvoice', 'INV-2026-1050', 'LOT-PAR-2026-08', 423, -3, 420, 'Staff Pharmacist', 'POS Counter Sale', NOW() - INTERVAL '18 hours'),
('10000000-0000-0000-0000-000000000008', '20000000-0000-0000-0000-000000000010', 'SALE_DISPENSE', 'SaleInvoice', 'INV-2026-1051', 'LOT-VNT-2026-02', 43, -1, 42, 'Staff Pharmacist', 'POS Counter Sale Walk-in', NOW() - INTERVAL '5 hours');
`;
