// ── Status Badge ──────────────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const config = {
    pending:   { bg: '#fef3c7', color: '#92400e', border: '#fcd34d', dot: '#f59e0b', label: 'Pending' },
    approved:  { bg: '#d1fae5', color: '#065f46', border: '#6ee7b7', dot: '#10b981', label: 'Approved' },
    rejected:  { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5', dot: '#e53e3e', label: 'Rejected' },
    emergency: { bg: '#fff1f2', color: '#9f1239', border: '#fda4af', dot: '#e53e3e', label: 'Emergency' },
    urgent:    { bg: '#fffbeb', color: '#b45309', border: '#fcd34d', dot: '#f59e0b', label: 'Urgent' },
    normal:    { bg: '#eff6ff', color: '#1d4ed8', border: '#93c5fd', dot: '#3b82f6', label: 'Normal' },
    active:    { bg: '#d1fae5', color: '#065f46', border: '#6ee7b7', dot: '#10b981', label: 'Active' },
    inactive:  { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1', dot: '#94a3b8', label: 'Inactive' },
  };
  const c = config[status?.toLowerCase()] || config.normal;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '0.2rem 0.65rem', borderRadius: '999px',
      background: c.bg, color: c.color,
      border: `1px solid ${c.border}`,
      fontSize: '0.72rem', fontWeight: 700,
      letterSpacing: '0.02em', whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
      {c.label}
    </span>
  );
};

// ── Spinner ────────────────────────────────────────────────────
export const Spinner = () => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 2rem', gap: '1rem' }}>
    <div style={{ position: 'relative', width: 48, height: 48 }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        border: '3px solid #fee2e2', borderTopColor: '#e53e3e',
        animation: 'spin 0.8s linear infinite',
      }} />
    </div>
    <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0 }}>Loading...</p>
    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
  </div>
);

// ── Empty State ────────────────────────────────────────────────
export const EmptyState = ({ message = 'No data found.', icon = '🔍', action }) => (
  <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
    <div style={{
      width: 72, height: 72, borderRadius: '50%',
      background: 'linear-gradient(135deg,#fff5f5,#ffeef0)',
      border: '2px solid #fed7d7',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      margin: '0 auto 1rem', fontSize: '2rem',
    }}>{icon}</div>
    <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: action ? '1.25rem' : 0, fontWeight: 500 }}>{message}</p>
    {action}
  </div>
);

// ── Pagination ─────────────────────────────────────────────────
export const Pagination = ({ page, pages, onPage }) => {
  if (pages <= 1) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '1.25rem', borderTop: '1px solid #f8fafc' }}>
      <button onClick={() => onPage(page - 1)} disabled={page <= 1} className="pagination-btn">
        ← Prev
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <button key={p} onClick={() => onPage(p)} className={`pagination-btn ${p === page ? 'active' : ''}`}>
          {p}
        </button>
      ))}
      <button onClick={() => onPage(page + 1)} disabled={page >= pages} className="pagination-btn">
        Next →
      </button>
    </div>
  );
};

// ── Form Field ─────────────────────────────────────────────────
export const FormField = ({ label, error, children, required }) => (
  <div style={{ marginBottom: '1.125rem' }}>
    {label && (
      <label className="form-label">
        {label}{required && <span style={{ color: '#e53e3e', marginLeft: 2 }}>*</span>}
      </label>
    )}
    {children}
    {error && <p style={{ color: '#e53e3e', fontSize: '0.75rem', marginTop: '0.3rem' }}>⚠ {error}</p>}
  </div>
);

// ── Blood Group Select ─────────────────────────────────────────
export const BloodGroupSelect = ({ value, onChange, name = 'bloodGroup', ...rest }) => (
  <select name={name} value={value} onChange={onChange} className="form-input" {...rest}>
    <option value="">Select Blood Group</option>
    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
      <option key={bg} value={bg}>{bg}</option>
    ))}
  </select>
);

// ── Info Row ───────────────────────────────────────────────────
export const InfoRow = ({ label, value, icon }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid #f8fafc' }}>
    <span style={{ fontSize: '0.85rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      {icon && <span>{icon}</span>}{label}
    </span>
    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#0f172a' }}>{value || '—'}</span>
  </div>
);

// ── Section Card ───────────────────────────────────────────────
export const SectionCard = ({ title, children, action, style = {} }) => (
  <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', ...style }}>
    {title && (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
        <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1rem', color: '#0f172a', margin: 0 }}>{title}</h3>
        {action}
      </div>
    )}
    {children}
  </div>
);
