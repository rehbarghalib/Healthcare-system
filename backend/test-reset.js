// test-reset.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');
const Doctor = require('./src/models/Doctor');

async function testReset() {
  try {
    await mongoose.connect('mongodb://localhost:27017/your_database_name');
    
    // Find a doctor
    const doctor = await Doctor.findOne().populate('userId');
    if (doctor) {
      console.log('Doctor found:', doctor.userId.email);
      
      // Test password hashing
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('test123', salt);
      console.log('Password hashed successfully');
      
      // Update password
      doctor.userId.password = hashedPassword;
      await doctor.userId.save();
      console.log('Password updated successfully');
    }
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

testReset();