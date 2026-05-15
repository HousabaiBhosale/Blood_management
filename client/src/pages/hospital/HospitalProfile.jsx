import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI, dashboardAPI } from '../../services/api';
import { MdSave, MdEdit, MdLocalHospital, MdLock } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const HospitalProfile = () => {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const [hospital, setHospital] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editPwd, setEditPwd] = useState(false);
  const [form, setForm] = useState({});
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);
  const textColor = isDark ? '#e2e8f0' : '#1e293b';

  useEffect(() => {
    authAPI.getMe().then(({ data }) => {
      setHospital(data.hospital);
      setForm({
        hospitalName: data.hospital?.hospitalName || '',
        phone: data.hospital?.phone || '',
        city: data.hospital?.city || '',
        address: data.hospital?.address || '',
      });
    }).catch(() => toast.error('Failed to load profile'));
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authAPI.updateHospitalProfile(form);
      toast.success('✅ Hospital profile updated!');
      setEditing(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handleUpdatePwd = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await authAPI.updatePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      toast.success('🔐 Password updated!');
      setEditPwd(false);
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Hospital info card */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <div style={{ width: 84, height: 84, borderRadius: '1.25rem', background: 'linear-gradient(135deg,#7c3aed,#5b21b6)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(124,58,237,0.4)', flexShrink: 0 }}>
            <MdLocalHospital color="#fff" size={40} />
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.5rem', color: textColor, margin: 0 }}>
              {hospital?.hospitalName || user?.name}
            </h2>
            <p style={{ color: '#94a3b8', margin: '0.25rem 0', fontSize: '0.875rem' }}>{user?.email}</p>
            <span style={{ padding: '0.25rem 0.875rem', borderRadius: '999px', background: 'linear-gradient(135deg,#7c3aed,#5b21b6)', color: '#fff', fontSize: '0.75rem', fontWeight: 700 }}>
              🏥 HOSPITAL
            </span>
          </div>
        </div>

        {/* Info grid */}
        {!editing ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              {[
                ['Registration No', hospital?.registrationNo || '—'],
                ['Phone', hospital?.phone || '—'],
                ['City', hospital?.city || '—'],
                ['Address', hospital?.address || '—'],
                ['Status', hospital?.approvedStatus || '—'],
              ].map(([label, val]) => (
                <div key={label} style={{ background: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc', borderRadius: '0.75rem', padding: '0.875rem' }}>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                  <div style={{ fontWeight: 600, color: textColor, fontSize: '0.875rem', textTransform: 'capitalize' }}>{val}</div>
                </div>
              ))}
            </div>
            <motion.button whileHover={{ scale: 1.02 }} onClick={() => setEditing(true)} className="btn-primary" style={{ gap: 6 }}>
              <MdEdit size={17} /> Edit Profile
            </motion.button>
          </>
        ) : (
          <motion.form onSubmit={handleUpdate} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '1.25rem' }}>
              {[
                { label: 'Hospital Name', name: 'hospitalName' },
                { label: 'Phone', name: 'phone' },
                { label: 'City', name: 'city' },
                { label: 'Address', name: 'address' },
              ].map(({ label, name }) => (
                <div key={name}>
                  <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.375rem' }}>{label}</label>
                  <input value={form[name] || ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })} className="form-input" />
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary" style={{ gap: 6 }}>
                <MdSave size={17} /> {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </motion.form>
        )}
      </motion.div>

      {/* Change password card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editPwd ? '1.5rem' : 0 }}>
          <div>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.1rem', color: textColor, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MdLock color="#7c3aed" /> Change Password
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>Keep your hospital account secure</p>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => setEditPwd(!editPwd)}
            className={editPwd ? 'btn-secondary' : 'btn-primary'}>
            {editPwd ? 'Cancel' : 'Change'}
          </motion.button>
        </div>
        {editPwd && (
          <motion.form onSubmit={handleUpdatePwd} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {[
              { label: 'Current Password', name: 'currentPassword' },
              { label: 'New Password', name: 'newPassword' },
              { label: 'Confirm Password', name: 'confirmPassword' },
            ].map(({ label, name }) => (
              <div key={name} style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.375rem' }}>{label}</label>
                <input type="password" value={pwd[name]} onChange={(e) => setPwd({ ...pwd, [name]: e.target.value })} className="form-input" placeholder="••••••" />
              </div>
            ))}
            <button type="submit" disabled={saving} className="btn-primary">
              🔐 {saving ? 'Updating...' : 'Update Password'}
            </button>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
};

export default HospitalProfile;
