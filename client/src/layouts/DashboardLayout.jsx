import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from '../components/Sidebar';
import Navbar  from '../components/Navbar';

const DashboardLayout = ({ pageTitle = 'Dashboard' }) => {
  const [collapsed, setCollapsed] = useState(false);
  const sidebarWidth = collapsed ? 70 : 252;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb', position: 'relative' }}>
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      <motion.div
        animate={{ marginLeft: sidebarWidth }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}
      >
        <Navbar pageTitle={pageTitle} />
        <main style={{
          flex: 1, padding: '1.75rem',
          background: '#f4f6fb',
          minHeight: 'calc(100vh - 64px)',
        }}>
          {/* Subtle dot-grid overlay */}
          <div style={{
            position: 'fixed', inset: '64px 0 0',
            backgroundImage: 'radial-gradient(circle, #dde3ef 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            pointerEvents: 'none', zIndex: 0, opacity: 0.45,
          }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <Outlet />
          </div>
        </main>
      </motion.div>
    </div>
  );
};

export default DashboardLayout;
