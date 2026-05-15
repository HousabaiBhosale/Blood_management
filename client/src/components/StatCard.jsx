import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const StatCard = ({ title, value, icon: Icon, color = '#e53e3e', subtitle, delay = 0, trend }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const num = parseInt(value) || 0;
    if (num === 0) { setDisplayValue(0); return; }
    let start = 0;
    const step = Math.ceil(num / 40);
    const timer = setInterval(() => {
      start += step;
      if (start >= num) { setDisplayValue(num); clearInterval(timer); }
      else setDisplayValue(start);
    }, 25);
    return () => clearInterval(timer);
  }, [value]);

  // Derive tint from color
  const tintMap = {
    '#e53e3e': '#fff5f5', '#dc2626': '#fff5f5',
    '#8b5cf6': '#f5f3ff', '#7c3aed': '#f5f3ff',
    '#3b82f6': '#eff6ff', '#2563eb': '#eff6ff', '#0369a1': '#eff6ff', '#4299e1': '#eff6ff',
    '#f59e0b': '#fffbeb', '#d97706': '#fffbeb', '#d69e2e': '#fffbeb',
    '#10b981': '#f0fdf4', '#059669': '#f0fdf4', '#38a169': '#f0fdf4',
  };
  const tint = tintMap[color] || '#f8fafc';

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: 'easeOut' }}
      whileHover={{ y: -5, boxShadow: `0 16px 40px ${color}22` }}
      className="stat-card"
    >
      {/* Decorative blob */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 90, height: 90, borderRadius: '50%',
        background: `${color}0e`, pointerEvents: 'none',
      }} />
      {/* Bottom accent bar */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 3,
        background: `linear-gradient(90deg, ${color}, ${color}44)`,
        borderRadius: '0 0 1rem 1rem',
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
        <div>
          <p style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 700, marginBottom: '0.625rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {title}
          </p>
          <h2 style={{
            fontSize: '2.2rem', fontWeight: 900,
            fontFamily: "'Poppins',sans-serif",
            color: color, lineHeight: 1,
            marginBottom: '0.375rem',
          }}>
            {typeof value === 'string' && isNaN(value) ? value : displayValue.toLocaleString()}
          </h2>
          {subtitle && <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0 }}>{subtitle}</p>}
          {trend !== undefined && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 3,
              fontSize: '0.7rem', fontWeight: 700, marginTop: '0.5rem',
              color: trend >= 0 ? '#10b981' : '#e53e3e',
              background: trend >= 0 ? '#f0fdf4' : '#fff5f5',
              padding: '0.15rem 0.5rem', borderRadius: '999px',
            }}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% this month
            </span>
          )}
        </div>

        {/* Icon */}
        <div style={{
          width: 52, height: 52, borderRadius: '1rem',
          background: tint, border: `1.5px solid ${color}20`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0, boxShadow: `0 4px 12px ${color}14`,
        }}>
          <Icon size={26} color={color} />
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
