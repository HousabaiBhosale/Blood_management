import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { FaTint, FaHeartbeat, FaHospital, FaUserMd, FaShieldAlt, FaChartBar } from 'react-icons/fa';
import { MdArrowForward, MdSecurity, MdSpeed, MdNotifications } from 'react-icons/md';
import { useAuth } from '../context/AuthContext';

// ── Floating blood drop animation ─────────────────────────
const FloatingDrop = ({ x, delay, size, dur }) => (
  <motion.div
    animate={{ y: ['0vh', '110vh'], opacity: [0, 1, 0] }}
    transition={{ duration: dur, repeat: Infinity, delay, ease: 'linear' }}
    style={{ position: 'absolute', left: `${x}%`, top: '-5vh', fontSize: size, pointerEvents: 'none', zIndex: 0 }}
  >🩸</motion.div>
);

const DROPS = Array.from({ length: 14 }, (_, i) => ({
  x: Math.random() * 100, delay: Math.random() * 12, size: Math.random() * 20 + 12,
  dur: Math.random() * 10 + 12,
}));

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const features = [
  { icon: FaHeartbeat,  color: '#dc2626', title: 'Real-Time Blood Tracking',  desc: 'Monitor blood inventory levels live. Get instant low-stock alerts before it becomes critical.' },
  { icon: FaHospital,   color: '#7c3aed', title: 'Hospital Network',          desc: 'Seamlessly connect hospitals for emergency blood requests with priority-based processing.' },
  { icon: FaUserMd,     color: '#059669', title: 'Donor Management',          desc: 'Full donor lifecycle management with eligibility tracking and donation history.' },
  { icon: MdNotifications, color: '#d97706', title: 'Emergency Alerts',       desc: 'Instant notifications for critical requests. Emergency blood needs are always prioritized.' },
  { icon: FaShieldAlt,  color: '#0369a1', title: 'Secure & Role-Based',       desc: 'JWT authentication with separate dashboards for Admin, Donors, and Hospitals.' },
  { icon: FaChartBar,   color: '#dc2626', title: 'Analytics Dashboard',       desc: 'Live charts and statistics updated directly from your MongoDB database in real-time.' },
];

const steps = [
  { n: '01', title: 'Register',     desc: 'Admin, donors, and hospitals create accounts with role-based access.', icon: '📋' },
  { n: '02', title: 'Add Stock',    desc: 'Admin records donations and updates blood inventory instantly in MongoDB.', icon: '🩸' },
  { n: '03', title: 'Request',      desc: 'Hospitals submit emergency or routine blood requests with priority levels.', icon: '🏥' },
  { n: '04', title: 'Approve',      desc: 'Admin reviews and approves requests. Stock auto-deducts on approval.', icon: '✅' },
];

// ── Public Navbar ──────────────────────────────────────────
const PublicNavbar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dashboard = { admin: '/admin/dashboard', donor: '/donor/dashboard', hospital: '/hospital/dashboard' };

  return (
    <motion.nav initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: 'rgba(10,2,2,0.9)', backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(220,38,38,0.15)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 clamp(1.5rem, 5vw, 4rem)', height: 68,
      }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
        <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg,#dc2626,#991b1b)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(220,38,38,0.5)' }}>
          <FaTint color="#fff" size={18} />
        </div>
        <div>
          <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, color: '#fff', fontSize: '1rem', lineHeight: 1 }}>BloodBank</div>
          <div style={{ color: '#f87171', fontSize: '0.6rem', letterSpacing: '0.15em', fontWeight: 600 }}>PRO</div>
        </div>
      </Link>

      {/* Nav links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {user ? (
          <motion.button whileHover={{ scale: 1.03 }} onClick={() => navigate(dashboard[user.role] || '/login')}
            style={{ padding: '0.5rem 1.25rem', background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: '#fff', border: 'none', borderRadius: '2rem', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}>
            Go to Dashboard →
          </motion.button>
        ) : (
          <>
            <Link to="/login" style={{ color: 'rgba(255,255,255,0.75)', textDecoration: 'none', padding: '0.5rem 1rem', fontWeight: 500, fontSize: '0.875rem', borderRadius: '0.5rem', transition: 'color 0.2s' }}
              onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'rgba(255,255,255,0.75)'}>
              Sign In
            </Link>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link to="/register" style={{ padding: '0.5rem 1.25rem', background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: '#fff', textDecoration: 'none', borderRadius: '2rem', fontWeight: 700, fontSize: '0.875rem', boxShadow: '0 4px 14px rgba(220,38,38,0.35)' }}>
                Get Started
              </Link>
            </motion.div>
          </>
        )}
      </div>
    </motion.nav>
  );
};

// ── Footer ─────────────────────────────────────────────────
const Footer = () => (
  <footer style={{ background: '#0a0202', borderTop: '1px solid rgba(220,38,38,0.12)', padding: '2.5rem clamp(1.5rem, 5vw, 4rem)' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,#dc2626,#991b1b)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FaTint color="#fff" size={15} />
        </div>
        <span style={{ fontFamily: "'Poppins',sans-serif", color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>BloodBank Pro</span>
      </div>
      <div style={{ display: 'flex', gap: '1.5rem' }}>
        {[{ to: '/login', label: 'Sign In' }, { to: '/register', label: 'Register' }, { to: '/support', label: 'Support' }].map(({ to, label }) => (
          <Link key={to} to={to} style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '0.85rem' }}>{label}</Link>
        ))}
      </div>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.8rem', margin: 0 }}>
        © 2026 BloodBank Pro · Built with ❤️ to save lives
      </p>
    </div>
  </footer>
);

// ── Main Landing Page ──────────────────────────────────────
const Landing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const dashboard = { admin: '/admin/dashboard', donor: '/donor/dashboard', hospital: '/hospital/dashboard' };

  return (
    <div style={{ background: '#0a0202', minHeight: '100vh', fontFamily: "'Inter', sans-serif", overflowX: 'hidden' }}>
      <PublicNavbar />

      {/* ── HERO ──────────────────────────────── */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingTop: 68 }}>
        {/* Animated drops */}
        {DROPS.map((d, i) => <FloatingDrop key={i} {...d} />)}

        {/* Gradient blobs */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(220,38,38,0.12) 0%, transparent 70%)' }} />
        <motion.div animate={{ scale: [1, 1.08, 1], opacity: [0.3, 0.5, 0.3] }} transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: '10%', right: '5%', width: '40vw', height: '40vw', borderRadius: '50%', background: 'radial-gradient(circle, rgba(220,38,38,0.07), transparent)', filter: 'blur(60px)' }} />

        {/* Hero content */}
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '2rem clamp(1.5rem, 5vw, 4rem)', maxWidth: 860, margin: '0 auto' }}>
          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.25)', borderRadius: '2rem', padding: '0.375rem 1rem', marginBottom: '1.75rem' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#dc2626', animation: 'pulse 2s infinite' }} />
            <span style={{ color: '#f87171', fontSize: '0.8rem', fontWeight: 600 }}>Live MongoDB · Real-Time Data</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, type: 'spring', stiffness: 120 }}
            style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 900, fontSize: 'clamp(2.5rem, 7vw, 5rem)', color: '#fff', margin: '0 0 1rem', lineHeight: 1.1 }}>
            Save Lives With<br />
            <span style={{ background: 'linear-gradient(135deg, #dc2626, #f87171)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Smart Blood Banking</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            style={{ color: 'rgba(255,255,255,0.6)', fontSize: 'clamp(1rem, 2.5vw, 1.2rem)', marginBottom: '2.5rem', lineHeight: 1.7 }}>
            A complete real-time Blood Bank Management System connected to MongoDB.<br />
            Every donor, hospital, and blood unit — tracked live. Zero hardcoded data.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            {user ? (
              <motion.button whileHover={{ scale: 1.04, boxShadow: '0 12px 40px rgba(220,38,38,0.5)' }} whileTap={{ scale: 0.97 }}
                onClick={() => navigate(dashboard[user.role])}
                style={{ padding: '0.875rem 2.25rem', background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: '#fff', border: 'none', borderRadius: '2rem', fontWeight: 800, fontSize: '1.05rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 8px 24px rgba(220,38,38,0.4)' }}>
                Open Dashboard <MdArrowForward size={20} />
              </motion.button>
            ) : (
              <>
                <motion.div whileHover={{ scale: 1.04, boxShadow: '0 12px 40px rgba(220,38,38,0.5)' }} whileTap={{ scale: 0.97 }}>
                  <Link to="/setup" style={{ padding: '0.875rem 2.25rem', background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: '#fff', textDecoration: 'none', borderRadius: '2rem', fontWeight: 800, fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 8px 24px rgba(220,38,38,0.4)' }}>
                    Start Fresh Setup <MdArrowForward size={20} />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/login" style={{ padding: '0.875rem 2.25rem', background: 'rgba(255,255,255,0.06)', color: '#fff', textDecoration: 'none', borderRadius: '2rem', fontWeight: 700, fontSize: '1.05rem', border: '1px solid rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    Sign In
                  </Link>
                </motion.div>
              </>
            )}
          </motion.div>

          {/* Blood group badges */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            style={{ display: 'flex', gap: '0.625rem', justifyContent: 'center', marginTop: '3rem', flexWrap: 'wrap' }}>
            {BLOOD_GROUPS.map((bg, i) => (
              <motion.div key={bg} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.8 + i * 0.06, type: 'spring' }}
                style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg,#dc2626,#991b1b)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '0.7rem', boxShadow: '0 4px 14px rgba(220,38,38,0.35)' }}>
                {bg}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── STATS BAND ────────────────────────────────── */}
      <section style={{ background: 'rgba(220,38,38,0.05)', borderTop: '1px solid rgba(220,38,38,0.1)', borderBottom: '1px solid rgba(220,38,38,0.1)', padding: '2rem clamp(1.5rem, 5vw, 4rem)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '2rem', textAlign: 'center' }}>
          {[
            { val: '8',    label: 'Blood Groups Tracked',    icon: '🩸' },
            { val: 'Live', label: 'MongoDB Integration',      icon: '🗄️' },
            { val: '3',    label: 'Role-Based Portals',       icon: '🔑' },
            { val: '100%', label: 'Real-Time CRUD',           icon: '⚡' },
          ].map(({ val, label, icon }, i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <div style={{ fontSize: '1.75rem', marginBottom: '0.375rem' }}>{icon}</div>
              <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '2rem', color: '#dc2626', lineHeight: 1 }}>{val}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginTop: '0.375rem' }}>{label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ───────────────────────────────────── */}
      <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', color: '#fff', margin: '0 0 1rem' }}>
            Everything You Need to Run a Blood Bank
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.05rem', maxWidth: 560, margin: '0 auto' }}>
            Built on MERN stack with zero hardcoded data — every value comes directly from MongoDB.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
          {features.map(({ icon: Icon, color, title, desc }, i) => (
            <motion.div key={title}
              initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6, boxShadow: `0 20px 48px ${color}25` }}
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.25rem', padding: '1.75rem', transition: 'box-shadow 0.3s' }}>
              <div style={{ width: 52, height: 52, borderRadius: '0.875rem', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
                <Icon size={26} color={color} />
              </div>
              <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.05rem', color: '#fff', margin: '0 0 0.5rem' }}>{title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────── */}
      <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', background: 'rgba(255,255,255,0.02)' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', color: '#fff', margin: '0 0 1rem' }}>How It Works</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1rem', maxWidth: 460, margin: '0 auto' }}>
            From empty database to full blood bank management in 4 simple steps.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
          {steps.map(({ n, title, desc, icon }, i) => (
            <motion.div key={n}
              initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
              style={{ position: 'relative', padding: '2rem 1.5rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '1.25rem' }}>
              <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{icon}</div>
              <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 900, fontSize: '2.5rem', color: 'rgba(220,38,38,0.15)', position: 'absolute', top: '1rem', right: '1.25rem', lineHeight: 1 }}>{n}</div>
              <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.05rem', color: '#fff', margin: '0 0 0.5rem' }}>{title}</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.875rem', lineHeight: 1.6, margin: 0 }}>{desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── CTA BANNER ─────────────────────────────────── */}
      <section style={{ padding: '5rem clamp(1.5rem, 5vw, 4rem)', textAlign: 'center' }}>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
          style={{ background: 'linear-gradient(135deg, rgba(220,38,38,0.15), rgba(124,58,237,0.1))', border: '1px solid rgba(220,38,38,0.2)', borderRadius: '1.75rem', padding: '4rem 2rem', maxWidth: 700, margin: '0 auto' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🩸</div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: 'clamp(1.5rem, 4vw, 2.25rem)', color: '#fff', margin: '0 0 1rem' }}>
            Ready to Save Lives?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem', marginBottom: '2rem', lineHeight: 1.7 }}>
            Start with a fresh database. Create your admin account and begin managing blood donations immediately. All data goes directly to MongoDB Compass.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <Link to={user ? (dashboard[user.role] || '/login') : '/setup'}
                style={{ padding: '0.875rem 2.25rem', background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: '#fff', textDecoration: 'none', borderRadius: '2rem', fontWeight: 800, fontSize: '1rem', display: 'inline-block', boxShadow: '0 8px 24px rgba(220,38,38,0.4)' }}>
                {user ? 'Open Dashboard →' : 'Initialize System →'}
              </Link>
            </motion.div>
            {!user && (
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                <Link to="/login" style={{ padding: '0.875rem 2.25rem', background: 'rgba(255,255,255,0.06)', color: '#fff', textDecoration: 'none', borderRadius: '2rem', fontWeight: 700, fontSize: '1rem', border: '1px solid rgba(255,255,255,0.15)', display: 'inline-block' }}>
                  Already have an account
                </Link>
              </motion.div>
            )}
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;
