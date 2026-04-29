// backend/seeds/createAdmin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');

async function createAdmin() {
  try {
    console.log('📦 Connecting to MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/healthcare_db');
    console.log('✅ Connected to MongoDB\n');
    
    // Check if admin exists
    let admin = await User.findOne({ email: 'superadmin@healthcare.com' });
    
    if (admin) {
      console.log('📋 Admin found:', admin.email);
      console.log('🔄 Updating password...');
      const salt = await bcrypt.genSalt(10);
      admin.password = await bcrypt.hash('Admin@123456', salt);
      await admin.save();
      console.log('✅ Password updated successfully!');
    } else {
      console.log('📋 No admin found. Creating new admin...');
      const salt = await bcrypt.genSalt(10);
      admin = new User({
        name: 'Super Admin',
        email: 'superadmin@healthcare.com',
        password: await bcrypt.hash('Admin@123456', salt),
        phone: '1234567890',
        role: 'admin',
        isActive: true
      });
      await admin.save();
      console.log('✅ Admin created successfully!');
    }
    
    console.log('\n🔐 LOGIN CREDENTIALS:');
    console.log('   Email: superadmin@healthcare.com');
    console.log('   Password: Admin@123456');
    
    await mongoose.disconnect();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createAdmin();