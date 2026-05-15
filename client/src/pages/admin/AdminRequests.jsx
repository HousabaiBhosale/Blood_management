import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { requestAPI } from '../../services/api';
import { StatusBadge, EmptyState, Pagination } from '../../components/UIComponents';
import Modal from '../../components/Modal';
import { MdSearch, MdCheck, MdClose, MdDelete, MdVisibility } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const PRIORITIES = ['', 'normal', 'urgent', 'emergency'];
const STATUSES   = ['', 'pending', 'approved', 'rejected'];

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [filterStatus, setFilterStatus]   = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [search, setSearch]     = useState('');
  const [page, setPage]         = useState(1);
  const [pages, setPages]       = useState(1);
  const [total, setTotal]       = useState(0);
  const [viewReq, setViewReq]   = useState(null);
  const [noteText, setNoteText] = useState('');

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await requestAPI.getAll({ status: filterStatus, priority: filterPriority, page, limit: 10 });
      setRequests(data.requests || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load requests'); }
    finally { setLoading(false); }
  }, [filterStatus, filterPriority, page]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleApprove = async (id) => {
    try {
      await requestAPI.approve(id, { adminNote: noteText });
      toast.success('✅ Request approved & inventory deducted!');
      setViewReq(null); setNoteText('');
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || 'Approve failed'); }
  };

  const handleReject = async (id) => {
    try {
      await requestAPI.reject(id, { adminNote: noteText || 'Rejected by admin.' });
      toast.success('Request rejected.');
      setViewReq(null); setNoteText('');
      fetchRequests();
    } catch (err) { toast.error(err.response?.data?.message || 'Reject failed'); }
  };

  const handleDelete = async (id) => {
    try {
      await requestAPI.delete(id);
      toast.success('Request deleted.');
      fetchRequests();
    } catch (err) { toast.error('Delete failed'); }
  };

  const textColor = '#1a202c';
  const priorityColors = { emergency: '#dc2626', urgent: '#f59e0b', normal: '#3b82f6' };

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.4rem', color: textColor, margin: 0 }}>
          📋 Blood Requests
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>{total} total requests</p>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass-card" style={{ padding: '1.125rem', marginBottom: '1.25rem', display: 'flex', gap: '0.875rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <select value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
          className="form-input" style={{ width: 'auto', minWidth: 150 }}>
          <option value="">All Statuses</option>
          {STATUSES.filter(Boolean).map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
        </select>
        <select value={filterPriority} onChange={(e) => { setFilterPriority(e.target.value); setPage(1); }}
          className="form-input" style={{ width: 'auto', minWidth: 150 }}>
          <option value="">All Priorities</option>
          {PRIORITIES.filter(Boolean).map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
        </select>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            {[...Array(6)].map((_, i) => <div key={i} className="skeleton" style={{ height: 48, marginBottom: 10 }} />)}
          </div>
        ) : requests.length === 0 ? (
          <EmptyState message="No blood requests found." icon="📋" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Blood Group</th>
                  <th>Units</th>
                  <th>Priority</th>
                  <th>Required Date</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req, i) => (
                  <motion.tr key={req._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem', color: textColor }}>
                        {req.hospitalId?.hospitalName || '—'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{req.hospitalId?.city}</div>
                    </td>
                    <td><div className="blood-badge" style={{ width: 34, height: 34, fontSize: '0.7rem' }}>{req.bloodGroup}</div></td>
                    <td style={{ fontWeight: 700, color: '#dc2626', fontSize: '1rem' }}>{req.unitsRequired}</td>
                    <td>
                      <span style={{
                        padding: '0.2rem 0.625rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700,
                        background: `${priorityColors[req.priority]}18`,
                        color: priorityColors[req.priority],
                        border: `1px solid ${priorityColors[req.priority]}40`,
                        textTransform: 'capitalize',
                      }}>
                        {req.priority === 'emergency' && '🚨 '}{req.priority}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      {req.requiredDate ? new Date(req.requiredDate).toLocaleDateString('en-IN') : '—'}
                    </td>
                    <td><StatusBadge status={req.status} /></td>
                    <td style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      {new Date(req.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => { setViewReq(req); setNoteText(''); }}
                          style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#eff6ff', color: '#1d4ed8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <MdVisibility size={16} />
                        </motion.button>
                        {req.status === 'pending' && (
                          <>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              onClick={() => handleApprove(req._id)}
                              style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#d1fae5', color: '#059669', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <MdCheck size={16} />
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              onClick={() => handleReject(req._id)}
                              style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <MdClose size={16} />
                            </motion.button>
                          </>
                        )}
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => handleDelete(req._id)}
                          style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#fee2e2', color: '#991b1b', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <MdDelete size={16} />
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} pages={pages} onPage={setPage} />
      </motion.div>

      {/* View / Approve / Reject Modal */}
      <Modal isOpen={!!viewReq} onClose={() => setViewReq(null)} title="Request Details" maxWidth={520}>
        {viewReq && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem', marginBottom: '1.25rem' }}>
              {[
                ['Hospital', viewReq.hospitalId?.hospitalName],
                ['Blood Group', viewReq.bloodGroup],
                ['Units Required', viewReq.unitsRequired],
                ['Priority', viewReq.priority],
                ['Patient', viewReq.patientName || '—'],
                ['Age', viewReq.patientAge || '—'],
                ['Reason', viewReq.reason || '—'],
                ['Required Date', viewReq.requiredDate ? new Date(viewReq.requiredDate).toLocaleDateString('en-IN') : '—'],
              ].map(([label, val]) => (
                <div key={label} style={{ background: '#f8fafc', borderRadius: '0.625rem', padding: '0.75rem' }}>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.2rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                  <div style={{ fontWeight: 600, color: textColor, textTransform: 'capitalize' }}>{val}</div>
                </div>
              ))}
            </div>
            <div style={{ marginBottom: '1.25rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#94a3b8', marginBottom: '0.4rem' }}>Admin Note</label>
              <textarea value={noteText} onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note for the hospital..." rows={3}
                className="form-input" style={{ resize: 'vertical' }} />
            </div>
            {viewReq.status === 'pending' && (
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <button onClick={() => handleReject(viewReq._id)} className="btn-secondary"
                  style={{ flex: 1, justifyContent: 'center', borderColor: '#dc2626', color: '#dc2626' }}>
                  ✗ Reject
                </button>
                <button onClick={() => handleApprove(viewReq._id)} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  ✓ Approve
                </button>
              </div>
            )}
            {viewReq.status !== 'pending' && (
              <div style={{ padding: '0.875rem', background: '#f8fafc', borderRadius: '0.625rem', textAlign: 'center' }}>
                <StatusBadge status={viewReq.status} />
                {viewReq.adminNote && <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginTop: '0.5rem' }}>{viewReq.adminNote}</p>}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminRequests;
