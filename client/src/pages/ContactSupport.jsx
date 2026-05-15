import { useState } from 'react';
import { motion } from 'framer-motion';
import { MdEmail, MdPhone, MdLocationOn, MdSend, MdCheckCircle } from 'react-icons/md';
import { FaTint, FaHeadset } from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';

const ContactSupport = () => {
  const { isDark } = useTheme();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const textColor = isDark ? '#e2e8f0' : '#1e293b';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { toast.error('Please fill all required fields.'); return; }
    setSending(true);

    // Build mailto link — opens user's default email app pre-filled
    const subject = encodeURIComponent(form.subject || 'BloodBank Pro Support Request');
    const body = encodeURIComponent(
      `Name: ${form.name}\nFrom: ${form.email}\n\n${form.message}`
    );
    const mailtoLink = `mailto:support@bloodbankpro.com?subject=${subject}&body=${body}`;
    window.open(mailtoLink, '_blank');

    await new Promise((r) => setTimeout(r, 800));
    setSending(false);
    setSent(true);
    toast.success('✅ Your email client has opened. Please send the email to complete your request.');
  };

  const contacts = [
    { icon: MdEmail,      label: 'Email',    value: 'support@bloodbankpro.com',    color: '#dc2626', href: 'mailto:support@bloodbankpro.com' },
    { icon: MdPhone,      label: 'Hotline',  value: '+91 1800-BLOOD-BANK',          color: '#059669', href: 'tel:+911800BLOODBANK' },
    { icon: MdLocationOn, label: 'Address',  value: 'Blood Bank HQ, Mumbai, India', color: '#7c3aed', href: null },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.4rem', color: textColor, margin: 0, display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
          <FaHeadset color="#dc2626" /> Contact Support
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>
          Have a question or issue? Our support team is available 24/7.
        </p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
        {/* ── Contact form ── */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}
          className="glass-card" style={{ padding: '2rem' }}>
          <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1.1rem', color: textColor, marginBottom: '1.5rem', marginTop: 0 }}>
            📨 Send a Message
          </h3>

          {sent ? (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              style={{ textAlign: 'center', padding: '2rem' }}>
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: 2, duration: 0.5 }}>
                <MdCheckCircle color="#059669" size={64} />
              </motion.div>
              <h3 style={{ color: '#059669', fontFamily: "'Poppins',sans-serif", fontWeight: 700, margin: '1rem 0 0.5rem' }}>
                Email Client Opened!
              </h3>
              <p style={{ color: '#6b7280', fontSize: '0.875rem', lineHeight: 1.6 }}>
                Your message was prepared and your email client was opened.<br />
                Please click <strong>Send</strong> in your email app to complete.
              </p>
              <motion.button whileHover={{ scale: 1.02 }} onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                className="btn-primary" style={{ marginTop: '1.25rem' }}>
                Send Another
              </motion.button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit}>
              {[
                { label: 'Your Name *',     name: 'name',    placeholder: 'John Doe' },
                { label: 'Your Email *',    name: 'email',   placeholder: 'you@example.com', type: 'email' },
                { label: 'Subject',         name: 'subject', placeholder: 'e.g. Blood request issue' },
              ].map(({ label, name, placeholder, type = 'text' }) => (
                <div key={name} style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>{label}</label>
                  <input type={type} value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                    placeholder={placeholder} className="form-input" />
                </div>
              ))}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '0.375rem' }}>Message *</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Describe your issue or question in detail..." rows={5}
                  className="form-input" style={{ resize: 'vertical' }} />
              </div>

              {/* Info note */}
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '0.75rem', padding: '0.625rem 0.875rem', marginBottom: '1rem', fontSize: '0.78rem', color: '#1d4ed8', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>ℹ️</span>
                <span>Clicking "Send Message" will open your email app pre-filled with your message to <strong>support@bloodbankpro.com</strong></span>
              </div>

              <motion.button type="submit" disabled={sending} className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', gap: 8 }}
                whileHover={{ scale: sending ? 1 : 1.02 }} whileTap={{ scale: 0.97 }}>
                <MdSend size={18} /> {sending ? 'Opening email...' : 'Send Message'}
              </motion.button>
            </form>
          )}
        </motion.div>

        {/* ── Contact info + FAQ ── */}
        <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>

          {/* Direct contact */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1rem', color: textColor, marginBottom: '1.25rem', marginTop: 0 }}>
              📞 Direct Contact
            </h3>
            {contacts.map(({ icon: Icon, label, value, color, href }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ width: 44, height: 44, borderRadius: '0.75rem', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={20} color={color} />
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                  {href ? (
                    <a href={href} style={{ fontWeight: 600, fontSize: '0.875rem', color, textDecoration: 'none' }}
                      onMouseEnter={e => e.target.style.textDecoration = 'underline'}
                      onMouseLeave={e => e.target.style.textDecoration = 'none'}>
                      {value}
                    </a>
                  ) : (
                    <div style={{ fontWeight: 600, fontSize: '0.875rem', color: textColor }}>{value}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* FAQ */}
          <div className="glass-card" style={{ padding: '1.75rem' }}>
            <h3 style={{ fontFamily: "'Poppins',sans-serif", fontWeight: 700, fontSize: '1rem', color: textColor, marginBottom: '1.25rem', marginTop: 0 }}>
              ❓ Common Questions
            </h3>
            {[
              { q: 'How do I request emergency blood?', a: 'Go to My Requests → New Request → Select Emergency priority.' },
              { q: 'When is blood stock updated?',      a: 'Immediately when admin approves a request or records a donation.' },
              { q: 'How long for admin to approve?',    a: 'Usually within 1-2 hours. Emergency requests are prioritized.' },
              { q: 'Can I edit my hospital profile?',   a: 'Yes — go to Hospital Profile and click Edit Profile.' },
            ].map(({ q, a }) => (
              <div key={q} style={{ marginBottom: '1rem', paddingBottom: '1rem', borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9'}` }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: textColor, marginBottom: '0.3rem' }}>🔹 {q}</div>
                <div style={{ fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>{a}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ContactSupport;
