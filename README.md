# Shivani Medical Store — Enterprise Pharmacy Management System

> **A modern, production-grade pharmacy operating system with full Supabase PostgreSQL cloud database integration, FEFO batch tracking, prescription digitization, POS billing, and regulatory audit history.**

---

## 🌟 Quick Start

The application is running live at:
```bash
http://localhost:5174/
```

To run manually:
```bash
cd "d:\Working Projects\pharmpulse-pharmacy-system"
npm run dev
```

To build for production:
```bash
npm run build
```

---

## 📦 What Was Built (The 6 Core Modules)

### 1. Medicine Catalog Fields
Every medicine in the formulary includes complete pharmaceutical and commercial fields:
- **Identification:** Brand Name, Generic Molecule, SKU code (`MED-XXXX-000`), Barcode / UPC (scan-ready).
- **Formulation:** Dosage Form (`Tablet`, `Capsule`, `Syrup`, `Injection`, `Ointment`, `Inhaler`, `Drops`, `Powder`, `Suppository`), Strength/Potency (e.g. `500 mg`, `650 mg`, `100 mcg/dose`), Route of administration (`Oral`, `Inhalation`, `Injection`, `Topical`).
- **Commercial & Packaging:** Manufacturer, Unit of Measure (`Strip`, `Bottle`, `Box`, `Vial`, `Tube`), Units per pack, Unit Purchase Cost, Unit Selling Price, Maximum Retail Price (MRP).
- **Safety & Regulatory:** Prescription Classification (`Rx Required` toggle vs `OTC`), Storage Conditions (e.g., `Store below 25°C in a dry place`, `Refrigerate at 2°C to 8°C. Do not freeze`).
- **Inventory Thresholds:** Reorder Level Alert Threshold, Maximum Stock Level, Live Computed Total Stock (auto-synchronized with active batches).
- **Clinical Data:** Therapeutic description, common side effects, contraindications, and black box warnings.
- **Formulary Controls:** Add, Edit, Delete, Filter by Category/Form/Rx, and 1-Click CSV export.

---

### 2. Batch & Expiry Tracking (FEFO Engine)
- **Lot Traceability:** Tracks individual medicine batches with unique Batch Number (`AMX-2025-A1`, `AZI-2025-EX`, etc.), Manufacturing Date, Expiry Date, Initial Quantity, and Available Current Quantity.
- **FEFO (First-Expiry-First-Out) Dispensing:** The POS checkout automatically prioritizes and allocates batches expiring soonest, minimizing drug spoilage and ensuring regulatory compliance.
- **Expiry Countdown Badges:**
  - 🔴 **Expired:** Labeled in red with immediate disposal prompt.
  - 🟠 **Critical (&le; 30 Days):** High priority sale indicator with days countdown.
  - 🟡 **Warning (31–90 Days):** Approaching warning horizon.
  - 🟢 **Healthy (&gt; 90 Days):** Standard active stock.
- **Storage Rack / Shelf Tracking:** Exact location tagging (e.g. `Rack A-01`, `Shelf B-04`, `Cold Fridge Unit 1`).
- **Safety Quarantine Control:** One-click batch lock mechanism that prevents expired, damaged, or recalled batches from being dispensed, automatically logging reasons to the audit trail.

---

### 3. Suppliers & Purchase Orders (Procurement)
- **Supplier Directory:** Complete vendor profiles including Supplier Code, Company Name, Contact Person, Phone, Email, Address, Drug License Number (`DL-MA-90281-B`), Tax ID (`US-EIN-XXXX`), Payment Terms (`Net 15`, `Net 30`, `Cash on Delivery`), Lead Time Days, and Quality Rating.
- **Purchase Order (PO) Management:**
  - Auto-generated PO numbers (`PO-YYYY-XXXX`).
  - Multi-item line item creator with medicine picker, quantity, unit cost, and tax calculation.
  - Order status lifecycle: `Draft` &rarr; `Submitted` &rarr; `Approved` &rarr; `Received` &rarr; `Cancelled`.
  - Payment status tracking (`Pending`, `Partial`, `Paid`).
- **Goods Received Note (GRN) Inwarding Workflow:**
  - When an approved PO arrives, clicking **"Receive Goods"** launches the GRN modal.
  - Pharmacists enter batch lot numbers, manufacturing dates, expiry dates, and shelf locations.
  - Confirming the receipt automatically creates new batches, adds them to physical stock, creates stock movement ledger entries, and records an immutable audit log.

---

### 4. Sales & POS Billing
- **High-Speed Split-Screen POS Terminal:**
  - **Left Pane:** Instant searchable medicine formulary with category filters, barcode scanner input, real-time stock levels, and FEFO lot recommendations.
  - **Right Pane:** Live checkout cart with quantity adjusters (`+` / `-`), stock limit ceilings, line item discount %, and batch lot override selector.
- **Patient & Rx Attachment:**
  - Attach registered customer or proceed as Walk-in.
  - **Allergy Warning Banner:** Automatically alerts if the patient is allergic to a prescribed drug (e.g., Penicillin cross-reactivity for Amoxil).
  - **Rx Prescription Required Warning:** Flags when prescription medications are added without a doctor's Rx.
- **Tax & Discount Calculations:**
  - Subtotal, Item discounts, Overall bill discount presets (5%, 10%, 15%), 5% Sales Tax (GST/VAT), Grand Total.
- **Payment Modes:** Cash, Credit Card, UPI / QR Code, Net Banking. Includes quick cash presets ($20, $50, $100, exact) and real-time change due calculator.
- **Printable Invoices & Receipts:** Formatted thermal / A4 tax invoice modal with pharmacy license details, customer information, doctor name, batch numbers, expiry dates, GST breakdown, and verification barcode.
- **Past Invoices Drawer:** Reprint or view historical invoices anytime.

---

### 5. Prescriptions & Customers
- **Patient Directory:**
  - Patient Code (`CUST-1001`), Full Name, Phone, Email, Gender, DOB, Blood Group (`O+`, `A+`, `B+`, `AB+`).
  - **Clinical Safety:** Prominent Drug Allergy tags (highlighted in red danger badges), Chronic Diseases (Hypertension, Diabetes, Asthma), Emergency Contact.
  - **Commercial History:** Total Spent ($), Total Orders placed, and Loyalty Reward Points.
- **Digital Prescription Management:**
  - Prescription Number (`RX-YYYY-XXXX`), Patient ID, Doctor Name, License #, Clinic/Hospital, Issue Date, Expiry Date, Diagnosis.
  - Line items with dosage instructions (e.g. `1 tablet twice a day`), frequency (`BID`, `TID`, `Once daily`), duration (`7 days`), and quantity prescribed vs dispensed.
  - Refill tracking (`Refills Allowed` vs `Refills Used`).
- **1-Click "Dispense to POS":** Automatically transfers all prescribed items and patient details directly into the POS cart with FEFO batches allocated.

---

### 6. Audit & Status History
- **Security & Status Audit Trail:**
  - Filterable by Entity (`Medicine`, `Batch`, `PurchaseOrder`, `Sale`, `Prescription`, `Customer`, `Inventory`).
  - Filterable by Severity (`INFO`, `WARNING`, `CRITICAL`).
  - Logs timestamps, action types (`CREATE`, `UPDATE`, `DELETE`, `DISPENSE`, `RECEIVE_STOCK`, `STATUS_CHANGE`), actor name, IP address, and description.
  - Interactive **JSON State Diff Inspector** to view exact state payloads.
  - 1-Click CSV Export for regulatory health audits.
- **Stock Movements Ledger:**
  - Granular inventory balance audit trail showing:
  - Movement type (`PURCHASE_RECEIPT`, `SALE_DISPENSE`, `EXPIRED_REMOVAL`, `AUDIT_CORRECTION`).
  - Document reference (PO #, Invoice #, Rx #).
  - Exact stock ledger balance transition: `Previous Stock` &rarr; `Delta (±)` &rarr; `New Balance`.
  - Operator name and reason.

---

## 🗄️ Supabase PostgreSQL Database Integration

PharmPulse comes with a complete PostgreSQL database architecture:

### 12 Production Database Tables
1. `medicines` — Drug catalog (SKU, brand, generic, dosage form, strength, cost, selling price, mrp, rx_required).
2. `medicine_batches` — Lots with expiry date, initial quantity, current quantity, cost, shelf location, status.
3. `suppliers` — Distributors with drug licenses, payment terms, and ratings.
4. `purchase_orders` — Procurement orders with financial totals, tax, and status.
5. `purchase_order_items` — Line items for purchase orders.
6. `customers` — Patient profiles with allergies, chronic conditions, and loyalty points.
7. `prescriptions` — Clinical prescriptions with doctor credentials and refill counters.
8. `prescription_items` — Prescribed dosage, frequency, duration, and dispensed quantities.
9. `sales` — POS transactions with payment methods, tax, cashier, and invoice numbers.
10. `sale_items` — Sold medicines linked directly to specific batch lots and expiry dates.
11. `audit_logs` — Immutable audit trail with severity, JSON payloads, and IP addresses.
12. `stock_movements` — Exact stock ledger balance deltas (Inward, Dispense, Write-off).

### Database Features Included:
- **Automated Stock Triggers:** `update_medicine_total_stock()` trigger automatically synchronizes `medicines.total_stock` whenever batches are created, sold, or updated.
- **Row Level Security (RLS):** Fully configured with public access policies for seamless instant operation.
- **Pre-populated Seed Migration:** Realistic initial medicines, batches (near-expiry and active), suppliers, POs, patients with allergy flags, prescriptions, and sales invoices.
- **Dual-Mode Operation:**
  - **Cloud Mode:** Direct connection to your Supabase project using `@supabase/supabase-js`.
  - **Local/Demo Fallback:** Full in-browser LocalStorage persistence so the website works immediately without requiring mandatory setup upfront.
- **In-App Supabase Hub (`/database`):**
  - Interactive Connection Status Console & Ping Diagnostic.
  - 1-Click "Copy Full Migration SQL" button.
  - Downloadable `pharmpulse_supabase_schema.sql`.
  - Schema table explorer with column definitions.

---

## 🚀 Setting Up Your Live Supabase Project in 2 Minutes

1. Log in to [supabase.com](https://supabase.com) and create a new project.
2. Go to the **SQL Editor** tab on your Supabase dashboard.
3. In the PharmPulse website, open the **Supabase Database** tab in the sidebar and click **"Copy Migration SQL"** (or use `supabase/schema.sql`).
4. Paste the SQL into your Supabase SQL Editor and click **Run**.
5. Copy your **Project URL** and **Anon Public Key** from Supabase Settings &rarr; API.
6. In PharmPulse, paste them into the **Connection Settings** card and click **"Save & Verify Connection"**.
7. The badge will turn green (**"Supabase Live"**), and all your pharmacy records will sync in real time!
