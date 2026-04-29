// backend/src/routes/doctorRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  doctorLogin,
  getDoctorProfile,
  updateDoctorProfile,
  getTodayAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  addPrescription,
  getPatientHistory,
  changePassword,
  uploadProfilePicture,
  deleteProfilePicture,
  getDoctorPatients,
  getRecentPatients,
  getDashboardStats,
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  getAvailability,
  updateAvailability,
  getDoctorBills,           // ← ADD THIS
  getDoctorEarningsSummary,  // ← ADD THIS
   getDoctorPreferences,
  updateDoctorPreferences
} = require('../controllers/doctorController');

// ==================== PUBLIC ROUTES ====================
router.post('/login', doctorLogin);

// ==================== PROTECTED ROUTES ====================
router.use(protect);

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Profile Routes
router.get('/profile', getDoctorProfile);
router.put('/profile', updateDoctorProfile);
router.post('/change-password', changePassword);
router.post('/upload-profile-picture', uploadProfilePicture);
router.delete('/profile-picture', deleteProfilePicture);

// Patient Routes
router.get('/patients', getDoctorPatients);
router.get('/patients/recent', getRecentPatients);
router.get('/preferences', getDoctorPreferences);
router.put('/preferences', updateDoctorPreferences);

// Appointment Routes
router.get('/appointments/today', getTodayAppointments);
router.get('/appointments', getAllAppointments);
router.put('/appointments/:id/status', updateAppointmentStatus);

// Prescription Routes
router.post('/prescriptions', addPrescription);
router.get('/patients/:patientId/prescriptions', getPatientHistory);

// Notification Routes
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationAsRead);
router.put('/notifications/read-all', markAllNotificationsAsRead);
router.delete('/notifications/:id', deleteNotification);
router.delete('/notifications/all', deleteAllNotifications);

// Availability Routes
router.get('/availability', getAvailability);
router.put('/availability', updateAvailability);

// ==================== BILLING ROUTES (ADD THIS SECTION) ====================
router.get('/bills', getDoctorBills);
router.get('/bills/summary', getDoctorEarningsSummary);

module.exports = router;