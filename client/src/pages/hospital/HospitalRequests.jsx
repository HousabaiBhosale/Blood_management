import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { requestAPI } from '../../services/api';
import { StatusBadge, EmptyState, Pagination } from '../../components/UIComponents';
import Modal from '../../components/Modal';
import { MdAdd } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const HospitalRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [total, setTotal]       = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    bloodGroup: '', unitsRequired: 1, priority: 'normal',
    patientName: '', patientAge: '', reason: '', requiredDate: '',
  });


  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await requestAPI.getAll({ page, limit: 10 });
      setRequests(data.requests || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load requests'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  // Auto-refresh every 15 seconds
  useEffect(() => {
    const interval = setInterval(fetchRequests, 15000);
    return () => clearInterval(interval);
  }, [fetchRequests]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.bloodGroup || !form.unitsRequired) { toast.error('Fill required fields'); return; }
    setSubmitting(true);
    try {
      await requestAPI.create({ ...form, unitsRequired: Number(form.unitsRequired), patientAge: form.patientAge ? Number(form.patientAge) : undefined });
      toast.success('🩸 Blood request submitted! Admin will review shortly.');
      setShowModal(false);
      setForm({ bloodGroup: '', unitsRequired: 1, priority: 'normal', patientName: '', patientAge: '', reason: '', requiredDate: '' });
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
    finally { setSubmitting(false); }
  };

  const textColor = '#1a202c';
  const priorityColors = { emergency: '#dc2626', urgent: '#f59e0b', normal: '#3b82f6' };

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.4rem', color: textColor, margin: 0 }}>
            📋 My Blood Requests
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>{total} total requests</p>
        </div>
        <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={() => setShowModal(true)} className="btn-primary">
          <MdAdd size={20} /> New Request
        </motion.button>
      </motion.div>

      {/* Requests table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 48, marginBottom: 10 }} />)}
          </div>
        ) : requests.length === 0 ? (
          <EmptyState message="No blood requests yet. Click 'New Request' to get started." icon="💉" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Priority</th>
                  <th>Patient</th>
                  <th>Required Date</th>
                  <th>Status</th>
                  <th>Admin Note</th>
                  <th>Submitted</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req, i) => (
                  <motion.tr key={req._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <td><div className="blood-badge" style={{ width: 34, height: 34, fontSize: '0.7rem' }}>{req.bloodGroup}</div></td>
                    <td style={{ fontWeight: 700, color: '#dc2626', fontSize: '1rem' }}>{req.unitsRequired}</td>
                    <td>
                      <span style={{ padding: '0.2rem 0.625rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700,
                        background: `${priorityColors[req.priority]}18`, color: priorityColors[req.priority],
                        border: `1px solid ${priorityColors[req.priority]}40`, textTransform: 'capitalize' }}>
                        {req.priority === 'emergency' && '🚨 '}{req.priority}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.875rem', color: textColor }}>{req.patientName || '—'}</td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {req.requiredDate ? new Date(req.requiredDate).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td><StatusBadge status={req.status} /></td>
                    <td style={{ fontSize: '0.8rem', color: '#94a3b8', maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {req.adminNote || '—'}
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      {new Date(req.createdAt).toLocaleDateString('en-IN')}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} pages={pages} onPage={setPage} />
      </motion.div>

      {/* New Request Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="🩸 New Blood Request" maxWidth={540}>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">🩸 Blood Group Needed <span style={{ color: '#e53e3e' }}>*</span></label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                {BLOOD_GROUPS.map((bg) => (
                  <button key={bg} type="button"
                    onClick={() => setForm({ ...form, bloodGroup: bg })}
                    style={{
                      padding: '0.625rem', borderRadius: '0.625rem', fontWeight: 800,
                      fontSize: '0.9rem', cursor: 'pointer',
                      border: `2px solid ${form.bloodGroup === bg ? '#e53e3e' : '#edf0f4'}`,
                      background: form.bloodGroup === bg ? 'linear-gradient(135deg,#e53e3e,#c53030)' : '#fafbfc',
                      color: form.bloodGroup === bg ? '#fff' : '#4a5568',
                      transition: 'all 0.15s',
                    }}
                  >{bg}</button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Units Required *</label>
              <input type="number" min="1" value={form.unitsRequired} onChange={(e) => setForm({ ...form, unitsRequired: e.target.value })} className="form-input" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Priority *</label>
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="form-input">
                <option value="normal">Normal</option>
                <option value="urgent">⚡ Urgent</option>
                <option value="emergency">🚨 Emergency</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Required By <span style={{ color: '#94a3b8', fontWeight: 400 }}>(optional)</span></label>
              <input type="date" value={form.requiredDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setForm({ ...form, requiredDate: e.target.value })} className="form-input" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Patient Name</label>
              <input value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} placeholder="John Doe" className="form-input" />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Patient Age</label>
              <input type="number" min="0" value={form.patientAge} onChange={(e) => setForm({ ...form, patientAge: e.target.value })} placeholder="45" className="form-input" />
            </div>
          </div>
          <div style={{ marginTop: '0.875rem', marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Reason / Notes</label>
            <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="Briefly describe the patient's condition..." rows={3} className="form-input" style={{ resize: 'vertical' }} />
          </div>

          {/* Emergency warning */}
          {form.priority === 'emergency' && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              style={{ background: 'rgba(220,38,38,0.1)', border: '1px solid rgba(220,38,38,0.3)', borderRadius: '0.625rem', padding: '0.75rem 1rem', marginBottom: '1.25rem', fontSize: '0.85rem', color: '#dc2626' }}>
              🚨 <strong>Emergency request</strong> — Admin will be notified immediately.
            </motion.div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <motion.button type="submit" disabled={submitting} className="btn-primary"
              whileHover={{ scale: submitting ? 1 : 1.02 }} whileTap={{ scale: 0.98 }}>
              {submitting ? 'Submitting...' : '🩸 Submit Request'}
            </motion.button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default HospitalRequests;
