const mongoose = require('mongoose');

async function testDB() {
  try {
    await mongoose.connect('mongodb://localhost:27017/healthcare_db');
    console.log('✅ Connected to MongoDB');
    
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('Collections:', collections.map(c => c.name));
    
    const User = require('./src/models/User');
    const users = await User.find({});
    console.log(`\nTotal users: ${users.length}`);
    
    users.forEach(u => {
      console.log(`- ${u.email} (${u.role})`);
    });
    
    await mongoose.disconnect();
  } catch (err) {
    console.error('Error:', err.message);
  }
}

testDB();