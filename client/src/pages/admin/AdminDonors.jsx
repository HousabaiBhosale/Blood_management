import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { donorAPI } from '../../services/api';
import { StatusBadge, Spinner, EmptyState, Pagination } from '../../components/UIComponents';
import Modal from '../../components/Modal';
import { MdSearch, MdEdit, MdDelete, MdAdd, MdFilterList, MdDownload } from 'react-icons/md';
import { FaTint } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useTheme } from '../../context/ThemeContext';

const BLOOD_GROUPS = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const AdminDonors = () => {
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterBG, setFilterBG] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [editDonor, setEditDonor] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [donateModal, setDonateModal] = useState(null);
  const [donateForm, setDonateForm] = useState({ units: 1, hospital: '', notes: '', bloodGroup: '' });

  const textColor = '#1a202c';

  const fetchDonors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await donorAPI.getAll({ bloodGroup: filterBG, city: filterCity, search, page, limit: 10 });
      setDonors(data.donors || []);
      setPages(data.pages || 1);
      setTotal(data.total || 0);
    } catch { toast.error('Failed to load donors'); }
    finally { setLoading(false); }
  }, [filterBG, filterCity, search, page]);

  useEffect(() => { fetchDonors(); }, [fetchDonors]);

  const handleDelete = async () => {
    try {
      await donorAPI.delete(deleteId);
      toast.success('Donor deleted');
      setDeleteId(null);
      fetchDonors();
    } catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await donorAPI.update(editDonor._id, editDonor);
      toast.success('Donor updated');
      setEditDonor(null);
      fetchDonors();
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const handleDonate = async (e) => {
    e.preventDefault();
    if (!donateForm.bloodGroup) { toast.error('Please select blood group'); return; }
    try {
      await donorAPI.recordDonation(donateModal._id, donateForm);
      toast.success('Donation recorded! Inventory updated ✅');
      setDonateModal(null);
      setDonateForm({ units: 1, hospital: '', notes: '', bloodGroup: '' });
      fetchDonors();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // ── CSV Export ─────────────────────────────────────────────
  const exportCSV = async () => {
    try {
      toast.loading('Preparing export...');
      const { data } = await donorAPI.getAll({ bloodGroup: filterBG, city: filterCity, search, limit: 9999 });
      const rows = data.donors || [];
      const headers = ['Name', 'Email', 'Blood Group', 'Age', 'Gender', 'Phone', 'City', 'Total Donations', 'Eligible', 'Last Donation'];
      const csvRows = rows.map((d) => [
        d.userId?.name || '', d.userId?.email || '',
        d.bloodGroup, d.age, d.gender, d.phone, d.city || '',
        d.totalDonations,
        d.isEligible ? 'Yes' : 'No',
        d.lastDonationDate ? new Date(d.lastDonationDate).toLocaleDateString() : 'Never',
      ]);
      const csv = [headers, ...csvRows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `donors_${new Date().toISOString().split('T')[0]}.csv`;
      a.click(); URL.revokeObjectURL(url);
      toast.dismiss(); toast.success(`Exported ${rows.length} donors!`);
    } catch { toast.dismiss(); toast.error('Export failed'); }
  };



  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.4rem', color: textColor, margin: 0 }}>
            🩸 Donor Management
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>{total} donors registered</p>
        </div>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={exportCSV}
          className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 700 }}>
          <MdDownload size={18} /> Export CSV
        </motion.button>
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.25rem', display: 'flex', gap: '0.875rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
          <MdSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={18} />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search name, email, city..." className="form-input" style={{ paddingLeft: 38 }} />
        </div>
        <select value={filterBG} onChange={(e) => { setFilterBG(e.target.value); setPage(1); }} className="form-input" style={{ width: 'auto', minWidth: 130 }}>
          <option value="">All Blood Groups</option>
          {BLOOD_GROUPS.filter(Boolean).map(bg => <option key={bg} value={bg}>{bg}</option>)}
        </select>
        <input value={filterCity} onChange={(e) => { setFilterCity(e.target.value); setPage(1); }}
          placeholder="Filter by city..." className="form-input" style={{ minWidth: 140, maxWidth: 200 }} />
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card" style={{ overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '2rem' }}>
            {[...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 48, marginBottom: 10 }} />)}
          </div>
        ) : donors.length === 0 ? (
          <EmptyState message="No donors found." icon="🩸" />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Donor</th>
                  <th>Blood Group</th>
                  <th>Age / Gender</th>
                  <th>Phone</th>
                  <th>City</th>
                  <th>Donations</th>
                  <th>Eligible</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {donors.map((d, i) => (
                  <motion.tr key={d._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#dc2626,#991b1b)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                          {d.userId?.name?.[0] || '?'}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, color: textColor, fontSize: '0.875rem' }}>{d.userId?.name || '—'}</div>
                          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{d.userId?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><div className="blood-badge" style={{ width: 34, height: 34, fontSize: '0.7rem' }}>{d.bloodGroup}</div></td>
                    <td style={{ color: textColor, fontSize: '0.875rem' }}>{d.age}y / {d.gender}</td>
                    <td style={{ color: '#64748b', fontSize: '0.875rem' }}>{d.phone}</td>
                    <td style={{ color: '#64748b', fontSize: '0.875rem' }}>{d.city || '—'}</td>
                    <td style={{ fontWeight: 600, color: '#dc2626', textAlign: 'center' }}>{d.totalDonations}</td>
                    <td>
                      <span style={{ padding: '0.25rem 0.625rem', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
                        background: d.isEligible ? '#d1fae5' : '#fee2e2', color: d.isEligible ? '#065f46' : '#991b1b' }}>
                        {d.isEligible ? '✓ Eligible' : '✗ Not Eligible'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setEditDonor({ ...d })}
                          style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#eff6ff', color: '#1d4ed8', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <MdEdit size={16} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDonateModal(d)}
                          style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#fef2f2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <FaTint size={14} />
                        </motion.button>
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setDeleteId(d._id)}
                          style={{ width: 32, height: 32, borderRadius: 8, border: 'none', background: '#fee2e2', color: '#dc2626', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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

      {/* Edit Modal */}
      <Modal isOpen={!!editDonor} onClose={() => setEditDonor(null)} title="Edit Donor Profile">
        {editDonor && (
          <form onSubmit={handleUpdate}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
              {[
                { label: 'Age', name: 'age', type: 'number' },
                { label: 'Phone', name: 'phone' },
                { label: 'City', name: 'city' },
                { label: 'Address', name: 'address' },
              ].map(({ label, name, type = 'text' }) => (
                <div key={name}>
                  <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>{label}</label>
                  <input type={type} value={editDonor[name] || ''} onChange={(e) => setEditDonor({ ...editDonor, [name]: e.target.value })}
                    className="form-input" />
                </div>
              ))}
              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Blood Group</label>
                <select value={editDonor.bloodGroup} onChange={(e) => setEditDonor({ ...editDonor, bloodGroup: e.target.value })} className="form-input">
                  {BLOOD_GROUPS.filter(Boolean).map(bg => <option key={bg} value={bg}>{bg}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-muted)', marginBottom: '0.375rem' }}>Eligible</label>
                <select value={editDonor.isEligible} onChange={(e) => setEditDonor({ ...editDonor, isEligible: e.target.value === 'true' })} className="form-input">
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop: '1.25rem', display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setEditDonor(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">💾 Save Changes</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Record Donation Modal */}
      <Modal isOpen={!!donateModal} onClose={() => { setDonateModal(null); setDonateForm({ units: 1, hospital: '', notes: '', bloodGroup: '' }); }} title="Record Donation">
        <form onSubmit={handleDonate}>
          {/* Donor info banner */}
          <div style={{ background: '#fff5f5', border: '1px solid #fed7d7', borderRadius: '0.75rem', padding: '0.875rem 1rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#e53e3e,#c53030)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: '0.85rem', flexShrink: 0 }}>
              {donateModal?.userId?.name?.[0] || '?'}
            </div>
            <div>
              <div style={{ fontWeight: 700, color: '#1a202c', fontSize: '0.9rem' }}>{donateModal?.userId?.name}</div>
              <div style={{ fontSize: '0.75rem', color: '#718096' }}>Recording new donation</div>
            </div>
          </div>

          {/* Blood Group selector (most important field) */}
          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label">🩸 Blood Group Donated <span style={{ color: '#e53e3e' }}>*</span></label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <button
                  key={bg} type="button"
                  onClick={() => setDonateForm({ ...donateForm, bloodGroup: bg })}
                  style={{
                    padding: '0.5rem', borderRadius: '0.625rem', fontWeight: 800, fontSize: '0.85rem', cursor: 'pointer',
                    border: `2px solid ${donateForm.bloodGroup === bg ? '#e53e3e' : '#edf0f4'}`,
                    background: donateForm.bloodGroup === bg ? 'linear-gradient(135deg,#e53e3e,#c53030)' : '#fafbfc',
                    color: donateForm.bloodGroup === bg ? '#fff' : '#4a5568',
                    transition: 'all 0.15s',
                  }}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          {/* Units */}
          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label">Units Donated <span style={{ color: '#e53e3e' }}>*</span></label>
            <input type="number" value={donateForm.units} min={1} max={10}
              onChange={(e) => setDonateForm({ ...donateForm, units: e.target.value })} className="form-input" />
          </div>

          {/* Hospital */}
          <div style={{ marginBottom: '1rem' }}>
            <label className="form-label">Hospital / Camp Name</label>
            <input value={donateForm.hospital} placeholder="e.g. Apollo Hospital, Blood Camp 2026"
              onChange={(e) => setDonateForm({ ...donateForm, hospital: e.target.value })} className="form-input" />
          </div>

          {/* Notes */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label">Notes (optional)</label>
            <input value={donateForm.notes} placeholder="Any additional notes..."
              onChange={(e) => setDonateForm({ ...donateForm, notes: e.target.value })} className="form-input" />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
            <button type="button" onClick={() => setDonateModal(null)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary">🩸 Record Donation</button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Deletion" maxWidth={400}>
        <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
          Are you sure you want to delete this donor? This action <strong>cannot be undone</strong>.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button onClick={() => setDeleteId(null)} className="btn-secondary">Cancel</button>
          <button onClick={handleDelete} className="btn-primary" style={{ background: 'linear-gradient(135deg,#dc2626,#991b1b)' }}>
            🗑 Delete
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDonors;
