import { motion } from 'framer-motion';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const MAX_UNITS = 100;

const levelConfig = {
  critical: { bar: 'linear-gradient(90deg,#ef4444,#dc2626)', badge: '#ef4444', badgeBg: '#fff1f2', text: '#dc2626', label: '⚠ Critical' },
  low:      { bar: 'linear-gradient(90deg,#f59e0b,#d97706)', badge: '#f59e0b', badgeBg: '#fffbeb', text: '#d97706', label: '↓ Low' },
  medium:   { bar: 'linear-gradient(90deg,#3b82f6,#2563eb)', badge: '#3b82f6', badgeBg: '#eff6ff', text: '#2563eb', label: '~ Moderate' },
  high:     { bar: 'linear-gradient(90deg,#10b981,#059669)', badge: '#10b981', badgeBg: '#f0fdf4', text: '#059669', label: '✓ Healthy' },
};

const BloodInventoryGrid = ({ inventory = [] }) => {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem' }}>
      {BLOOD_GROUPS.map((bg, i) => {
        const item = inventory.find((inv) => inv.bloodGroup === bg) || { bloodGroup: bg, units: 0, minThreshold: 10 };
        const pct  = Math.min((item.units / MAX_UNITS) * 100, 100);
        const level = item.units === 0 ? 'critical' : item.units <= (item.minThreshold || 10) ? 'low' : pct < 60 ? 'medium' : 'high';
        const lc   = levelConfig[level];

        return (
          <motion.div key={bg}
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
            whileHover={{ y: -6, boxShadow: '0 14px 40px rgba(0,0,0,0.12)' }}
            style={{
              background: '#fff', borderRadius: '1.25rem', padding: '1.25rem',
              textAlign: 'center', position: 'relative', overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
              border: level === 'critical' ? '1.5px solid #fca5a5' : level === 'low' ? '1.5px solid #fde68a' : '1px solid #eef2f8',
              transition: 'box-shadow 0.25s, transform 0.25s',
            }}
          >
            {/* Top gradient accent bar */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: lc.bar, borderRadius: '1.25rem 1.25rem 0 0' }} />

            {/* Status label */}
            <div style={{
              position: 'absolute', top: 14, right: 10,
              background: lc.badgeBg, color: lc.text,
              fontSize: '0.55rem', fontWeight: 800, padding: '2px 6px',
              borderRadius: '999px', letterSpacing: '0.04em',
            }}>
              {lc.label}
            </div>

            <div style={{ position: 'relative', zIndex: 1, marginTop: '0.25rem' }}>
              {/* Blood type circle */}
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'linear-gradient(135deg, #e53e3e, #9b2c2c)',
                margin: '0 auto 0.75rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 900, fontSize: '1rem',
                fontFamily: "'Poppins',sans-serif",
                boxShadow: '0 6px 18px rgba(229,62,62,0.35)',
              }}>
                {bg}
              </div>

              {/* Unit count */}
              <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: "'Poppins',sans-serif", color: lc.text, lineHeight: 1 }}>
                {item.units}
              </div>
              <div style={{ fontSize: '0.68rem', color: '#94a3b8', margin: '0.2rem 0 0.875rem', fontWeight: 600 }}>
                UNITS
              </div>

              {/* Progress track */}
              <div style={{ height: 6, background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden', marginBottom: '0.375rem' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 1, ease: 'easeOut', delay: i * 0.06 + 0.3 }}
                  style={{ height: '100%', background: lc.bar, borderRadius: '999px' }}
                />
              </div>
              <div style={{ fontSize: '0.62rem', color: '#cbd5e1', fontWeight: 600 }}>
                Min: {item.minThreshold || 10} units
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default BloodInventoryGrid;
