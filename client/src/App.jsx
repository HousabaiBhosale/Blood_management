import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { useEffect, useState } from 'react';
import axios from 'axios';

// Auth
import { useAuth } from './context/AuthContext';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Route guards
import { AdminRoute, DonorRoute, HospitalRoute } from './routes/ProtectedRoute';

// Public pages
import Landing      from './pages/Landing';
import Login        from './pages/Login';
import Register     from './pages/Register';
import Setup        from './pages/Setup';
import NotFound     from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';
import ContactSupport from './pages/ContactSupport';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminDonors    from './pages/admin/AdminDonors';
import AdminInventory from './pages/admin/AdminInventory';
import AdminRequests  from './pages/admin/AdminRequests';
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminProfile   from './pages/admin/AdminProfile';

// Donor pages
import DonorDashboard from './pages/donor/DonorDashboard';
import DonorProfile   from './pages/donor/DonorProfile';

// Hospital pages
import HospitalDashboard from './pages/hospital/HospitalDashboard';
import HospitalRequests  from './pages/hospital/HospitalRequests';
import HospitalInventory from './pages/hospital/HospitalInventory';
import HospitalProfile   from './pages/hospital/HospitalProfile';

// Framer Motion page transition wrapper
const PageTransition = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.28, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
);

// Smart root redirect: show landing for guests, dashboard for logged-in
const RootRedirect = () => {
  const { user, loading } = useAuth();
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    axios.get('/api/setup/status')
      .then(({ data }) => setNeedsSetup(data.needsSetup))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  if (loading || checking) return null;
  if (needsSetup) return <Navigate to="/setup" replace />;
  // Logged in → go to dashboard
  if (user) {
    const map = { admin: '/admin/dashboard', donor: '/donor/dashboard', hospital: '/hospital/dashboard' };
    return <Navigate to={map[user.role] || '/login'} replace />;
  }
  // Guest → show landing page
  return <Landing />;
};

const App = () => {
  const location = useLocation();

  return (
    <>
      {/* Global toast notifications */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: '#ffffff',
            color: '#1a202c',
            border: '1px solid #edf0f4',
            borderRadius: '0.875rem',
            fontSize: '0.9rem',
            fontWeight: 500,
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          },
          success: { iconTheme: { primary: '#38a169', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#e53e3e', secondary: '#fff' } },
        }}
      />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* ── Root ── */}
          <Route path="/" element={<RootRedirect />} />

          {/* ── Public ── */}
          <Route path="/login"        element={<PageTransition><Login /></PageTransition>} />
          <Route path="/register"     element={<PageTransition><Register /></PageTransition>} />
          <Route path="/setup"        element={<PageTransition><Setup /></PageTransition>} />
          <Route path="/unauthorized" element={<PageTransition><Unauthorized /></PageTransition>} />

          {/* ── Admin Routes ── */}
          <Route path="/admin" element={
            <AdminRoute>
              <DashboardLayout pageTitle="Admin Dashboard" />
            </AdminRoute>
          }>
            <Route index                  element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"       element={<PageTransition><AdminDashboard /></PageTransition>} />
            <Route path="donors"          element={<PageTransition><AdminDonors /></PageTransition>} />
            <Route path="inventory"       element={<PageTransition><AdminInventory /></PageTransition>} />
            <Route path="requests"        element={<PageTransition><AdminRequests /></PageTransition>} />
            <Route path="hospitals"       element={<PageTransition><AdminHospitals /></PageTransition>} />
            <Route path="profile"         element={<PageTransition><AdminProfile /></PageTransition>} />
          </Route>

          {/* ── Donor Routes ── */}
          <Route path="/donor" element={
            <DonorRoute>
              <DashboardLayout pageTitle="Donor Portal" />
            </DonorRoute>
          }>
            <Route index             element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"  element={<PageTransition><DonorDashboard /></PageTransition>} />
            <Route path="profile"    element={<PageTransition><DonorProfile /></PageTransition>} />
          </Route>

          {/* ── Hospital Routes ── */}
          <Route path="/hospital" element={
            <HospitalRoute>
              <DashboardLayout pageTitle="Hospital Portal" />
            </HospitalRoute>
          }>
            <Route index              element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"   element={<PageTransition><HospitalDashboard /></PageTransition>} />
            <Route path="requests"    element={<PageTransition><HospitalRequests /></PageTransition>} />
            <Route path="inventory"   element={<PageTransition><HospitalInventory /></PageTransition>} />
            <Route path="profile"     element={<PageTransition><HospitalProfile /></PageTransition>} />
          </Route>

          {/* ── Shared protected: Support ── */}
          <Route path="/support" element={
            <DashboardLayout pageTitle="Contact Support" />
          }>
            <Route index element={<PageTransition><ContactSupport /></PageTransition>} />
          </Route>

          {/* ── 404 ── */}
          <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
        </Routes>
      </AnimatePresence>
    </>
  );
};

export default App;
