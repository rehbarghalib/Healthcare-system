const mongoose = require('mongoose');

const adminSettingsSchema = new mongoose.Schema({
  // General Settings
  hospitalName: {
    type: String,
    default: 'Healthcare System'
  },
  hospitalLogo: {
    type: String,
    default: ''
  },
  contactEmail: {
    type: String,
    default: 'admin@healthcare.com'
  },
  contactPhone: {
    type: String,
    default: '+91 1234567890'
  },
  address: {
    type: String,
    default: '123 Healthcare Street, Medical District, City - 123456'
  },
  
  // System Settings
  currency: {
    type: String,
    default: '₹'
  },
  taxPercentage: {
    type: Number,
    default: 0
  },
  dateFormat: {
    type: String,
    enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY/MM/DD'],
    default: 'DD/MM/YYYY'
  },
  timeFormat: {
    type: String,
    enum: ['12hr', '24hr'],
    default: '12hr'
  },
  
  // Notification Settings
  emailNotifications: {
    type: Boolean,
    default: true
  },
  smsNotifications: {
    type: Boolean,
    default: false
  },
  appointmentReminders: {
    type: Boolean,
    default: true
  },
  
  // Payment Settings
  paymentGateway: {
    type: String,
    enum: ['razorpay', 'stripe', 'none'],
    default: 'none'
  },
  razorpayKey: {
    type: String,
    default: ''
  },
  razorpaySecret: {
    type: String,
    default: ''
  },
  
  // Working Hours
  workingHours: {
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '17:00' },
    weekendDays: [{ type: String, default: ['Saturday', 'Sunday'] }]
  },
  
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AdminSettings', adminSettingsSchema);
