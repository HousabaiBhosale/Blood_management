import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaTint } from 'react-icons/fa';

const NotFound = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #1a0505, #2d0808)',
    padding: '2rem', textAlign: 'center',
  }}>
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 16 }}
    >
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        style={{ fontSize: '7rem', marginBottom: '1rem', lineHeight: 1 }}
      >
        🩸
      </motion.div>
      <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 900, fontSize: '6rem', color: '#dc2626', lineHeight: 1, margin: 0 }}>
        404
      </h1>
      <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 600, fontSize: '1.5rem', color: '#fff', marginBottom: '1rem' }}>
        Page Not Found
      </h2>
      <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '1rem', maxWidth: 360, margin: '0 auto 2rem' }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <Link to="/login" className="btn-primary" style={{ display: 'inline-flex', textDecoration: 'none', padding: '0.875rem 2rem', fontSize: '1rem' }}>
          ← Back to Home
        </Link>
      </motion.div>
    </motion.div>
  </div>
);

export default NotFound;
