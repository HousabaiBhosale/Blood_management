import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { inventoryAPI } from '../../services/api';
import BloodInventoryGrid from '../../components/BloodInventoryGrid';
import { Spinner } from '../../components/UIComponents';
import { MdWarning, MdRefresh } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const HospitalInventory = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading]     = useState(true);
  const { isDark } = useTheme();

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const { data } = await inventoryAPI.getAll();
      setInventory(data.inventory || []);
    } catch { toast.error('Failed to load inventory'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchInventory(); }, []);

  const textColor  = isDark ? '#e2e8f0' : '#1e293b';
  const totalUnits = inventory.reduce((s, i) => s + (i.units || 0), 0);
  const lowGroups  = inventory.filter(i => i.units <= (i.minThreshold || 10));

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.4rem', color: textColor, margin: 0 }}>
            🩸 Blood Inventory
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>Total: {totalUnits} units available</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={fetchInventory} className="btn-secondary" style={{ gap: 6 }}>
          <MdRefresh size={18} /> Refresh
        </motion.button>
      </motion.div>

      {/* Low stock warning for hospital */}
      {lowGroups.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass-card"
          style={{ padding: '1rem 1.25rem', marginBottom: '1.5rem', borderLeft: '4px solid #dc2626' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' }}>
            <MdWarning color="#dc2626" size={20} />
            <strong style={{ color: '#dc2626' }}>Low Stock Notice</strong>
          </div>
          <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '0 0 0.5rem' }}>
            The following blood groups are running critically low. Please plan requests accordingly.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {lowGroups.map(g => (
              <span key={g.bloodGroup} style={{
                padding: '0.2rem 0.625rem', borderRadius: '999px',
                background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)',
                color: '#dc2626', fontWeight: 700, fontSize: '0.8rem',
              }}>
                {g.bloodGroup}: {g.units} units
              </span>
            ))}
          </div>
        </motion.div>
      )}

      {/* Inventory summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.875rem', marginBottom: '1.75rem' }}>
        {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map((bg, i) => {
          const item = inventory.find(inv => inv.bloodGroup === bg) || { units: 0, minThreshold: 10 };
          const isLow = item.units <= (item.minThreshold || 10);
          return (
            <motion.div key={bg} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
              className="glass-card" style={{ padding: '1rem', textAlign: 'center' }}>
              <div className="blood-badge" style={{ margin: '0 auto 0.5rem', width: 44, height: 44, fontSize: '0.8rem' }}>{bg}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: "'Poppins',sans-serif", color: isLow ? '#dc2626' : '#059669', lineHeight: 1 }}>
                {item.units}
              </div>
              <div style={{ fontSize: '0.68rem', color: isLow ? '#dc2626' : '#94a3b8', fontWeight: isLow ? 700 : 400 }}>
                {isLow ? '⚠ Low' : 'units'}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full grid */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
        className="glass-card" style={{ padding: '1.5rem' }}>
        <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.05rem', color: textColor, marginBottom: '1.25rem' }}>
          Detailed Availability
        </h3>
        {loading ? <Spinner /> : <BloodInventoryGrid inventory={inventory} />}
      </motion.div>
    </div>
  );
};

export default HospitalInventory;
