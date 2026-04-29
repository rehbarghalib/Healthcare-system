// backend/src/models/Prescription.js
const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  appointmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment'
  },
  diagnosis: {
    type: String,
    required: true
  },
  symptoms: [{
    type: String
  }],
  vitalSigns: {
    bloodPressure: { type: String, default: '' },
    temperature: { type: String, default: '' },
    heartRate: { type: String, default: '' },
    weight: { type: String, default: '' }
  },
  allergies: {
    type: String,
    default: ''
  },
  medicines: [{
    name: { type: String, default: '' },
    dosage: { type: String, default: '' },
    frequency: { type: String, default: '' },
    duration: { type: String, default: '' },
    instructions: { type: String, default: '' },
    timing: { type: String, default: '' }
  }],
  tests: [{
    type: String
  }],
  notes: {
    type: String,
    default: ''
  },
  followUpDate: {
    type: Date
  },
  date: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// REMOVE or COMMENT OUT this pre-save middleware - it's causing the error
// prescriptionSchema.pre('save', function(next) {
//   this.updatedAt = Date.now();
//   next();
// });

module.exports = mongoose.model('Prescription', prescriptionSchema);