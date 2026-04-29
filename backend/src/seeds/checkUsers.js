// backend/seeds/checkUsers.js
const mongoose = require('mongoose');
const User = require('../src/models/User');

async function checkUsers() {
  try {
    console.log('📦 Connecting to MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/healthcare_db');
    console.log('✅ Connected to MongoDB\n');
    
    const users = await User.find({});
    console.log(`📋 Total Users: ${users.length}\n`);
    
    users.forEach((user, index) => {
      console.log(`[${index + 1}] ${user.name}`);
      console.log(`    Email: ${user.email}`);
      console.log(`    Role: ${user.role}`);
      console.log(`    Phone: ${user.phone}`);
      console.log('    ---');
    });
    
    await mongoose.disconnect();
    console.log('\n✅ Done!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkUsers();