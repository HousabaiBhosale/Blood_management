import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdNotifications, MdClose, MdWarning, MdAssignment, MdCheckCircle } from 'react-icons/md';
import { FaTint } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { inventoryAPI, requestAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';

const roleColors = {
  admin:    { bg: 'linear-gradient(135deg,#e53e3e,#c53030)', text: '#e53e3e', pale: '#fff5f5' },
  donor:    { bg: 'linear-gradient(135deg,#10b981,#059669)', text: '#10b981', pale: '#f0fdf4' },
  hospital: { bg: 'linear-gradient(135deg,#3b82f6,#2563eb)', text: '#3b82f6', pale: '#eff6ff' },
};

const Navbar = ({ pageTitle }) => {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [showNotifs, setShowNotifs]   = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const panelRef = useRef(null);
  const rc = roleColors[user?.role] || roleColors.admin;

  useEffect(() => {
    const fetchNotifs = async () => {
      try {
        const notifs = [];
        const invRes = await inventoryAPI.getAlerts();
        (invRes.data.alerts || []).forEach((a) => {
          notifs.push({
            id: `inv-${a.bloodGroup}`, type: 'warning',
            title: `Low Stock: ${a.bloodGroup}`,
            body: `Only ${a.units} units left (min: ${a.minThreshold})`,
            time: 'Now', icon: MdWarning, color: '#e53e3e',
          });
        });
        if (user?.role === 'admin') {
          const reqRes = await requestAPI.getAll({ status: 'pending', limit: 3 });
          (reqRes.data.requests || []).forEach((r) => {
            notifs.push({
              id: `req-${r._id}`, type: 'request',
              title: `Blood Request: ${r.bloodGroup}`,
              body: `${r.hospitalId?.hospitalName || 'Hospital'} needs ${r.unitsRequired} units`,
              time: new Date(r.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
              icon: MdAssignment, color: r.priority === 'emergency' ? '#e53e3e' : '#f59e0b',
            });
          });
        }
        setNotifications(notifs);
        setUnread(notifs.length);
      } catch {}
    };
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setShowNotifs(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <header style={{
      height: 64, display: 'flex', alignItems: 'center',
      padding: '0 1.75rem', gap: '1rem',
      background: '#ffffff',
      borderBottom: '1px solid #f0f4f8',
      boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
      position: 'sticky', top: 0, zIndex: 40,
    }}>
      {/* Page title + date */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 style={{
          fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.05rem',
          color: '#0f172a', margin: 0, lineHeight: 1.2,
        }}>{pageTitle}</h1>
        <p style={{ color: '#94a3b8', fontSize: '0.72rem', margin: 0, fontWeight: 500 }}>{dateStr}</p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
        {/* Notification Bell */}
        <div style={{ position: 'relative' }} ref={panelRef}>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => { setShowNotifs(!showNotifs); setUnread(0); }}
            style={{
              width: 40, height: 40, borderRadius: '0.875rem', border: '1.5px solid #f0f4f8',
              background: '#ffffff', cursor: 'pointer', position: 'relative',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}>
            <MdNotifications size={20} color="#64748b" />
            {unread > 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}
                style={{
                  position: 'absolute', top: -4, right: -4,
                  width: 18, height: 18, borderRadius: '50%',
                  background: 'linear-gradient(135deg,#e53e3e,#c53030)',
                  color: '#fff', fontSize: '0.62rem', fontWeight: 800,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '2px solid #fff',
                }}>
                {unread > 9 ? '9+' : unread}
              </motion.span>
            )}
          </motion.button>

          {/* Notification Panel */}
          <AnimatePresence>
            {showNotifs && (
              <motion.div initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                style={{
                  position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                  width: 320, background: '#fff', borderRadius: '1rem',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.14)', border: '1px solid #f0f4f8',
                  zIndex: 200, overflow: 'hidden',
                }}>
                <div style={{ padding: '1rem 1.125rem', borderBottom: '1px solid #f8fafc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', margin: 0 }}>
                    🔔 Notifications
                  </h3>
                  <button onClick={() => setShowNotifs(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
                    <MdClose size={18} />
                  </button>
                </div>
                <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8' }}>
                      <MdCheckCircle size={32} style={{ marginBottom: '0.5rem', color: '#10b981' }} />
                      <p style={{ fontSize: '0.875rem', margin: 0 }}>All caught up! No alerts.</p>
                    </div>
                  ) : notifications.map((n, i) => (
                    <motion.div key={n.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                      onClick={() => { setShowNotifs(false); navigate(n.type === 'request' ? '/admin/requests' : '/admin/inventory'); }}
                      style={{
                        padding: '0.875rem 1.125rem', display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
                        borderBottom: '1px solid #f8fafc', cursor: 'pointer', transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fef9f9'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ width: 34, height: 34, borderRadius: '0.625rem', background: `${n.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <n.icon size={18} color={n.color} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', margin: 0, marginBottom: '0.15rem' }}>{n.title}</p>
                        <p style={{ fontSize: '0.73rem', color: '#6b7280', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.body}</p>
                      </div>
                      <span style={{ fontSize: '0.68rem', color: '#94a3b8', flexShrink: 0 }}>{n.time}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', padding: '0.4rem 0.75rem', background: rc.pale, borderRadius: '0.875rem', border: `1px solid ${rc.text}20` }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
            background: rc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: '0.82rem',
            boxShadow: `0 2px 8px ${rc.text}40`,
          }}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: '0.65rem', color: rc.text, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{user?.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
