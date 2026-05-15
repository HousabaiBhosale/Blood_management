const mongoose = require('mongoose');

/**
 * connectDB — Connects to MongoDB using Mongoose.
 *
 * WHY MONGOOSE?
 *  • Provides a schema-based data model over MongoDB
 *  • Validates data before saving to the database
 *  • Simplifies CRUD with a clean, promise-based API
 *  • Handles connections, pooling, and reconnects automatically
 *
 * HOW MONGODB COMPASS WORKS:
 *  1. Open MongoDB Compass
 *  2. Use connection string: mongodb://127.0.0.1:27017
 *  3. Click Connect
 *  4. Navigate to 'bloodbank' database
 *  5. View collections: users, donors, hospitals, inventories, bloodrequests
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Mongoose 7+ defaults are fine; these are explicit for clarity
      serverSelectionTimeoutMS: 5000,   // timeout after 5s
      socketTimeoutMS: 45000,           // close socket after 45s
    });

    console.log('\n✅ MongoDB Connected Successfully!');
    console.log(`📦 Host     : ${conn.connection.host}`);
    console.log(`🗄️  Database : ${conn.connection.name}`);
    console.log(`🔗 URI      : ${process.env.MONGO_URI}\n`);

  } catch (error) {
    console.error('\n❌ MongoDB Connection Error:', error.message);
    console.error('   Make sure mongod is running: mongod');
    console.error(`   URI: ${process.env.MONGO_URI}\n`);
    process.exit(1);   // kill process — server can't run without DB
  }
};

module.exports = connectDB;
