import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/common/Sidebar';
import Topbar from './components/common/Topbar';
import ToastContainer from './components/common/Toast';
import ConfirmDialog from './components/common/ConfirmDialog';
import ReportModal from './components/report/ReportModal';

// Auth & Storage
import LoginPage from './pages/auth/LoginPage';
import {
  initializeStorage,
  getUsers,
  getManufacturers,
  getInstruments,
  getReferenceWeights,
  getAcceptanceLimits,
  getApplications,
  getTestSessions,
  getReports,
  getReportByReportNumber,
  resetToSampleData,
} from './services/storage';
import { getCurrentUser, logout } from './services/authService';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import ManufacturerManagement from './pages/admin/ManufacturerManagement';
import InstrumentManagement from './pages/admin/InstrumentManagement';
import WeightManagement from './pages/admin/WeightManagement';
import LimitsSettings from './pages/admin/LimitsSettings';

// Manufacturer Pages
import ManufacturerDashboard from './pages/manufacturer/ManufacturerDashboard';
import ApplicationsList from './pages/manufacturer/ApplicationsList';
import ApplicationDetails from './pages/manufacturer/ApplicationDetails';
import NewApplicationModal from './pages/manufacturer/NewApplicationModal';

// Lab Assistant Pages
import LabDashboard from './pages/labassistant/LabDashboard';
import EvaluationSession from './pages/labassistant/EvaluationSession';

// Inspector Pages
import InspectorDashboard from './pages/inspector/InspectorDashboard';
import ReviewDetail from './pages/inspector/ReviewDetail';

export default function App() {
  // Ensure storage is seeded on initial boot
  useEffect(() => {
    initializeStorage();
  }, []);

  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  // Entities state
  const [users, setUsers] = useState(() => getUsers());
  const [manufacturers, setManufacturers] = useState(() => getManufacturers());
  const [instruments, setInstruments] = useState(() => getInstruments());
  const [weights, setWeights] = useState(() => getReferenceWeights());
  const [limits, setLimits] = useState(() => getAcceptanceLimits());
  const [applications, setApplications] = useState(() => getApplications());
  const [sessions, setSessions] = useState(() => getTestSessions());
  const [reports, setReports] = useState(() => getReports());

  // Subview states
  const [activeLabApp, setActiveLabApp] = useState(null);
  const [activeLabSession, setActiveLabSession] = useState(null);

  const [activeManufacturerApp, setActiveManufacturerApp] = useState(null);
  const [newAppModalOpen, setNewAppModalOpen] = useState(false);

  const [activeInspectorApp, setActiveInspectorApp] = useState(null);
  const [activeInspectorSession, setActiveInspectorSession] = useState(null);

  // Report Modal state
  const [reportModalData, setReportModalData] = useState(null);

  // Reset Sample Data confirmation dialog (Admin)
  const [adminResetDialogOpen, setAdminResetDialogOpen] = useState(false);

  // Toast system
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Refresh all state from localStorage
  const refreshAllData = useCallback(() => {
    setUsers(getUsers());
    setManufacturers(getManufacturers());
    setInstruments(getInstruments());
    setWeights(getReferenceWeights());
    setLimits(getAcceptanceLimits());
    setApplications(getApplications());
    setSessions(getTestSessions());
    setReports(getReports());
  }, []);

  // When user switches or logs out, reset subviews and active tab to dashboard
  const handleUserChange = (user) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
    setActiveLabApp(null);
    setActiveManufacturerApp(null);
    setActiveInspectorApp(null);
    refreshAllData();
  };

  const handleLogout = () => {
    logout();
    setCurrentUser(null);
    setActiveLabApp(null);
    setActiveManufacturerApp(null);
    setActiveInspectorApp(null);
    addToast('You have been logged out.', 'info');
  };

  const handleResetSampleData = () => {
    resetToSampleData();
    refreshAllData();
    addToast('All data successfully restored to factory sample state.', 'info');
  };

  const openReportModalByReportNumber = (reportNo) => {
    const found = getReportByReportNumber(reportNo);
    if (found) {
      setReportModalData(found);
    } else {
      addToast(`Report ${reportNo} not found.`, 'error');
    }
  };

  // If not logged in, show Login Screen
  if (!currentUser) {
    return (
      <>
        <LoginPage onLoginSuccess={handleUserChange} />
        <ToastContainer toasts={toasts} removeToast={removeToast} />
      </>
    );
  }

  // Render role-specific content
  const renderRoleContent = () => {
    const role = currentUser.role;

    // --- 1. ADMIN WORKSPACE ---
    if (role === 'admin') {
      switch (activeTab) {
        case 'dashboard':
          return (
            <AdminDashboard
              applications={applications}
              manufacturers={manufacturers}
              instruments={instruments}
              setActiveTab={setActiveTab}
            />
          );
        case 'users':
          return (
            <UserManagement
              users={users}
              refreshData={refreshAllData}
              onToast={addToast}
            />
          );
        case 'manufacturers':
          return (
            <ManufacturerManagement
              manufacturers={manufacturers}
              refreshData={refreshAllData}
              onToast={addToast}
            />
          );
        case 'instruments':
          return (
            <InstrumentManagement
              instruments={instruments}
              manufacturers={manufacturers}
              refreshData={refreshAllData}
              onToast={addToast}
            />
          );
        case 'weights':
          return (
            <WeightManagement
              weights={weights}
              refreshData={refreshAllData}
              onToast={addToast}
            />
          );
        case 'limits':
          return (
            <LimitsSettings
              limits={limits}
              currentUser={currentUser}
              refreshData={refreshAllData}
              onToast={addToast}
            />
          );
        default:
          return (
            <AdminDashboard
              applications={applications}
              manufacturers={manufacturers}
              instruments={instruments}
              setActiveTab={setActiveTab}
            />
          );
      }
    }

    // --- 2. MANUFACTURER WORKSPACE ---
    if (role === 'manufacturer') {
      // Subview: Application Details
      if (activeManufacturerApp) {
        const matchingSession = sessions.find(
          (s) =>
            s.applicationId === activeManufacturerApp.id ||
            s.applicationNumber === activeManufacturerApp.applicationNumber
        );
        const matchingReport = reports.find(
          (r) =>
            r.applicationId === activeManufacturerApp.id ||
            r.applicationNumber === activeManufacturerApp.applicationNumber
        );

        return (
          <ApplicationDetails
            application={activeManufacturerApp}
            session={matchingSession}
            report={matchingReport}
            onBack={() => setActiveManufacturerApp(null)}
            onOpenReportModal={(rep) => setReportModalData(rep)}
          />
        );
      }

      switch (activeTab) {
        case 'dashboard':
          return (
            <ManufacturerDashboard
              applications={applications}
              reports={reports}
              onOpenNewModal={() => setNewAppModalOpen(true)}
              onViewDetails={(app) => setActiveManufacturerApp(app)}
              onOpenReportModal={(rep) => setReportModalData(rep)}
              setActiveTab={setActiveTab}
            />
          );
        case 'applications':
          return (
            <ApplicationsList
              applications={applications}
              reports={reports}
              onOpenNewModal={() => setNewAppModalOpen(true)}
              onViewDetails={(app) => setActiveManufacturerApp(app)}
              onOpenReportModal={(rep) => setReportModalData(rep)}
              refreshData={refreshAllData}
              onToast={addToast}
            />
          );
        case 'reports':
          return (
            <ApplicationsList
              applications={applications.filter((a) => a.status === 'APPROVED')}
              reports={reports}
              onOpenNewModal={() => setNewAppModalOpen(true)}
              onViewDetails={(app) => setActiveManufacturerApp(app)}
              onOpenReportModal={(rep) => setReportModalData(rep)}
              refreshData={refreshAllData}
              onToast={addToast}
            />
          );
        default:
          return (
            <ManufacturerDashboard
              applications={applications}
              reports={reports}
              onOpenNewModal={() => setNewAppModalOpen(true)}
              onViewDetails={(app) => setActiveManufacturerApp(app)}
              onOpenReportModal={(rep) => setReportModalData(rep)}
              setActiveTab={setActiveTab}
            />
          );
      }
    }

    // --- 3. LAB ASSISTANT WORKSPACE ---
    if (role === 'labassistant') {
      // Subview: Conducting Evaluation Session
      if (activeLabApp) {
        return (
          <EvaluationSession
            application={activeLabApp}
            existingSession={activeLabSession}
            acceptanceLimits={limits}
            currentUser={currentUser}
            onBack={() => {
              setActiveLabApp(null);
              setActiveLabSession(null);
            }}
            onToast={addToast}
            refreshData={refreshAllData}
          />
        );
      }

      return (
        <LabDashboard
          applications={applications}
          sessions={sessions}
          onSelectApplication={(app, sess) => {
            setActiveLabApp(app);
            setActiveLabSession(sess || null);
          }}
        />
      );
    }

    // --- 4. INSPECTOR WORKSPACE ---
    if (role === 'inspector') {
      // Subview: Inspection Review Detail
      if (activeInspectorApp && activeInspectorSession) {
        return (
          <ReviewDetail
            application={activeInspectorApp}
            session={activeInspectorSession}
            currentUser={currentUser}
            onBack={() => {
              setActiveInspectorApp(null);
              setActiveInspectorSession(null);
            }}
            refreshData={refreshAllData}
            onToast={addToast}
            onViewReport={(repNo) => openReportModalByReportNumber(repNo)}
          />
        );
      }

      return (
        <InspectorDashboard
          applications={applications}
          sessions={sessions}
          onOpenReview={(app, sess) => {
            setActiveInspectorApp(app);
            setActiveInspectorSession(sess);
          }}
          onViewReport={(repNo) => openReportModalByReportNumber(repNo)}
        />
      );
    }

    return <div>Unknown user role.</div>;
  };

  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
      <Sidebar
        user={currentUser}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setActiveLabApp(null);
          setActiveManufacturerApp(null);
          setActiveInspectorApp(null);
        }}
        onLogout={handleLogout}
        onResetData={() => setAdminResetDialogOpen(true)}
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
      />

      {/* Main Container */}
      <div className="main-wrapper">
        <Topbar
          user={currentUser}
          activeTab={activeTab}
          onSwitchUser={handleUserChange}
          onLogout={handleLogout}
          toggleMobile={() => setMobileOpen(!mobileOpen)}
        />

        <main className="page-container">{renderRoleContent()}</main>
      </div>

      {/* Modal: New Application (Manufacturer) */}
      <NewApplicationModal
        isOpen={newAppModalOpen}
        onClose={() => setNewAppModalOpen(false)}
        instruments={instruments}
        currentUser={currentUser}
        onSaved={refreshAllData}
        onToast={addToast}
      />

      {/* Modal: Official Report Preview & Download */}
      <ReportModal
        isOpen={!!reportModalData}
        onClose={() => setReportModalData(null)}
        report={reportModalData}
        onToast={addToast}
      />

      {/* Confirmation Dialog: Admin Reset Sample Data */}
      <ConfirmDialog
        isOpen={adminResetDialogOpen}
        onClose={() => setAdminResetDialogOpen(false)}
        onConfirm={handleResetSampleData}
        title="Restore Demonstration Sample Data?"
        message="This administrative action will restore the preloaded AFREEDI manufacturer, Precision Scale 3000, reference weights, users, and demonstration sessions. Any custom created records will be reset."
        type="danger"
        confirmText="Yes, Reset Data"
      />

      {/* Global Toast Notifications */}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
