import React from 'react';
import { OfflineIndicator } from './components/common/PWAControls';
import { ToastBanner } from './components/common/ToastBanner';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { EnquiryModal } from './components/modals/EnquiryModal';
import { LoginModal } from './components/modals/LoginModal';
import { PrintDocument } from './components/print/PrintDocument';
import { CoursesAndToppersSection } from './components/public/CoursesAndToppersSection';
import { HeroSection } from './components/public/HeroSection';
import { Navbar } from './components/public/Navbar';
import { ResultCheckerSection } from './components/public/ResultCheckerSection';
import { ScholarshipBanner } from './components/public/ScholarshipBanner';
import { PortalProvider, usePortal } from './context/PortalContext';

function PortalShell() {
  const { currentUser } = usePortal();

  return (
    <>
      {currentUser ? (
        <DashboardLayout />
      ) : (
        <div className="no-print min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1">
            <HeroSection />
            <ScholarshipBanner />
            <ResultCheckerSection />
            <CoursesAndToppersSection />
          </main>
        </div>
      )}

      <LoginModal />
      <EnquiryModal />
      <ToastBanner />
      <OfflineIndicator />
      <PrintDocument />
    </>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <PortalShell />
    </PortalProvider>
  );
}
