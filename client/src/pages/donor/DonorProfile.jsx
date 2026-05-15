import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { donorAPI } from '../../services/api';
import { Spinner, FormField } from '../../components/UIComponents';
import { MdEdit, MdSave, MdClose } from 'react-icons/md';
import { FaTint } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const DonorProfile = () => {
  const [donor, setDonor]   = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm]     = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const { isDark } = useTheme();

  useEffect(() => {
    donorAPI.getMyProfile()
      .then(({ data }) => { setDonor(data.donor); setForm(data.donor); })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await donorAPI.update(donor._id, form);
      setDonor(data.donor);
      setEditing(false);
      toast.success('Profile updated! ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  const textColor = isDark ? '#e2e8f0' : '#1e293b';

  if (loading) return <Spinner />;
  if (!donor) return <div style={{ color: '#94a3b8', textAlign: 'center', padding: '3rem' }}>Profile not found.</div>;

  const fields = [
    { label: 'Age', name: 'age', type: 'number' },
    { label: 'Phone', name: 'phone' },
    { label: 'City', name: 'city' },
    { label: 'State', name: 'state' },
    { label: 'Address', name: 'address' },
    { label: 'Pincode', name: 'pincode' },
    { label: 'Weight (kg)', name: 'weight', type: 'number' },
    { label: 'Medical Conditions', name: 'medicalConditions' },
  ];

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      {/* Profile card */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1.75rem', flexWrap: 'wrap' }}>
          <motion.div whileHover={{ scale: 1.05 }}
            style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, #dc2626, #991b1b)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(220,38,38,0.4)', flexShrink: 0 }}>
            <FaTint color="#fff" size={36} />
          </motion.div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.5rem', color: textColor, margin: 0 }}>
              {donor.userId?.name}
            </h2>
            <p style={{ color: '#94a3b8', margin: '0.2rem 0', fontSize: '0.9rem' }}>{donor.userId?.email}</p>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <span className="blood-badge" style={{ width: 36, height: 36, fontSize: '0.72rem' }}>{donor.bloodGroup}</span>
              <span style={{ padding: '0.25rem 0.75rem', borderRadius: '999px', background: donor.isEligible ? '#d1fae5' : '#fee2e2', color: donor.isEligible ? '#065f46' : '#991b1b', fontSize: '0.78rem', fontWeight: 600, display: 'flex', alignItems: 'center' }}>
                {donor.isEligible ? '✓ Eligible to Donate' : '✗ Not Eligible'}
              </span>
              <span style={{ padding: '0.25rem 0.75rem', borderRadius: '999px', background: '#eff6ff', color: '#1d4ed8', fontSize: '0.78rem', fontWeight: 600 }}>
                {donor.totalDonations} donations
              </span>
            </div>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setEditing(!editing)}
            className={editing ? 'btn-secondary' : 'btn-primary'} style={{ gap: 6 }}>
            {editing ? <><MdClose size={18}/> Cancel</> : <><MdEdit size={18}/> Edit Profile</>}
          </motion.button>
        </div>

        {/* Info grid or edit form */}
        {!editing ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
            {[
              ['Age', `${donor.age} years`],
              ['Gender', donor.gender],
              ['Phone', donor.phone],
              ['City', donor.city || '—'],
              ['State', donor.state || '—'],
              ['Address', donor.address || '—'],
              ['Weight', donor.weight ? `${donor.weight} kg` : '—'],
              ['Medical Conditions', donor.medicalConditions || 'None'],
              ['Last Donation', donor.lastDonationDate ? new Date(donor.lastDonationDate).toLocaleDateString('en-IN') : 'Never'],
              ['Member Since', new Date(donor.userId?.createdAt || donor.createdAt).toLocaleDateString('en-IN')],
            ].map(([label, val]) => (
              <div key={label} style={{ background: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc', borderRadius: '0.75rem', padding: '0.875rem' }}>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                <div style={{ fontWeight: 600, color: textColor, fontSize: '0.9rem', wordBreak: 'break-word' }}>{val}</div>
              </div>
            ))}
          </div>
        ) : (
          <motion.form onSubmit={handleSave} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.875rem', marginBottom: '1.25rem' }}>
              {fields.map(({ label, name, type = 'text' }) => (
                <div key={name}>
                  <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.375rem' }}>{label}</label>
                  <input type={type} value={form[name] || ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                    className="form-input" />
                </div>
              ))}
              {/* Blood Group */}
              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.375rem' }}>Blood Group</label>
                <select value={form.bloodGroup || ''} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="form-input">
                  {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              {/* Gender */}
              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.375rem' }}>Gender</label>
                <select value={form.gender || ''} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="form-input">
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
              <motion.button type="submit" disabled={saving} className="btn-primary" style={{ gap: 6 }}
                whileHover={{ scale: saving ? 1 : 1.02 }} whileTap={{ scale: 0.98 }}>
                <MdSave size={18} /> {saving ? 'Saving...' : 'Save Profile'}
              </motion.button>
            </div>
          </motion.form>
        )}
      </motion.div>
    </div>
  );
};

export default DonorProfile;
