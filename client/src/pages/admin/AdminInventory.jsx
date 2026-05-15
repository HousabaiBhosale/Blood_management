import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { inventoryAPI } from '../../services/api';
import BloodInventoryGrid from '../../components/BloodInventoryGrid';
import Modal from '../../components/Modal';
import { Spinner } from '../../components/UIComponents';
import { MdAdd, MdRemove, MdTune, MdWarning } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const AdminInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'add' | 'remove' | 'adjust'
  const [form, setForm] = useState({ bloodGroup: 'A+', units: 1, reason: '', action: 'added' });
  const fetchInventory = useCallback(async () => {
    setLoading(true);
    try {
      const [invRes, alertsRes] = await Promise.all([
        inventoryAPI.getAll(),
        inventoryAPI.getAlerts(),
      ]);
      setInventory(invRes.data.inventory || []);
      setAlerts(alertsRes.data.alerts || []);
    } catch { toast.error('Failed to load inventory'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchInventory(); }, [fetchInventory]);

  const openModal = (action) => {
    setForm({ bloodGroup: 'A+', units: 1, reason: '', action });
    setModal(action);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await inventoryAPI.upsert({ ...form, units: Number(form.units) });
      toast.success(`Blood stock ${form.action} successfully! 🩸`);
      setModal(null);
      fetchInventory();
    } catch (err) { toast.error(err.response?.data?.message || 'Operation failed'); }
  };

  const textColor = '#1a202c';
  const totalUnits = inventory.reduce((s, i) => s + (i.units || 0), 0);

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.4rem', color: textColor, margin: 0 }}>
            🩸 Blood Inventory
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>Total: {totalUnits} units in stock</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => openModal('added')}
            className="btn-primary" style={{ gap: 6 }}>
            <MdAdd size={20} /> Add Stock
          </motion.button>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => openModal('removed')}
            className="btn-secondary" style={{ gap: 6 }}>
            <MdRemove size={18} /> Remove
          </motion.button>
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => openModal('adjusted')}
            className="btn-secondary" style={{ gap: 6 }}>
            <MdTune size={18} /> Adjust
          </motion.button>
        </div>
      </motion.div>

      {/* Low Stock Alerts */}
      {alerts.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass-card"
          style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem', borderLeft: '4px solid #dc2626' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.625rem' }}>
            <MdWarning color="#dc2626" size={20} />
            <strong style={{ color: '#dc2626', fontSize: '0.9rem' }}>Low Stock Alert — {alerts.length} group(s)</strong>
          </div>
          <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
            {alerts.map((a) => (
              <span key={a.bloodGroup} style={{
                padding: '0.25rem 0.75rem', borderRadius: '999px',
                background: 'rgba(220,38,38,0.12)', border: '1px solid rgba(220,38,38,0.35)',
                color: '#dc2626', fontWeight: 700, fontSize: '0.8rem',
              }}>
                {a.bloodGroup}: {a.units} units
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Inventory Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.875rem', marginBottom: '1.75rem' }}>
        {BLOOD_GROUPS.map((bg, i) => {
          const item = inventory.find((inv) => inv.bloodGroup === bg) || { units: 0, minThreshold: 10 };
          return (
            <motion.div key={bg} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04 }}
              className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
              <div className="blood-badge" style={{ margin: '0 auto 0.5rem', width: 44, height: 44, fontSize: '0.8rem' }}>{bg}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: item.units <= item.minThreshold ? '#dc2626' : '#059669', fontFamily: "'Poppins',sans-serif" }}>
                {item.units}
              </div>
              <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>units</div>
            </motion.div>
          );
        })}
      </div>

      {/* Full Grid */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.05rem', color: textColor, marginBottom: '1.25rem' }}>
          Detailed Inventory View
        </h3>
        {loading ? <Spinner /> : <BloodInventoryGrid inventory={inventory} />}
      </motion.div>

      {/* Add/Remove/Adjust Modal */}
      <Modal isOpen={!!modal} onClose={() => setModal(null)} title={
        modal === 'added' ? '➕ Add Blood Stock'
          : modal === 'removed' ? '➖ Remove Blood Stock'
          : '🔧 Adjust Blood Stock'
      } maxWidth={440}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
          <label className="form-label">🩸 Blood Group <span style={{ color: '#e53e3e' }}>*</span></label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '0.5rem' }}>
              {BLOOD_GROUPS.map((bg) => (
                <button key={bg} type="button"
                  onClick={() => setForm({ ...form, bloodGroup: bg })}
                  style={{
                    padding: '0.5rem', borderRadius: '0.625rem', fontWeight: 800,
                    fontSize: '0.85rem', cursor: 'pointer',
                    border: `2px solid ${form.bloodGroup === bg ? '#e53e3e' : '#edf0f4'}`,
                    background: form.bloodGroup === bg ? 'linear-gradient(135deg,#e53e3e,#c53030)' : '#fafbfc',
                    color: form.bloodGroup === bg ? '#fff' : '#4a5568',
                    transition: 'all 0.15s',
                  }}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.4rem' }}>
              Units {modal === 'adjusted' ? '(set to)' : modal === 'removed' ? '(to remove)' : '(to add)'}
            </label>
            <input type="number" min="1" value={form.units}
              onChange={(e) => setForm({ ...form, units: e.target.value })} className="form-input" />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.4rem' }}>Reason / Note</label>
            <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g. Donation camp, patient use..." className="form-input" />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setModal(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">✅ Confirm</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminInventory;
