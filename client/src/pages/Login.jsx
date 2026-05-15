import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { MdEmail, MdLock, MdVisibility, MdVisibilityOff, MdAdminPanelSettings } from 'react-icons/md';
import { FaTint, FaHospital } from 'react-icons/fa';
import toast from 'react-hot-toast';

/* ── Role configurations ── */
const ROLES = [
  {
    id: 'admin',
    label: 'Admin',
    icon: MdAdminPanelSettings,
    emoji: '🛡️',
    tagline: 'Manage the entire blood bank system',
    color: '#dc2626',
    lightBg: '#fff5f5',
    border: '#fecaca',
    gradient: 'linear-gradient(135deg,#dc2626,#991b1b)',
    hint: { email: 'admin@bloodbank.com', password: 'admin123' },
  },
  {
    id: 'donor',
    label: 'Donor',
    icon: FaTint,
    emoji: '🩸',
    tagline: 'Track your donations & save lives',
    color: '#059669',
    lightBg: '#f0fdf4',
    border: '#a7f3d0',
    gradient: 'linear-gradient(135deg,#059669,#065f46)',
    hint: { email: 'donor@bloodbank.com', password: 'donor123' },
  },
  {
    id: 'hospital',
    label: 'Hospital',
    icon: FaHospital,
    emoji: '🏥',
    tagline: 'Request blood & monitor inventory',
    color: '#2563eb',
    lightBg: '#eff6ff',
    border: '#bfdbfe',
    gradient: 'linear-gradient(135deg,#2563eb,#1e40af)',
    hint: { email: 'hospital@bloodbank.com', password: 'hospital123' },
  },
];

/* ── Background SVG decoration ── */
const BgDecoration = () => (
  <svg style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
    <circle cx="80"  cy="80"  r="120" fill="#fecaca" opacity="0.25"/>
    <circle cx="1380" cy="820" r="160" fill="#bfdbfe" opacity="0.2"/>
    <circle cx="1350" cy="100" r="80"  fill="#a7f3d0" opacity="0.2"/>
    <circle cx="200"  cy="820" r="100" fill="#fde68a" opacity="0.18"/>
    {/* Blood drop shape */}
    <path d="M720 180 C720 180 670 250 670 290 C670 318 693 340 720 340 C747 340 770 318 770 290 C770 250 720 180 720 180Z"
      fill="#fecaca" opacity="0.3"/>
    {/* Heartbeat line */}
    <polyline points="100,700 200,700 240,640 280,760 320,700 400,700 440,680 480,720 520,700 620,700"
      stroke="#fecaca" strokeWidth="2" opacity="0.35" fill="none" strokeLinecap="round"/>
  </svg>
);

const Login = () => {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [selectedRole, setSelectedRole] = useState(null);
  const [form, setForm]   = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);

  const activeRole = ROLES.find(r => r.id === selectedRole);

  const handleRoleSelect = (roleId) => {
    setSelectedRole(roleId);
    setForm({ email: '', password: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please enter email and password'); return; }
    setLoading(true);
    try {
      /* Call API directly — AuthContext.login only stores, it doesn't call the API */
      const { data } = await authAPI.login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: selectedRole,   // backend validates role match
      });
      login(data.user, data.token);  // store in context
      toast.success(`Welcome back, ${data.user.name}! 👋`);
      if (data.user.role === 'admin') navigate('/admin/dashboard');
      else if (data.user.role === 'donor') navigate('/donor/dashboard');
      else navigate('/hospital/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.';
      toast.error(msg);
    } finally { setLoading(false); }
  };

  return (
    <div style={{
      minHeight: '100vh', fontFamily: "'Inter',sans-serif",
      background: 'linear-gradient(135deg, #fef2f2 0%, #ffffff 35%, #f0f9ff 70%, #f0fdf4 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '1rem', position: 'relative', overflow: 'hidden',
    }}>
      <BgDecoration />

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 520 }}>

        {/* ── Logo / Brand ── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
          <div style={{
            width: 52, height: 52, borderRadius: '1rem', margin: '0 auto 0.625rem',
            background: 'linear-gradient(135deg,#dc2626,#991b1b)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(220,38,38,0.3)',
          }}>
            <FaTint color="#fff" size={22} />
          </div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 900, fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>
            BloodBank <span style={{ color: '#dc2626' }}>Pro</span>
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.8rem', margin: '0.2rem 0 0' }}>
            Smart Blood Management System
          </p>
        </motion.div>

        {/* ── Role Selector ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <p style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.625rem' }}>
            Sign in as
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.625rem', marginBottom: '1.125rem' }}>
            {ROLES.map((role) => {
              const Icon = role.icon;
              const isActive = selectedRole === role.id;
              return (
                <motion.button key={role.id} type="button"
                  whileHover={{ y: -2, boxShadow: `0 6px 20px ${role.color}22` }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleRoleSelect(role.id)}
                  style={{
                    padding: '0.75rem 0.5rem', borderRadius: '0.875rem',
                    background: isActive ? role.lightBg : '#ffffff',
                    border: `2px solid ${isActive ? role.color : '#e8ecf4'}`,
                    cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s',
                    boxShadow: isActive ? `0 4px 14px ${role.color}20` : '0 1px 6px rgba(0,0,0,0.04)',
                  }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '0.75rem', margin: '0 auto 0.5rem',
                    background: isActive ? role.gradient : '#f1f5f9',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.2s', boxShadow: isActive ? `0 3px 10px ${role.color}35` : 'none',
                  }}>
                    <Icon size={17} color={isActive ? '#fff' : '#94a3b8'} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', color: isActive ? role.color : '#374151' }}>
                    {role.label}
                  </div>
                  <div style={{ fontSize: '0.6rem', color: '#94a3b8', marginTop: '0.1rem', lineHeight: 1.3 }}>
                    {role.tagline}
                  </div>
                  {isActive && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                      style={{ width: 6, height: 6, borderRadius: '50%', background: role.color, margin: '0.35rem auto 0' }} />
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* ── Login Form ── */}
        <AnimatePresence mode="wait">
          {selectedRole && (
            <motion.div
              key={selectedRole}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            >
              <div style={{
                background: '#ffffff', borderRadius: '1.25rem',
                padding: '1.5rem 1.75rem',
                boxShadow: `0 16px 50px rgba(0,0,0,0.07), 0 0 0 1px ${activeRole.border}`,
                border: `1.5px solid ${activeRole.border}`,
              }}>
                {/* Role header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: `1.5px solid ${activeRole.lightBg}` }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '0.875rem', flexShrink: 0,
                    background: activeRole.gradient,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: `0 6px 18px ${activeRole.color}35`,
                  }}>
                    <activeRole.icon size={22} color="#fff" />
                  </div>
                  <div>
                    <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.2rem', color: '#0f172a', margin: 0 }}>
                      {activeRole.emoji} {activeRole.label} Login
                    </h2>
                    <p style={{ color: '#6b7280', fontSize: '0.8rem', margin: 0 }}>{activeRole.tagline}</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit}>
                  {/* Email */}
                  <div style={{ marginBottom: '1.125rem' }}>
                    <label className="form-label">Email Address</label>
                    <div style={{ position: 'relative' }}>
                      <MdEmail style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={18} />
                      <input type="email" value={form.email} placeholder={activeRole.hint.email}
                        onChange={e => setForm({ ...form, email: e.target.value })}
                        className="form-input" style={{ paddingLeft: 40 }} required />
                    </div>
                  </div>

                  {/* Password */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label className="form-label">Password</label>
                    <div style={{ position: 'relative' }}>
                      <MdLock style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} size={18} />
                      <input type={showPass ? 'text' : 'password'} value={form.password} placeholder="••••••••"
                        onChange={e => setForm({ ...form, password: e.target.value })}
                        className="form-input" style={{ paddingLeft: 40, paddingRight: 42 }} required />
                      <button type="button" onClick={() => setShowPass(!showPass)}
                        style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center' }}>
                        {showPass ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
                      </button>
                    </div>
                  </div>


                  <motion.button type="submit" disabled={loading}
                    whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: 0.98 }}
                    style={{
                      width: '100%', padding: '0.9rem', borderRadius: '0.875rem', border: 'none',
                      background: activeRole.gradient, color: '#fff', fontWeight: 700, fontSize: '1rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      boxShadow: `0 6px 20px ${activeRole.color}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      opacity: loading ? 0.8 : 1, transition: 'all 0.2s',
                      fontFamily: "'Inter',sans-serif",
                    }}>
                    {loading ? (
                      <>
                        <span style={{ width: 18, height: 18, border: '2.5px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                        Signing in...
                      </>
                    ) : (
                      `Sign In as ${activeRole.label} →`
                    )}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── No role selected placeholder ── */}
        {!selectedRole && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            style={{ textAlign: 'center', padding: '1.5rem', color: '#94a3b8', fontSize: '0.875rem' }}>
            👆 Select your role above to continue
          </motion.div>
        )}

        {/* ── Register link ── */}
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ textAlign: 'center', marginTop: '1.5rem', color: '#6b7280', fontSize: '0.875rem' }}>
          New here?{' '}
          <Link to="/register" style={{ color: '#dc2626', fontWeight: 700, textDecoration: 'none' }}>
            Create an account →
          </Link>
        </motion.p>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Login;
