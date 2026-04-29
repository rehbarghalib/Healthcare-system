// backend/src/routes/patientRoutes.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  // Auth
  patientRegister,
  patientLogin,

  // Profile
  getPatientProfile,
  updatePatientProfile,

  // Doctors
  getDoctorsForPatients,

  // Appointments
  bookAppointment,
  getPatientAppointments,
  getUpcomingAppointments,
  cancelAppointment,
  deleteAppointment,

  // Prescriptions
  getPatientPrescriptions,
  deletePrescription,

  // Dashboard
  getPatientDashboardStats,
  
  // Preferences
  getPatientPreferences,
  updatePatientPreferences,
  
  // Password
  changePatientPassword
} = require('../controllers/patientController');

// ==================== PUBLIC ROUTES ====================
router.post('/register', patientRegister);
router.post('/login', patientLogin);

// ==================== PROTECTED ROUTES ====================
router.use(protect);
router.use(authorize('patient'));

// Dashboard
router.get('/dashboard/stats', getPatientDashboardStats);

// Profile
router.get('/profile', getPatientProfile);
router.put('/profile', updatePatientProfile);

// Doctors
router.get('/doctors', getDoctorsForPatients);

// Appointments
router.get('/appointments', getPatientAppointments);
router.get('/appointments/upcoming', getUpcomingAppointments);
router.post('/appointments', bookAppointment);
router.put('/appointments/:id/cancel', cancelAppointment);
router.delete('/appointments/:id', deleteAppointment);

// Prescriptions
router.get('/prescriptions', getPatientPrescriptions);
router.delete('/prescriptions/:id', deletePrescription);

// Preferences
router.get('/preferences', getPatientPreferences);
router.put('/preferences', updatePatientPreferences);

// Password
router.post('/change-password', changePatientPassword);

module.exports = router;