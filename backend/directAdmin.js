const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function directAdmin() {
  try {
    await mongoose.connect('mongodb://localhost:27017/healthcare_db');
    console.log('Connected');
    
    const User = require('./src/models/User');
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Admin@123456', salt);
    
    const admin = new User({
      name: 'Super Admin',
      email: 'superadmin@healthcare.com',
      password: hashedPassword,
      phone: '1234567890',
      role: 'admin',
      isActive: true
    });
    
    await admin.save();
    console.log('Admin created!');
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err);
  }
}

directAdmin();