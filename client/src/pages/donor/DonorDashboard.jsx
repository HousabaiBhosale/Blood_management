import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { donorAPI, inventoryAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import BloodInventoryGrid from '../../components/BloodInventoryGrid';
import { Spinner } from '../../components/UIComponents';
import { MdFavorite, MdCalendarToday, MdCheckCircle, MdBloodtype, MdTimer } from 'react-icons/md';
import { FaTint } from 'react-icons/fa';

const DonorDashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile]     = useState(null);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profRes, invRes] = await Promise.all([
          donorAPI.getMyProfile(),
          inventoryAPI.getAll(),
        ]);
        setProfile(profRes.data.donor);
        setInventory(invRes.data.inventory || []);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchData();
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <Spinner />;

  const canDonate = profile?.lastDonationDate
    ? (Date.now() - new Date(profile.lastDonationDate)) / (1000 * 60 * 60 * 24) >= 90
    : true;
  const daysSinceLast = profile?.lastDonationDate
    ? Math.floor((Date.now() - new Date(profile.lastDonationDate)) / (1000 * 60 * 60 * 24))
    : null;
  const daysUntilNext = daysSinceLast !== null ? Math.max(0, 90 - daysSinceLast) : 0;

  return (
    <div className="page-fade">

      {/* ── Hero Banner ── */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 50%, #7f1d1d 100%)',
          borderRadius: '1.5rem', padding: '2rem 2.25rem',
          marginBottom: '1.75rem', position: 'relative', overflow: 'hidden',
        }}>
        {/* SVG BG */}
        <svg style={{ position: 'absolute', right: 0, top: 0, height: '100%', opacity: 0.1, pointerEvents: 'none' }} viewBox="0 0 260 160" fill="none">
          <path d="M130 10 C130 10 90 60 90 90 C90 113 108 130 130 130 C152 130 170 113 170 90 C170 60 130 10 130 10Z" fill="white"/>
          <circle cx="220" cy="40" r="40" fill="white"/>
          <polyline points="10,140 40,140 55,110 70,170 85,140 120,140" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round"/>
        </svg>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.125rem' }}>
            <div style={{
              width: 60, height: 60, borderRadius: '1rem',
              background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.3)', flexShrink: 0,
            }}>
              <FaTint color="#fff" size={28} />
            </div>
            <div>
              <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.5rem', color: '#fff', margin: 0 }}>
                Welcome, {user?.name?.split(' ')[0]}! 👋
              </h2>
              <p style={{ color: 'rgba(255,255,255,0.75)', margin: '0.2rem 0 0', fontSize: '0.875rem' }}>
                Thank you for being a blood hero. Every drop saves a life 🩸
              </p>
            </div>
          </div>
          {profile?.bloodGroup && (
            <div style={{
              background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.4)',
              borderRadius: '1rem', padding: '0.625rem 1.25rem', textAlign: 'center',
              backdropFilter: 'blur(10px)',
            }}>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.1em' }}>BLOOD TYPE</div>
              <div style={{ color: '#fff', fontWeight: 900, fontSize: '1.75rem', fontFamily: "'Poppins',sans-serif", lineHeight: 1.2 }}>
                {profile.bloodGroup}
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* ── Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        {/* Donations */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
          className="stat-card" style={{ borderTop: '3px solid #dc2626' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.5rem' }}>Total Donations</p>
              <h3 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#dc2626', fontFamily: "'Poppins',sans-serif", margin: 0, lineHeight: 1 }}>{profile?.totalDonations || 0}</h3>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '0.3rem 0 0' }}>Times donated</p>
            </div>
            <div style={{ width: 48, height: 48, background: '#fef2f2', borderRadius: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #fecaca' }}>
              <MdFavorite size={24} color="#dc2626" />
            </div>
          </div>
        </motion.div>

        {/* Eligibility */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.14 }}
          className="stat-card" style={{ borderTop: `3px solid ${canDonate ? '#10b981' : '#f59e0b'}` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.5rem' }}>Donate Eligible</p>
              <h3 style={{ fontSize: canDonate ? '1.75rem' : '1.3rem', fontWeight: 900, color: canDonate ? '#10b981' : '#f59e0b', fontFamily: "'Poppins',sans-serif", margin: 0, lineHeight: 1 }}>
                {canDonate ? '✓ Yes' : `${daysUntilNext}d`}
              </h3>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '0.3rem 0 0' }}>{canDonate ? 'Ready to donate!' : 'Days remaining'}</p>
            </div>
            <div style={{ width: 48, height: 48, background: canDonate ? '#f0fdf4' : '#fffbeb', borderRadius: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${canDonate ? '#a7f3d0' : '#fde68a'}` }}>
              <MdCheckCircle size={24} color={canDonate ? '#10b981' : '#f59e0b'} />
            </div>
          </div>
        </motion.div>

        {/* Last Donation */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="stat-card" style={{ borderTop: '3px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.5rem' }}>Last Donation</p>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#0f172a', fontFamily: "'Poppins',sans-serif", margin: 0 }}>
                {profile?.lastDonationDate
                  ? new Date(profile.lastDonationDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                  : 'No donations yet'}
              </h3>
              {daysSinceLast !== null && <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '0.3rem 0 0' }}>{daysSinceLast} days ago</p>}
            </div>
            <div style={{ width: 48, height: 48, background: '#eff6ff', borderRadius: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #bfdbfe' }}>
              <MdCalendarToday size={22} color="#3b82f6" />
            </div>
          </div>
        </motion.div>

        {/* Blood Group */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.26 }}
          className="stat-card" style={{ borderTop: '3px solid #dc2626' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 0.5rem' }}>Blood Group</p>
              <h3 style={{ fontSize: '2.2rem', fontWeight: 900, color: '#dc2626', fontFamily: "'Poppins',sans-serif", margin: 0, lineHeight: 1 }}>{profile?.bloodGroup || '—'}</h3>
              <p style={{ fontSize: '0.72rem', color: '#94a3b8', margin: '0.3rem 0 0' }}>Your blood type</p>
            </div>
            <div style={{ width: 48, height: 48, background: '#fef2f2', borderRadius: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #fecaca' }}>
              <MdBloodtype size={24} color="#dc2626" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Wait Timer (when not eligible) ── */}
      {!canDonate && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.875rem',
            background: 'linear-gradient(135deg,#fffbeb,#fff)',
            border: '1.5px solid #fde68a', borderLeft: '4px solid #f59e0b',
            borderRadius: '1rem', padding: '1rem 1.25rem', marginBottom: '1.75rem',
          }}>
          <div style={{ width: 42, height: 42, borderRadius: '0.75rem', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <MdTimer size={22} color="#f59e0b" />
          </div>
          <div>
            <div style={{ fontWeight: 700, color: '#b45309', fontSize: '0.9rem' }}>Not yet eligible to donate</div>
            <div style={{ color: '#6b7280', fontSize: '0.8rem' }}>
              Wait <strong>{daysUntilNext} more days</strong> — 90-day gap required between donations.
            </div>
          </div>
        </motion.div>
      )}

      {/* ── Donation History Table ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}
        className="glass-card" style={{ marginBottom: '1.75rem', overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#dc2626' }} />
          <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>
            Donation History
          </h3>
          {profile?.donationHistory?.length > 0 && (
            <span style={{ marginLeft: 'auto', background: '#fef2f2', color: '#dc2626', fontSize: '0.72rem', fontWeight: 700, padding: '0.2rem 0.625rem', borderRadius: '999px' }}>
              {profile.donationHistory.length} records
            </span>
          )}
        </div>
        {!profile?.donationHistory?.length ? (
          <div style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#fef2f2,#fff)', border: '2px solid #fecaca', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.875rem', fontSize: '1.75rem' }}>🩸</div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', fontWeight: 500 }}>No donations recorded yet. Be the first hero!</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Date</th>
                  <th>Units</th>
                  <th>Hospital</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {[...profile.donationHistory].reverse().map((d, i) => (
                  <tr key={i}>
                    <td style={{ color: '#94a3b8', fontSize: '0.8rem', fontWeight: 600 }}>{profile.donationHistory.length - i}</td>
                    <td style={{ fontWeight: 600, color: '#0f172a' }}>{new Date(d.donationDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                    <td>
                      <span style={{ background: '#fef2f2', color: '#dc2626', fontWeight: 800, padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.82rem' }}>
                        {d.units} units
                      </span>
                    </td>
                    <td style={{ color: '#374151' }}>{d.hospital || '—'}</td>
                    <td style={{ color: '#94a3b8', fontSize: '0.82rem' }}>{d.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* ── Blood Inventory ── */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f8fafc', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
          <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', margin: 0 }}>
            Current Blood Bank Availability
          </h3>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.72rem', color: '#10b981', fontWeight: 700 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', animation: 'live-pulse 1.5s infinite' }} />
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

export default DonorDashboard;
