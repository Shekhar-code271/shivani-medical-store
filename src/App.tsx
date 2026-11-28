import React, { useState } from 'react';
import { PharmacyProvider, usePharmacy } from './context/PharmacyContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { PatientNavbar } from './components/portal/PatientNavbar';
import { StaffLoginModal } from './components/modals/StaffLoginModal';
import { ToastContainer } from './components/common/ToastContainer';
import { SupabaseModal } from './components/modals/SupabaseModal';
import { DashboardView } from './components/dashboard/DashboardView';
import { MedicinesView } from './components/medicines/MedicinesView';
import { BatchesView } from './components/batches/BatchesView';
import { ProcurementView } from './components/procurement/ProcurementView';
import { PosView } from './components/pos/PosView';
import { PrescriptionsView } from './components/prescriptions/PrescriptionsView';
import { AuditView } from './components/audit/AuditView';
import { DatabaseView } from './components/database/DatabaseView';
import { PatientPortalView } from './components/portal/PatientPortalView';
import type { Medicine, MedicineBatch } from './types/pharmacy';

const MainAppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [isStaffLoginOpen, setIsStaffLoginOpen] = useState<boolean>(false);
  const [patientActiveTab, setPatientActiveTab] = useState<'shop' | 'prescriptions' | 'orders' | 'profile'>('shop');
  const [isPatientCartOpen, setIsPatientCartOpen] = useState<boolean>(false);

  const { addToCart, userRole, portalMode, setPortalMode } = usePharmacy();

  const handlePOSWithMed = (med: Medicine) => {
    addToCart(med);
    setCurrentView('pos');
  };

  const handlePOSWithBatch = (batch: MedicineBatch) => {
    if (batch.medicine) {
      addToCart(batch.medicine, batch.id, 1);
    }
    setCurrentView('pos');
  };

  // ---------------------------------------------------------------------------
  // 1. PATIENT PORTAL LAYOUT
  // Patients CANNOT see or view Staff OS: no staff sidebar, no staff navbar,
  // no sales metrics or admin batch controls.
  // ---------------------------------------------------------------------------
  if (userRole === 'patient') {
    return (
      <div className="min-h-screen text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white relative bg-slate-950/20 backdrop-blur-[1px]">
        {/* Patient-Only Clean Header */}
        <PatientNavbar
          onOpenStaffLogin={() => setIsStaffLoginOpen(true)}
          onOpenCart={() => setIsPatientCartOpen(true)}
          activeTab={patientActiveTab}
          onSelectTab={setPatientActiveTab}
        />

        {/* Patient Workspace Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <PatientPortalView
            isStaffPreview={false}
            activeTab={patientActiveTab}
            onSelectTab={setPatientActiveTab}
            isCartOpen={isPatientCartOpen}
            setIsCartOpen={setIsPatientCartOpen}
          />
        </main>

        {/* Staff Authentication Modal */}
        <StaffLoginModal
          isOpen={isStaffLoginOpen}
          onClose={() => setIsStaffLoginOpen(false)}
          onSuccess={() => {
            setCurrentView('dashboard');
          }}
        />

        {/* Global Notifications */}
        <ToastContainer />
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. STAFF PHARMACY OS LAYOUT
  // Staff (Pharmacists/Admins) can view the complete Staff OS AND preview/view
  // the Patient Portal anytime on the same website.
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen text-slate-900 flex flex-col font-sans selection:bg-emerald-500 selection:text-white relative bg-slate-950/20 backdrop-blur-[1px]">
      {/* Staff Pharmacy Header (Today's Sales, Low Stock, POS, Supabase, Lock) */}
      <Navbar
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onNavigate={setCurrentView}
        currentView={currentView}
      />

      {/* Main Body with Staff Sidebar & Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop Staff Sidebar */}
        <Sidebar currentView={currentView} onSelectView={setCurrentView} />

        {/* Dynamic Staff Main Workspace View */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {/* Staff viewing Patient Portal */}
          {(currentView === 'patient-portal' || portalMode === 'patient') && (
            <PatientPortalView
              isStaffPreview={true}
              onSwitchToStaff={() => {
                setPortalMode('staff');
                setCurrentView('dashboard');
              }}
            />
          )}

          {/* Staff Pharmacy Modules */}
          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'dashboard' && (
            <DashboardView
              onNavigate={setCurrentView}
              onNavigateToPOSWithMed={handlePOSWithMed}
            />
          )}

          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'medicines' && (
            <MedicinesView onNavigateToPOS={handlePOSWithMed} />
          )}

          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'batches' && (
            <BatchesView onNavigateToPOS={handlePOSWithBatch} />
          )}

          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'procurement' && (
            <ProcurementView />
          )}

          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'pos' && (
            <PosView />
          )}

          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'prescriptions' && (
            <PrescriptionsView onNavigateToPOS={() => setCurrentView('pos')} />
          )}

          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'audit' && (
            <AuditView />
          )}

          {currentView !== 'patient-portal' && portalMode !== 'patient' && currentView === 'database' && (
            <DatabaseView />
          )}
        </main>
      </div>

      {/* Global Notifications and Supabase Setup Modal */}
      <ToastContainer />
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />
    </div>
  );
};

export function App() {
  return (
    <PharmacyProvider>
      <MainAppContent />
    </PharmacyProvider>
  );
}

export default App;
