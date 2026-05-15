import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { dashboardAPI } from '../../services/api';
import { EmptyState, Pagination } from '../../components/UIComponents';
import Modal from '../../components/Modal';
import { MdSearch, MdDelete, MdLocalHospital } from 'react-icons/md';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const AdminHospitals = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [page, setPage]           = useState(1);
  const [pages, setPages]         = useState(1);
  const [total, setTotal]         = useState(0);
  const [deleteId, setDeleteId]   = useState(null);

  const fetchHospitals = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await dashboardAPI.getHospitals({ search, page, limit: 10 });
      setHospitals(data.hospitals || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load hospitals'); }
    finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { fetchHospitals(); }, [fetchHospitals]);

  const handleDelete = async () => {
    try {
      await dashboardAPI.deleteHospital(deleteId);
      toast.success('Hospital deleted.');
      setDeleteId(null);
      fetchHospitals();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const textColor = '#1a202c';

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.4rem', color: textColor, margin: 0 }}>
          🏥 Hospital Management
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>{total} hospitals registered</p>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass-card" style={{ padding: '1.125rem', marginBottom: '1.25rem', display: 'flex', gap: '0.875rem' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <MdSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or city..." className="form-input" style={{ paddingLeft: 38 }} />
        </div>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 48, marginBottom: 10 }} />)}
          </div>
        ) : hospitals.length === 0 ? (
          <EmptyState message="No hospitals found." icon="🏥" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Registration No</th>
                  <th>City</th>
                  <th>Phone</th>
                  <th>Contact Person</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {hospitals.map((h, i) => (
                  <motion.tr key={h._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <div style={{ width: 38, height: 38, borderRadius: '0.625rem', background: 'linear-gradient(135deg, #4299e1, #2b6cb0)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <MdLocalHospital color="#fff" size={20} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem', color: textColor }}>{h.hospitalName}</div>
                          <div style={{ fontSize: '0.72rem', color: '#94a3b8' }}>{h.email || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize: '0.8rem', color: '#64748b', fontFamily: 'monospace' }}>{h.registrationNo}</td>
                    <td style={{ fontSize: '0.875rem', color: textColor }}>{h.city}</td>
                    <td style={{ fontSize: '0.875rem', color: '#64748b' }}>{h.phone}</td>
                    <td style={{ fontSize: '0.875rem', color: textColor }}>{h.userId?.name || '—'}</td>
                    <td>
                      <span style={{
                        padding: '0.25rem 0.625rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
                        background: h.approvedStatus === 'approved' ? '#d1fae5' : '#fef3c7',
                        color: h.approvedStatus === 'approved' ? '#065f46' : '#92400e',
                        textTransform: 'capitalize',
                      }}>
                        {h.approvedStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                      {new Date(h.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td>
                      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                        onClick={() => setDeleteId(h._id)}
                        style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <MdDelete size={16} />
                      </motion.button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} pages={pages} onPage={setPage} />
      </motion.div>

      {/* Confirm Delete */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Deletion" maxWidth={400}>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
          Are you sure you want to delete this hospital and its associated account? This <strong>cannot be undone</strong>.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-primary">🗑 Delete Hospital</button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminHospitals;
