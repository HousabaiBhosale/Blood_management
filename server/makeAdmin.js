/**
 * Quick script to promote an existing user account to Admin role.
 * Run with: node makeAdmin.js
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const mongoose = require('mongoose');
const User = require('./models/User');

const TARGET_EMAIL = 'bhosaleh9889@gmail.com'; // ← The account to promote

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bloodbank');
  console.log('✅ MongoDB connected');

  const user = await User.findOne({ email: TARGET_EMAIL });
  if (!user) {
    console.log(`❌ No user found with email: ${TARGET_EMAIL}`);
    process.exit(1);
  }

  console.log(`Found user: ${user.name} | Current role: ${user.role}`);

  user.role = 'admin';
  await user.save();

  console.log(`✅ SUCCESS! ${user.name} (${TARGET_EMAIL}) is now an ADMIN.`);
  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
