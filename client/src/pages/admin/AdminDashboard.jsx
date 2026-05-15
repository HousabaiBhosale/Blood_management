import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { dashboardAPI, inventoryAPI } from '../../services/api';
import StatCard from '../../components/StatCard';
import BloodInventoryGrid from '../../components/BloodInventoryGrid';
import { StatusBadge, Spinner } from '../../components/UIComponents';
import {
  MdPeople, MdLocalHospital, MdAssignment, MdBloodtype,
  MdWarning, MdCheckCircle, MdPending,
} from 'react-icons/md';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const AdminDashboard = () => {
  const [stats, setStats]       = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, invRes] = await Promise.all([
          dashboardAPI.getStats(),
          inventoryAPI.getAll(),
        ]);
        setStats(statsRes.data);
        setInventory(invRes.data.inventory || []);
        setLastUpdated(new Date());
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
    const interval = setInterval(fetchAll, 10000);
    return () => clearInterval(interval);
  }, []);

  const chartData = stats?.monthlyTrends?.map((t) => ({
    month: MONTH_NAMES[(t._id.month - 1)],
    Total: t.total, Approved: t.approved, Pending: t.pending,
  })) || [];

  if (loading) return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: '1rem' }} />)}
      </div>
      <Spinner />
    </div>
  );

  return (
    <div className="page-fade">

      {/* ── Hero Welcome Banner ── */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, #e53e3e 0%, #c53030 50%, #9b2c2c 100%)',
          borderRadius: '1.5rem', padding: '2rem 2.25rem',
          marginBottom: '1.75rem', position: 'relative', overflow: 'hidden',
        }}>
        {/* SVG decorations */}
        <svg style={{ position: 'absolute', right: 0, top: 0, height: '100%', opacity: 0.12, pointerEvents: 'none' }} viewBox="0 0 300 200" fill="none">
          <circle cx="250" cy="50" r="80" fill="white"/>
          <circle cx="280" cy="150" r="50" fill="white"/>
          <path d="M150 20 C150 20 110 70 110 100 C110 120 128 135 150 135 C172 135 190 120 190 100 C190 70 150 20 150 20Z" fill="white"/>
          <polyline points="20,170 50,170 65,145 80,195 95,170 120,170" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
        </svg>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.5rem', color: '#fff', margin: 0, marginBottom: '0.3rem' }}>
              Admin Dashboard 🛡️
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.75)', margin: 0, fontSize: '0.875rem' }}>
              Real-time blood bank management system
            </p>
          </div>
          {/* Live indicator */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', borderRadius: '999px', padding: '0.35rem 0.875rem', backdropFilter: 'blur(8px)' }}>
              <motion.div animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }} transition={{ repeat: Infinity, duration: 2 }}
                style={{ width: 8, height: 8, borderRadius: '50%', background: '#4ade80' }} />
              <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 700 }}>Live</span>
              <span style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.7)' }}>• 10s refresh</span>
            </div>
            {lastUpdated && (
              <span style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.55)' }}>
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <StatCard title="Total Donors"    value={stats?.stats?.totalDonors      || 0} icon={MdPeople}        color="#dc2626" delay={0}    />
        <StatCard title="Hospitals"       value={stats?.stats?.totalHospitals   || 0} icon={MdLocalHospital} color="#8b5cf6" delay={0.07} />
        <StatCard title="Total Requests"  value={stats?.stats?.totalRequests    || 0} icon={MdAssignment}    color="#3b82f6" delay={0.12} />
        <StatCard title="Pending"         value={stats?.stats?.pendingRequests  || 0} icon={MdPending}       color="#f59e0b" delay={0.17} />
        <StatCard title="Approved"        value={stats?.stats?.approvedRequests || 0} icon={MdCheckCircle}   color="#10b981" delay={0.22} />
        <StatCard title="Blood Units"     value={stats?.stats?.totalBloodUnits  || 0} icon={MdBloodtype}     color="#dc2626" delay={0.27} subtitle="In stock" />
      </div>

      {/* ── Low stock alert ── */}
      {stats?.stats?.lowStockCount > 0 && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.875rem',
            background: 'linear-gradient(135deg,#fff5f5,#ffeef0)',
            border: '1px solid #fca5a5', borderLeft: '4px solid #e53e3e',
            borderRadius: '1rem', padding: '1rem 1.25rem', marginBottom: '1.75rem',
          }}>
          <div style={{ width: 40, height: 40, borderRadius: '0.75rem', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <MdWarning color="#e53e3e" size={22} />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#c53030', fontSize: '0.9rem' }}>⚠ Low Stock Alert</div>
            <div style={{ color: '#6b7280', fontSize: '0.8rem' }}>
              {stats.stats.lowStockCount} blood group(s) running critically low — please replenish inventory.
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Charts Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
        {/* Area chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#e53e3e' }} />
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>
              Monthly Request Trends
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#e53e3e" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#e53e3e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="approvedGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8"/>
              <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }}/>
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }}/>
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #eef2f8', borderRadius: '0.75rem', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}/>
              <Legend wrapperStyle={{ fontSize: '0.8rem' }}/>
              <Area type="monotone" dataKey="Total" stroke="#e53e3e" fill="url(#totalGrad)" strokeWidth={2.5}/>
              <Area type="monotone" dataKey="Approved" stroke="#10b981" fill="url(#approvedGrad)" strokeWidth={2.5}/>
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Bar chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}
          className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#e53e3e' }} />
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>
              Blood Group Stock Levels
            </h3>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats?.bloodGroupStats || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f4f8"/>
              <XAxis dataKey="bloodGroup" tick={{ fill: '#94a3b8', fontSize: 11 }}/>
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }}/>
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #eef2f8', borderRadius: '0.75rem', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}/>
              <Bar dataKey="units" fill="#e53e3e" radius={[6,6,0,0]}
                label={{ position: 'top', fill: '#94a3b8', fontSize: 10 }}/>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* ── Blood Inventory Grid ── */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
        className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#e53e3e' }} />
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>
              Live Blood Inventory
            </h3>
          </div>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>All 8 blood groups</span>
        </div>
        <BloodInventoryGrid inventory={inventory} />
      </motion.div>

      {/* ── Recent Activity Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(340px,1fr))', gap: '1.25rem' }}>
        {/* Recent Requests */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.125rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }} />
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>Recent Blood Requests</h3>
          </div>
          {!stats?.recentRequests?.length ? (
            <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1.5rem', fontSize: '0.875rem' }}>No requests yet</p>
          ) : stats.recentRequests.map((req) => (
            <div key={req._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f8fafc' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                <div className="blood-badge" style={{ width: 32, height: 32, fontSize: '0.65rem' }}>{req.bloodGroup}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#0f172a' }}>{req.hospitalId?.hospitalName || 'Unknown Hospital'}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{req.unitsRequired} units needed</div>
                </div>
              </div>
              <StatusBadge status={req.status} />
            </div>
          ))}
        </motion.div>

        {/* Recent Donors */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62 }}
          className="glass-card" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.125rem' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#e53e3e' }} />
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>Recent Donors</h3>
          </div>
          {!stats?.recentDonors?.length ? (
            <p style={{ color: '#94a3b8', textAlign: 'center', padding: '1.5rem', fontSize: '0.875rem' }}>No donors yet</p>
          ) : stats.recentDonors.map((d) => (
            <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f8fafc' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#e53e3e,#9b2c2c)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '0.8rem', flexShrink: 0 }}>
                  {d.userId?.name?.[0] || '?'}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#0f172a' }}>{d.userId?.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{d.city || 'No city'}</div>
                </div>
              </div>
              <div className="blood-badge" style={{ width: 34, height: 34, fontSize: '0.68rem' }}>{d.bloodGroup}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
