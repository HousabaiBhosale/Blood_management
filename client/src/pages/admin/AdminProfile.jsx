import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { MdSave, MdEdit, MdAdminPanelSettings, MdLock } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const AdminProfile = () => {
  const { user, login } = useAuth();
  const { isDark } = useTheme();
  const [editInfo, setEditInfo] = useState(false);
  const [editPwd, setEditPwd] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '' });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const textColor = isDark ? '#e2e8f0' : '#1e293b';

  const handleUpdateInfo = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error('Name cannot be empty'); return; }
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile({ name: form.name });
      login({ ...user, name: data.user.name }, localStorage.getItem('token'));
      toast.success('✅ Profile updated!');
      setEditInfo(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handleUpdatePwd = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (pwd.newPassword.length < 6) { toast.error('Min 6 characters'); return; }
    setSaving(true);
    try {
      await authAPI.updatePassword({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword });
      toast.success('🔐 Password updated!');
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setEditPwd(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <div style={{ maxWidth: 680, margin: '0 auto' }}>
      {/* Profile card */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
        {/* Avatar + info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          <motion.div whileHover={{ rotate: 5 }}
            style={{ width: 84, height: 84, borderRadius: '1.25rem', background: 'linear-gradient(135deg,#dc2626,#7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(220,38,38,0.4)', flexShrink: 0 }}>
            <MdAdminPanelSettings color="#fff" size={40} />
          </motion.div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.5rem', color: textColor, margin: 0 }}>{user?.name}</h2>
            <p style={{ color: '#94a3b8', margin: '0.25rem 0', fontSize: '0.9rem' }}>{user?.email}</p>
            <span style={{ padding: '0.25rem 0.875rem', borderRadius: '999px', background: 'linear-gradient(135deg, #dc2626, #7c3aed)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em' }}>
              🔑 ADMIN
            </span>
          </div>
        </div>

        {/* Info fields */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          {[['Role', 'Super Admin'], ['Email', user?.email], ['Member Since', 'BloodBank Pro'], ['Status', '✅ Active']].map(([label, val]) => (
            <div key={label} style={{ background: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc', borderRadius: '0.75rem', padding: '0.875rem' }}>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
              <div style={{ fontWeight: 600, color: textColor, fontSize: '0.9rem' }}>{val}</div>
            </div>
          ))}
        </div>

        {/* Edit name */}
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} onClick={() => setEditInfo(!editInfo)}
          className={editInfo ? 'btn-secondary' : 'btn-primary'} style={{ gap: 6, marginBottom: editInfo ? '1.25rem' : 0 }}>
          <MdEdit size={17} /> {editInfo ? 'Cancel Edit' : 'Edit Name'}
        </motion.button>

        {editInfo && (
          <motion.form onSubmit={handleUpdateInfo} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
            <div style={{ marginBottom: '1rem', marginTop: '0.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.375rem' }}>Display Name</label>
              <input value={form.name} onChange={(e) => setForm({ name: e.target.value })} className="form-input" placeholder="Your full name" />
            </div>
            <button type="submit" disabled={saving} className="btn-primary" style={{ gap: 6 }}>
              <MdSave size={17} /> {saving ? 'Saving...' : 'Save Name'}
            </button>
          </motion.form>
        )}
      </motion.div>

      {/* Change password card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: editPwd ? '1.5rem' : 0 }}>
          <div>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.1rem', color: textColor, margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MdLock color="#dc2626" /> Change Password
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '0.25rem 0 0' }}>Keep your admin account secure</p>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} onClick={() => setEditPwd(!editPwd)}
            className={editPwd ? 'btn-secondary' : 'btn-primary'}>
            {editPwd ? 'Cancel' : 'Change Password'}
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
                <input type="password" value={pwd[name]} onChange={(e) => setPwd({ ...pwd, [name]: e.target.value })}
                  placeholder="••••••" className="form-input" />
              </div>
            ))}
            <button type="submit" disabled={saving} className="btn-primary" style={{ gap: 6 }}>
              <MdLock size={17} /> {saving ? 'Updating...' : 'Update Password'}
            </button>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
};

export default AdminProfile;
