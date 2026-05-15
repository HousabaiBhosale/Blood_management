import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { FaTint } from 'react-icons/fa';
import { MdPerson, MdEmail, MdLock, MdPhone, MdLocationCity, MdLocalHospital, MdVisibility, MdVisibilityOff } from 'react-icons/md';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

/* ── Field component OUTSIDE Register to prevent remount on every keystroke ── */
const F = ({ label, name, type = 'text', placeholder, icon: Icon, required, form, onChange, children, suffix }) => (
  <div style={{ marginBottom: '1rem' }}>
    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
      {label}{required && <span style={{ color: '#dc2626' }}> *</span>}
    </label>
    {children || (
      <div style={{ position: 'relative' }}>
        {Icon && <Icon style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', zIndex: 1 }} size={17} />}
        <input
          type={type} name={name} value={form[name]} placeholder={placeholder}
          onChange={onChange} className="form-input"
          style={{ paddingLeft: Icon ? 38 : 14, paddingRight: suffix ? 42 : 14 }}
        />
        {suffix}
      </div>
    )}
  </div>
);

const Register = () => {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('donor');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    bloodGroup: '', age: '', gender: '', phone: '', address: '', city: '',
    hospitalName: '', registrationNo: '',
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  /* Functional update — avoids stale closure / backspace bug */
  const set = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleStep1 = (e) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!form.name.trim() || !email || !form.password) {
      toast.error('Please fill all required fields'); return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match'); return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters'); return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (role === 'donor' && (!form.bloodGroup || !form.age || !form.gender || !form.phone)) {
      toast.error('Please fill all required fields'); return;
    }
    setLoading(true);
    try {
      /* Trim + lowercase email before sending to prevent false "already registered" */
      const payload = { ...form, email: form.email.trim().toLowerCase(), role };
      const { data } = await authAPI.register(payload);
      login(data.user, data.token);
      toast.success('🎉 Account created! Welcome to BloodBank Pro!');
      navigate(data.user.role === 'donor' ? '/donor/dashboard' : '/hospital/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const eyeBtn = (show, toggle) => (
    <button type="button" onClick={toggle}
      style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center' }}>
      {show ? <MdVisibilityOff size={18} /> : <MdVisibility size={18} />}
    </button>
  );

  return (
    <div style={{
      minHeight: '100vh', fontFamily: "'Inter', sans-serif",
      background: 'linear-gradient(135deg, #fef2f2 0%, #ffffff 40%, #f0f9ff 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem 1rem',
    }}>

      {/* Subtle background decoration */}
      <svg style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}
        viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" fill="none">
        <circle cx="80"  cy="80"  r="130" fill="#fecaca" opacity="0.2"/>
        <circle cx="1380" cy="820" r="160" fill="#bfdbfe" opacity="0.18"/>
        <circle cx="1350" cy="100" r="80"  fill="#a7f3d0" opacity="0.18"/>
        <circle cx="200"  cy="820" r="100" fill="#fde68a" opacity="0.16"/>
      </svg>

      <div style={{ position: 'relative', zIndex: 1, width: '100%', maxWidth: 500 }}>

        {/* ── Brand header ── */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: 52, height: 52, borderRadius: '1rem', margin: '0 auto 0.625rem',
            background: 'linear-gradient(135deg,#dc2626,#991b1b)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(220,38,38,0.3)',
          }}>
            <FaTint color="#fff" size={22} />
          </div>
          <h1 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 900, fontSize: '1.5rem', color: '#0f172a', margin: 0 }}>
            BloodBank <span style={{ color: '#dc2626' }}>Pro</span>
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.8rem', margin: '0.2rem 0 0' }}>
            Create your account — save lives
          </p>
        </motion.div>

        {/* ── Role selector ── */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
          style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {[
            { val: 'donor',    emoji: '🩸', label: 'Donor',    sub: 'Donate blood & save lives',       color: '#dc2626', light: '#fff5f5', border: '#fecaca' },
            { val: 'hospital', emoji: '🏥', label: 'Hospital', sub: 'Request blood for patients',      color: '#2563eb', light: '#eff6ff', border: '#bfdbfe' },
          ].map(({ val, emoji, label, sub, color, light, border }) => (
            <button key={val} type="button" onClick={() => setRole(val)}
              style={{
                flex: 1, padding: '0.875rem 1rem', borderRadius: '1rem', cursor: 'pointer', textAlign: 'left',
                background: role === val ? light : '#fff',
                border: `2px solid ${role === val ? color : '#e8ecf4'}`,
                boxShadow: role === val ? `0 4px 14px ${color}20` : '0 1px 6px rgba(0,0,0,0.04)',
                transition: 'all 0.2s',
              }}>
              <div style={{ fontSize: '1.4rem', marginBottom: '0.2rem' }}>{emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: role === val ? color : '#0f172a' }}>{label}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.1rem' }}>{sub}</div>
            </button>
          ))}
        </motion.div>

        {/* ── Step indicator ── */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.12 }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {[1, 2].map((s) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: step >= s ? '#dc2626' : '#e2e8f4',
                color: step >= s ? '#fff' : '#9ca3af',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.78rem', fontWeight: 700, transition: 'all 0.3s',
              }}>{s}</div>
              <span style={{ fontSize: '0.78rem', color: step >= s ? '#dc2626' : '#9ca3af', fontWeight: 600 }}>
                {s === 1 ? 'Account' : role === 'donor' ? 'Donor Info' : 'Hospital Info'}
              </span>
              {s < 2 && <div style={{ width: 40, height: 2, background: step > s ? '#dc2626' : '#e2e8f4', borderRadius: 2 }} />}
            </div>
          ))}
        </motion.div>

        {/* ── Card ── */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          style={{
            background: '#fff', borderRadius: '1.5rem',
            padding: '2rem 2.25rem',
            boxShadow: '0 20px 60px rgba(0,0,0,0.08)',
            border: '1px solid #eef2f8',
          }}>
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 800, fontSize: '1.3rem', color: '#0f172a', marginBottom: '1.5rem' }}>
                  Create Account 🎉
                </h2>
                <form onSubmit={handleStep1}>
                  <F label="Full Name" name="name" placeholder="John Doe" icon={MdPerson} required form={form} onChange={set} />
                  <F label="Email Address" name="email" type="email" placeholder="you@example.com" icon={MdEmail} required form={form} onChange={set} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <F label="Password" name="password" type={showPass ? 'text' : 'password'} placeholder="Min. 6 chars" icon={MdLock} required form={form} onChange={set}
                      suffix={eyeBtn(showPass, () => setShowPass(v => !v))} />
                    <F label="Confirm Password" name="confirmPassword" type={showConfirm ? 'text' : 'password'} placeholder="Repeat password" icon={MdLock} required form={form} onChange={set}
                      suffix={eyeBtn(showConfirm, () => setShowConfirm(v => !v))} />
                  </div>
                  <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    style={{
                      width: '100%', padding: '0.875rem', borderRadius: '0.875rem', border: 'none',
                      background: 'linear-gradient(135deg,#dc2626,#991b1b)', color: '#fff',
                      fontWeight: 700, fontSize: '1rem', cursor: 'pointer', marginTop: '0.25rem',
                      fontFamily: "'Inter',sans-serif",
                    }}>
                    Continue →
                  </motion.button>
                </form>
              </motion.div>
            ) : (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <button type="button" onClick={() => setStep(1)}
                    style={{ background: '#f8fafc', border: '1px solid #e2e8f4', borderRadius: '0.5rem', padding: '0.3rem 0.875rem', fontSize: '0.8rem', cursor: 'pointer', color: '#6b7280', fontWeight: 600 }}>
                    ← Back
                  </button>
                  <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.1rem', color: '#0f172a', margin: 0 }}>
                    {role === 'donor' ? '🩸 Donor Details' : '🏥 Hospital Details'}
                  </h2>
                </div>

                <form onSubmit={handleSubmit}>
                  {role === 'donor' ? (
                    <>
                      {/* Blood Group */}
                      <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                          Blood Group <span style={{ color: '#dc2626' }}>*</span>
                        </label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                          {BLOOD_GROUPS.map(bg => (
                            <button key={bg} type="button" onClick={() => setForm(prev => ({ ...prev, bloodGroup: bg }))}
                              style={{
                                padding: '0.5rem', borderRadius: '0.625rem', fontWeight: 800, fontSize: '0.875rem', cursor: 'pointer',
                                border: `2px solid ${form.bloodGroup === bg ? '#dc2626' : '#e2e8f4'}`,
                                background: form.bloodGroup === bg ? 'linear-gradient(135deg,#dc2626,#991b1b)' : '#fafbff',
                                color: form.bloodGroup === bg ? '#fff' : '#4a5568', transition: 'all 0.15s',
                              }}>
                              {bg}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <F label="Age" name="age" type="number" placeholder="25" required form={form} onChange={set} />
                        <div style={{ marginBottom: '1rem' }}>
                          <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#374151', marginBottom: '0.35rem' }}>
                            Gender <span style={{ color: '#dc2626' }}>*</span>
                          </label>
                          <select name="gender" value={form.gender} onChange={set} className="form-input">
                            <option value="">Select</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <F label="Phone" name="phone" placeholder="9876543210" icon={MdPhone} required form={form} onChange={set} />
                        <F label="City" name="city" placeholder="Mumbai" icon={MdLocationCity} form={form} onChange={set} />
                      </div>
                      <F label="Address" name="address" placeholder="House No, Street, Area" form={form} onChange={set} />
                    </>
                  ) : (
                    <>
                      <F label="Hospital Name" name="hospitalName" placeholder="Apollo Hospital" icon={MdLocalHospital} required form={form} onChange={set} />
                      <F label="Registration No." name="registrationNo" placeholder="MH-2024-001" required form={form} onChange={set} />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <F label="Phone" name="phone" placeholder="9988776655" icon={MdPhone} required form={form} onChange={set} />
                        <F label="City" name="city" placeholder="Mumbai" icon={MdLocationCity} required form={form} onChange={set} />
                      </div>
                      <F label="Address" name="address" placeholder="Hospital address" form={form} onChange={set} />
                    </>
                  )}

                  <motion.button type="submit" disabled={loading} whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: 0.98 }}
                    style={{
                      width: '100%', padding: '0.875rem', borderRadius: '0.875rem', border: 'none',
                      background: loading ? '#9ca3af' : 'linear-gradient(135deg,#dc2626,#991b1b)',
                      color: '#fff', fontWeight: 700, fontSize: '1rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      fontFamily: "'Inter',sans-serif", marginTop: '0.25rem',
                    }}>
                    {loading ? (
                      <>
                        <span style={{ width: 18, height: 18, border: '2.5px solid rgba(255,255,255,0.35)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', display: 'inline-block' }} />
                        Creating account...
                      </>
                    ) : '🎉 Create Account'}
                  </motion.button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <p style={{ textAlign: 'center', marginTop: '1.25rem', color: '#6b7280', fontSize: '0.875rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#dc2626', fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link>
        </p>

      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default Register;
