const mongoose = require('mongoose');
const Doctor = require('./src/models/Doctor');

async function approveDoctors() {
  try {
    await mongoose.connect('mongodb://localhost:27017/healthcare_db');
    console.log('Connected to MongoDB\n');
    
    const result = await Doctor.updateMany(
      { isApproved: false },
      { isApproved: true }
    );
    
    console.log(`✅ Approved ${result.modifiedCount} doctors`);
    
    // Verify
    const doctors = await Doctor.find();
    console.log(`\nTotal doctors: ${doctors.length}`);
    doctors.forEach(d => {
      console.log(`- ${d.specialization}: ${d.isApproved ? 'Approved' : 'Pending'}`);
    });
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

approveDoctors();