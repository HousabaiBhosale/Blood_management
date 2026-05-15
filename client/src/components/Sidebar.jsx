import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import {
  MdDashboard, MdPeople, MdBloodtype, MdLocalHospital,
  MdAssignment, MdLogout, MdPerson, MdHeadsetMic,
  MdChevronLeft, MdChevronRight,
} from 'react-icons/md';
import { FaTint } from 'react-icons/fa';
import toast from 'react-hot-toast';

const adminLinks = [
  { to: '/admin/dashboard', icon: MdDashboard,    label: 'Dashboard',      emoji: '📊' },
  { to: '/admin/donors',    icon: MdPeople,        label: 'Donors',         emoji: '🩸' },
  { to: '/admin/inventory', icon: MdBloodtype,     label: 'Inventory',      emoji: '🏦' },
  { to: '/admin/requests',  icon: MdAssignment,    label: 'Blood Requests', emoji: '📋' },
  { to: '/admin/hospitals', icon: MdLocalHospital, label: 'Hospitals',      emoji: '🏥' },
  { to: '/admin/profile',   icon: MdPerson,        label: 'My Profile',     emoji: '👤' },
  { to: '/support',         icon: MdHeadsetMic,    label: 'Support',        emoji: '🎧' },
];
const donorLinks = [
  { to: '/donor/dashboard', icon: MdDashboard,  label: 'Dashboard',  emoji: '📊' },
  { to: '/donor/profile',   icon: MdPerson,     label: 'My Profile', emoji: '👤' },
  { to: '/support',         icon: MdHeadsetMic, label: 'Support',    emoji: '🎧' },
];
const hospitalLinks = [
  { to: '/hospital/dashboard', icon: MdDashboard,   label: 'Dashboard',       emoji: '📊' },
  { to: '/hospital/requests',  icon: MdAssignment,  label: 'My Requests',     emoji: '📋' },
  { to: '/hospital/inventory', icon: MdBloodtype,   label: 'Blood Inventory', emoji: '🩸' },
  { to: '/hospital/profile',   icon: MdPerson,      label: 'Hospital Profile',emoji: '🏥' },
  { to: '/support',            icon: MdHeadsetMic,  label: 'Support',         emoji: '🎧' },
];

const roleConfig = {
  admin:    { gradient: 'linear-gradient(135deg,#e53e3e,#c53030)', label: 'Admin',    badge: '#e53e3e' },
  donor:    { gradient: 'linear-gradient(135deg,#10b981,#059669)', label: 'Donor',    badge: '#10b981' },
  hospital: { gradient: 'linear-gradient(135deg,#3b82f6,#2563eb)', label: 'Hospital', badge: '#3b82f6' },
};

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { user, logout, isAdmin, isDonor } = useAuth();
  const navigate = useNavigate();
  const links = isAdmin ? adminLinks : isDonor ? donorLinks : hospitalLinks;
  const rc = roleConfig[user?.role] || roleConfig.admin;

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully!');
    navigate('/login');
  };

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 70 : 252 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      style={{
        height: '100vh', display: 'flex', flexDirection: 'column',
        position: 'fixed', left: 0, top: 0, zIndex: 50,
        overflowX: 'hidden', flexShrink: 0,
        background: '#ffffff',
        boxShadow: '4px 0 24px rgba(0,0,0,0.06)',
        borderRight: '1px solid #f0f4f8',
      }}
    >
      {/* ── Logo ── */}
      <div style={{
        padding: collapsed ? '1.25rem 0' : '1.25rem 1.125rem',
        borderBottom: '1px solid #f0f4f8',
        display: 'flex', alignItems: 'center', gap: '0.75rem',
        justifyContent: collapsed ? 'center' : 'flex-start',
        minHeight: 68, background: '#ffffff',
      }}>
        <motion.div className="blood-pulse" style={{
          width: 38, height: 38, minWidth: 38,
          background: 'linear-gradient(135deg,#e53e3e,#c53030)',
          borderRadius: '0.75rem', flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(229,62,62,0.35)',
        }}>
          <FaTint color="#fff" size={17} />
        </motion.div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.2 }}>
              <div style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1rem', color: '#0f172a', lineHeight: 1.1 }}>BloodBank</div>
              <div style={{ fontSize: '0.58rem', fontWeight: 700, letterSpacing: '0.15em', color: '#e53e3e' }}>PRO HEALTH</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── User card ── */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            style={{ padding: '0.875rem 1rem', borderBottom: '1px solid #f0f4f8', overflow: 'hidden' }}>
            <div style={{
              background: 'linear-gradient(135deg, #fff5f5, #ffeef0)',
              border: '1px solid #fed7d7', borderRadius: '0.875rem',
              padding: '0.75rem 0.875rem', display: 'flex', alignItems: 'center', gap: '0.625rem',
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: rc.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 800, fontSize: '0.85rem',
                boxShadow: `0 3px 10px ${rc.badge}40`,
              }}>
                {user?.name?.[0]?.toUpperCase() || '?'}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ color: '#0f172a', fontSize: '0.82rem', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.name}
                </div>
                <div style={{
                  display: 'inline-block', fontSize: '0.62rem', fontWeight: 700, textTransform: 'uppercase',
                  letterSpacing: '0.08em', padding: '0.1rem 0.5rem', borderRadius: '999px',
                  background: `${rc.badge}18`, color: rc.badge,
                }}>
                  {user?.role}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Navigation ── */}
      <nav style={{ flex: 1, padding: '0.875rem 0.75rem', overflowY: 'auto' }}>
        <AnimatePresence>
          {!collapsed && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ fontSize: '0.6rem', fontWeight: 700, color: '#cbd5e1', letterSpacing: '0.12em', textTransform: 'uppercase', padding: '0 0.25rem', marginBottom: '0.5rem' }}>
              NAVIGATION
            </motion.p>
          )}
        </AnimatePresence>

        {links.map(({ to, icon: Icon, label, emoji }) => (
          <NavLink key={to} to={to} title={collapsed ? label : undefined}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          >
            <Icon size={20} style={{ minWidth: 20, flexShrink: 0 }} />
            <AnimatePresence>
              {!collapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }} style={{ fontSize: '0.875rem', whiteSpace: 'nowrap', fontWeight: 500 }}>
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* ── Bottom ── */}
      <div style={{ padding: '0.75rem', borderTop: '1px solid #f0f4f8' }}>
        <button onClick={() => setCollapsed(!collapsed)} title={collapsed ? 'Expand' : 'Collapse'}
          style={{
            width: '100%', background: '#f8fafc', border: '1px solid #e8ecf4',
            borderRadius: '0.75rem', padding: '0.6rem', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
            gap: '0.625rem', color: '#6b7280', fontSize: '0.82rem', fontWeight: 600,
            transition: 'all 0.15s', marginBottom: '0.5rem',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#f0f4f8'}
          onMouseLeave={e => e.currentTarget.style.background = '#f8fafc'}>
          {collapsed ? <MdChevronRight size={18} /> : <><MdChevronLeft size={18} /><span>Collapse</span></>}
        </button>

        <button onClick={handleLogout} title="Logout"
          style={{
            width: '100%', background: '#fff5f5', border: '1.5px solid #fed7d7',
            borderRadius: '0.75rem', padding: '0.6rem', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start',
            gap: '0.625rem', color: '#e53e3e', fontSize: '0.82rem', fontWeight: 700,
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#fee2e2'}
          onMouseLeave={e => e.currentTarget.style.background = '#fff5f5'}>
          <MdLogout size={18} />
          <AnimatePresence>
            {!collapsed && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Logout
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
};

export default Sidebar;
