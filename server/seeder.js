/**
 * SEEDER SCRIPT — Direct hash approach (bypasses pre-save middleware)
 * Run with: node seeder.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env'), override: true });

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

// Import models
const User           = require('./models/User');
const Donor          = require('./models/Donor');
const Hospital       = require('./models/Hospital');
const BloodInventory = require('./models/BloodInventory');
const BloodRequest   = require('./models/BloodRequest');

const hashPwd = (p) => Promise.resolve(p); // Pre-save hook handles hashing

const seed = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bloodbank';
  await mongoose.connect(uri);
  console.log('✅ MongoDB connected:', uri);

  // ── Clear all collections ─────────────────────────────────
  await Promise.all([
    User.deleteMany({}),
    Donor.deleteMany({}),
    Hospital.deleteMany({}),
    BloodInventory.deleteMany({}),
    BloodRequest.deleteMany({}),
  ]);
  console.log('🧹 Existing data cleared\n');

  // ── Admin ─────────────────────────────────────────────────
  const adminPwd = await hashPwd('admin123');
  const admin = await User.create({
    name: 'Super Admin',
    email: 'admin@bloodbank.com',
    password: adminPwd,
    role: 'admin',
  });
  console.log('✅ Admin created');

  // ── Donors ────────────────────────────────────────────────
  const donorList = [
    { name: 'Arjun Sharma',   email: 'donor@bloodbank.com',  bg: 'O+',  age: 27, gender: 'Male',   phone: '9876543210', city: 'Mumbai',    isDemo: true },
    { name: 'Priya Patel',    email: 'priya@bloodbank.com',  bg: 'A+',  age: 24, gender: 'Female', phone: '9876543211', city: 'Pune' },
    { name: 'Ravi Kumar',     email: 'ravi@bloodbank.com',   bg: 'B+',  age: 32, gender: 'Male',   phone: '9876543212', city: 'Delhi' },
    { name: 'Sunita Verma',   email: 'sunita@bloodbank.com', bg: 'AB+', age: 29, gender: 'Female', phone: '9876543213', city: 'Bangalore' },
    { name: 'Karan Mehta',    email: 'karan@bloodbank.com',  bg: 'O-',  age: 35, gender: 'Male',   phone: '9876543214', city: 'Chennai' },
    { name: 'Anita Singh',    email: 'anita@bloodbank.com',  bg: 'A-',  age: 22, gender: 'Female', phone: '9876543215', city: 'Hyderabad' },
    { name: 'Deepak Joshi',   email: 'deepak@bloodbank.com', bg: 'B-',  age: 40, gender: 'Male',   phone: '9876543216', city: 'Ahmedabad' },
    { name: 'Meera Nair',     email: 'meera@bloodbank.com',  bg: 'AB-', age: 26, gender: 'Female', phone: '9876543217', city: 'Kochi' },
  ];

  const donorPwd = await hashPwd('donor123');
  for (const d of donorList) {
    const u = await User.create({
      name: d.name, email: d.email, password: donorPwd, role: 'donor',
    });
    const donorRecord = await Donor.create({
      userId: u._id, bloodGroup: d.bg, age: d.age,
      gender: d.gender, phone: d.phone, city: d.city,
      address: `${Math.floor(Math.random() * 200) + 1} Main Road`,
      isEligible: true,
    });
    // Add past donation history for first (demo) donor
    if (d.isDemo) {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 100);
      await Donor.findByIdAndUpdate(donorRecord._id, {
        $push: { donationHistory: { donationDate: pastDate, units: 1, hospital: 'Apollo Mumbai' } },
        lastDonationDate: pastDate,
        totalDonations: 1,
      });
    }
    console.log(`  🩸 Donor: ${d.name} (${d.bg})`);
  }

  // ── Hospitals ─────────────────────────────────────────────
  const hospList = [
    { name: 'Apollo Hospital',   email: 'hospital@bloodbank.com', regNo: 'APLO-001', city: 'Mumbai',    phone: '0222345678', isDemo: true },
    { name: 'AIIMS Delhi',       email: 'aiims@bloodbank.com',    regNo: 'AIIM-001', city: 'Delhi',     phone: '0112345678' },
    { name: 'Fortis Healthcare', email: 'fortis@bloodbank.com',   regNo: 'FORT-001', city: 'Bangalore', phone: '0802345678' },
    { name: 'Narayana Health',   email: 'narayana@bloodbank.com', regNo: 'NARY-001', city: 'Kolkata',   phone: '0332345678' },
  ];

  const hospPwd = await hashPwd('hospital123');
  let firstHospId = null;

  for (const h of hospList) {
    const u = await User.create({
      name: h.name, email: h.email, password: hospPwd, role: 'hospital',
    });
    const hospRecord = await Hospital.create({
      userId: u._id, hospitalName: h.name,
      registrationNo: h.regNo, city: h.city, phone: h.phone,
      address: `${Math.floor(Math.random() * 50) + 1} Healthcare Ave`,
      approvedStatus: 'approved',
    });
    if (h.isDemo) firstHospId = hospRecord._id;
    console.log(`  🏥 Hospital: ${h.name}`);
  }

  // ── Blood Inventory ───────────────────────────────────────
  const stocks = [
    { bloodGroup: 'A+',  units: 45, minThreshold: 10 },
    { bloodGroup: 'A-',  units: 8,  minThreshold: 10 },
    { bloodGroup: 'B+',  units: 32, minThreshold: 10 },
    { bloodGroup: 'B-',  units: 5,  minThreshold: 10 },
    { bloodGroup: 'AB+', units: 20, minThreshold: 8  },
    { bloodGroup: 'AB-', units: 3,  minThreshold: 8  },
    { bloodGroup: 'O+',  units: 60, minThreshold: 15 },
    { bloodGroup: 'O-',  units: 7,  minThreshold: 15 },
  ];

  for (const s of stocks) {
    await BloodInventory.create({
      ...s,
      updatedBy: admin._id,
      history: [{ action: 'added', units: s.units, reason: 'Initial stock', performedBy: admin._id }],
    });
    console.log(`  🩸 Stock: ${s.bloodGroup} → ${s.units} units`);
  }

  // ── Sample Blood Requests ─────────────────────────────────
  if (firstHospId) {
    const demoHospUser = await User.findOne({ email: 'hospital@bloodbank.com' });
    const sampleRequests = [
      { bloodGroup: 'O+',  unitsRequired: 3, priority: 'emergency', status: 'pending',  patientName: 'Raj Patel',   reason: 'Emergency surgery' },
      { bloodGroup: 'A+',  unitsRequired: 2, priority: 'urgent',    status: 'approved', patientName: 'Sunita Roy',  reason: 'Post-op recovery' },
      { bloodGroup: 'B+',  unitsRequired: 1, priority: 'normal',    status: 'rejected', patientName: 'Anil Kumar',  reason: 'Elective procedure' },
      { bloodGroup: 'AB+', unitsRequired: 4, priority: 'emergency', status: 'pending',  patientName: 'Maya Sharma', reason: 'Trauma accident' },
    ];
    for (const req of sampleRequests) {
      await BloodRequest.create({
        hospitalId: firstHospId,
        requestedBy: demoHospUser._id,
        ...req,
        reviewedBy: req.status !== 'pending' ? admin._id : null,
        reviewedAt: req.status !== 'pending' ? new Date() : null,
        adminNote: req.status === 'approved' ? 'Stock deducted and dispatched.' : req.status === 'rejected' ? 'Blood group unavailable.' : '',
      });
    }
    console.log('  📋 Sample blood requests created');
  }

  // ── Done ──────────────────────────────────────────────────
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎉 SEEDING COMPLETE! Demo credentials:');
  console.log('   Admin:    admin@bloodbank.com    / admin123');
  console.log('   Donor:    donor@bloodbank.com    / donor123');
  console.log('   Hospital: hospital@bloodbank.com / hospital123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message, err.stack);
  process.exit(1);
});
