const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  employeeId: {
    type: String,
    required: true,
    unique: true
  },
  position: {
    type: String,
    enum: ['super_admin', 'hospital_admin', 'department_head', 'receptionist'],
    default: 'hospital_admin'
  },
  permissions: {
    type: [String],
    default: ['manage_doctors', 'manage_patients', 'view_reports']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Admin', adminSchema);