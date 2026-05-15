const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');

const User           = require('./models/User');
const Donor          = require('./models/Donor');
const Hospital       = require('./models/Hospital');
const BloodInventory = require('./models/BloodInventory');
const BloodRequest   = require('./models/BloodRequest');

const reset = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('✅ MongoDB connected');

  // Clear everything
  await Promise.all([
    User.deleteMany({}),
    Donor.deleteMany({}),
    Hospital.deleteMany({}),
    BloodInventory.deleteMany({}),
    BloodRequest.deleteMany({}),
  ]);
  console.log('🧹 All data cleared');

  // Create fresh admin — User model pre-save hook hashes the password automatically
  const admin = await User.create({
    name:     'Admin',
    email:    'admin@bloodbank.com',
    password: 'admin123',   // plain text — pre-save hook hashes it
    role:     'admin',
  });
  console.log('✅ Fresh admin created');

  // Create empty inventory slots (0 units)
  const bloodGroups = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
  const adminDoc    = await User.findOne({ role: 'admin' });
  for (const bg of bloodGroups) {
    await BloodInventory.create({
      bloodGroup: bg,
      units: 0,
      minThreshold: 10,
      updatedBy: adminDoc._id,
      history: [{ action: 'added', units: 0, reason: 'System initialized', performedBy: adminDoc._id }],
    });
  }
  console.log('✅ Empty inventory created for all 8 blood groups');

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎉 RESET COMPLETE!');
  console.log('   Login: admin@bloodbank.com / admin123');
  console.log('   All other data cleared — ready for real data!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
  process.exit(0);
};

reset().catch((err) => {
  console.error('❌ Reset failed:', err.message);
  process.exit(1);
});
