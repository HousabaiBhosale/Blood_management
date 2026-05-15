import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Unauthorized = () => {
  const { user } = useAuth();
  const homeMap  = { admin: '/admin/dashboard', donor: '/donor/dashboard', hospital: '/hospital/dashboard' };
  const home     = homeMap[user?.role] || '/login';

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #1a0505, #2d0808)',
      padding: '2rem', textAlign: 'center',
    }}>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 16 }}
      >
        <motion.div
          animate={{ rotate: [0, -5, 5, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
          style={{ fontSize: '5rem', marginBottom: '1rem' }}
        >
          🚫
        </motion.div>
        <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 900, fontSize: '3.5rem', color: '#dc2626', margin: 0 }}>
          Access Denied
        </h1>
        <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '1.25rem', color: 'rgba(255,255,255,0.8)', marginBottom: '1rem' }}>
          403 — Unauthorized
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1rem', maxWidth: 380, margin: '0 auto 2rem' }}>
          You don't have permission to access this page. Please contact your administrator.
        </p>
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Link to={home} className="btn-primary" style={{ display: 'inline-flex', textDecoration: 'none', padding: '0.875rem 2rem', fontSize: '1rem' }}>
            ← Go to Dashboard
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Unauthorized;
