import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { requestAPI, inventoryAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge, Spinner } from '../../components/UIComponents';
import BloodInventoryGrid from '../../components/BloodInventoryGrid';
import { MdAssignment, MdPending, MdCheckCircle, MdCancel, MdAdd } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

const HospitalDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests]   = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [reqRes, invRes] = await Promise.all([
          requestAPI.getAll({ limit: 50 }),
          inventoryAPI.getAll(),
        ]);
        setRequests(reqRes.data.requests || []);
        setInventory(invRes.data.inventory || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const stats = {
    total:    requests.length,
    pending:  requests.filter(r => r.status === 'pending').length,
    approved: requests.filter(r => r.status === 'approved').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-fade">

      {/* ── Hero Banner ── */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, #1d4ed8 0%, #1e40af 50%, #1e3a8a 100%)',
          borderRadius: '1.5rem', padding: '2rem 2.25rem',
          marginBottom: '1.75rem', position: 'relative', overflow: 'hidden',
        }}>
        {/* SVG decoration */}
        <svg style={{ position: 'absolute', right: 0, top: 0, height: '100%', opacity: 0.1, pointerEvents: 'none' }} viewBox="0 0 260 160" fill="none">
          <rect x="100" y="20" width="20" height="80" rx="6" fill="white"/>
          <rect x="60" y="50" width="100" height="20" rx="6" fill="white"/>
          <circle cx="200" cy="120" r="50" fill="white"/>
          <circle cx="40" cy="120" r="30" fill="white"/>
        </svg>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.125rem' }}>
            <div style={{
              width: 60, height: 60, borderRadius: '1rem',
              background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.25)', fontSize: '1.75rem', flexShrink: 0,
            }}>🏥</div>
            <div>
              <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.5rem', color: '#fff', margin: 0 }}>
                Welcome, {user?.name?.split(' ')[0]}! 👋
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.7)', margin: '0.2rem 0 0', fontSize: '0.875rem' }}>
                Manage blood requests and monitor real-time inventory
              </p>
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/hospital/requests')}
            style={{
              background: 'rgba(255,255,255,0.2)', border: '1.5px solid rgba(255,255,255,0.4)',
              borderRadius: '0.875rem', padding: '0.625rem 1.25rem',
              color: '#fff', fontWeight: 700, fontSize: '0.875rem',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem',
              backdropFilter: 'blur(8px)',
            }}>
            <MdAdd size={18} />
            New Request
          </motion.button>
        </div>
      </motion.div>

      {/* ── Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        {[
          { label: 'Total Requests', val: stats.total,    icon: MdAssignment,  color: '#3b82f6', border: '#3b82f6', pale: '#eff6ff', paleBorder: '#bfdbfe' },
          { label: 'Pending',        val: stats.pending,  icon: MdPending,     color: '#f59e0b', border: '#f59e0b', pale: '#fffbeb', paleBorder: '#fde68a' },
          { label: 'Approved',       val: stats.approved, icon: MdCheckCircle, color: '#10b981', border: '#10b981', pale: '#f0fdf4', paleBorder: '#a7f3d0' },
          { label: 'Rejected',       val: stats.rejected, icon: MdCancel,      color: '#dc2626', border: '#dc2626', pale: '#fef2f2', paleBorder: '#fecaca' },
        ].map(({ label, val, icon: Icon, color, pale, paleBorder }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.5rem' }}>{label}</p>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 900, color, fontFamily: "'Poppins',sans-serif", margin: 0, lineHeight: 1 }}>{val}</h3>
              </div>
              <div style={{ width: 48, height: 48, background: pale, borderRadius: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${paleBorder}` }}>
                <Icon size={24} color={color} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Recent Requests Table ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
        className="glass-card" style={{ marginBottom: '1.75rem', overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }} />
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>Recent Blood Requests</h3>
          </div>
          <button onClick={() => navigate('/hospital/requests')}
            style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.625rem', padding: '0.3rem 0.875rem', color: '#2563eb', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}>
            View All →
          </button>
        </div>
        {requests.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#eff6ff', border: '2px solid #bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.875rem', fontSize: '1.75rem' }}>📋</div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: 500 }}>No requests yet. Create your first request!</p>
            <button onClick={() => navigate('/hospital/requests')}
              style={{ marginTop: '0.875rem', background: 'linear-gradient(135deg,#2563eb,#1d4ed8)', color: '#fff', border: 'none', borderRadius: '0.75rem', padding: '0.6rem 1.25rem', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}>
              + New Request
            </button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Priority</th>
                  <th>Patient</th>
                  <th>Status</th>
                  <th>Admin Note</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {requests.slice(0, 8).map((req, i) => (
                  <motion.tr key={req._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                    <td><div className="blood-badge" style={{ width: 32, height: 32, fontSize: '0.68rem' }}>{req.bloodGroup}</div></td>
                    <td><span style={{ fontWeight: 800, color: '#dc2626', fontSize: '0.95rem' }}>{req.unitsRequired}</span></td>
                    <td><StatusBadge status={req.priority} /></td>
                    <td style={{ fontSize: '0.875rem', color: '#374151', fontWeight: 500 }}>{req.patientName || '—'}</td>
                    <td><StatusBadge status={req.status} /></td>
                    <td style={{ fontSize: '0.8rem', color: '#94a3b8', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{req.adminNote || '—'}</td>
                    <td style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* ── Blood Inventory ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48 }}
        className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
          <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>
            Blood Bank Availability
          </h3>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }} className="live-dot" />
            Live
          </span>
        </div>
        <div style={{ padding: '1.5rem' }}>
          <BloodInventoryGrid inventory={inventory} />
        </div>
      </motion.div>
    </div>
  );
};

export default HospitalDashboard;
