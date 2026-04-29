// backend/src/routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const {
  getAllAppointments,
  updateAppointmentStatusByAdmin,
  deleteAppointmentByAdmin
} = require('../controllers/adminController');
// Add these imports
const {
  getAllBills,
  getBillsByDoctor,
  generateBill,
  updateBillPayment,
  deleteBill,
  getBillingStats,
   getAdminSettings,
  updateAdminSettings,
   changeAdminPassword
} = require('../controllers/adminController');



// ==================== PUBLIC ROUTE (NO AUTHENTICATION) ====================
// Admin Login - MUST be FIRST before any protected routes
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Admin login attempt:', email);
    
    const user = await User.findOne({ email, role: 'admin' });
    
    if (!user) {
      console.log('Admin not found');
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      console.log('Invalid password');
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );
    
    console.log('Admin login successful:', email);
    
    res.json({
      success: true,
      token,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Admin login error:', error);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// ==================== PROTECTED ROUTES (AUTHENTICATION REQUIRED) ====================
const { protect, authorize } = require('../middleware/auth');

// Apply authentication middleware to all routes below
router.use(protect);
router.use(authorize('admin'));

// Admin Controllers
const { 
  createAdmin, 
  getAllAdmins, 
  updateUser
} = require('../controllers/adminController');

// Doctor Controllers
const { 
  getAllDoctors,
  addDoctor,
  toggleDoctorApproval,
  resetDoctorPassword,
  getDoctorById,
  updateDoctor,
  deleteDoctor
} = require('../controllers/doctorController');

// Patient Controllers
const {
  getAllPatients,
  getPatientById,
  updatePatientByAdmin,
  deletePatientByAdmin
} = require('../controllers/patientController');
// ==================== APPOINTMENT MANAGEMENT ====================
router.get('/appointments', getAllAppointments);
router.put('/appointments/:id/status', updateAppointmentStatusByAdmin);
router.delete('/appointments/:id', deleteAppointmentByAdmin);

// ==================== DASHBOARD STATS ====================
router.get('/dashboard/stats', async (req, res) => {
  try {
    const totalPatients = await require('../models/Patient').countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalAppointments = await require('../models/Appointment').countDocuments();
    const pendingAppointments = await require('../models/Appointment').countDocuments({ status: 'pending' });
    const completedAppointments = await require('../models/Appointment').countDocuments({ status: 'completed' });
    const cancelledAppointments = await require('../models/Appointment').countDocuments({ status: 'cancelled' });
    const totalAdmins = await require('../models/Admin').countDocuments();
    const totalUsers = await require('../models/User').countDocuments();
    
    // Calculate total revenue from paid bills
    const Bill = require('../models/Bill');
    const paidBills = await Bill.find({ paymentStatus: 'paid' });
    let totalRevenue = 0;
    for (const bill of paidBills) {
      totalRevenue += bill.totalAmount || 0;
    }
    
    console.log('=== DASHBOARD STATS ===');
    console.log('Total Revenue:', totalRevenue);
    console.log('Paid Bills Count:', paidBills.length);
    
    res.json({
      success: true,
      data: {
        totalAdmins: totalAdmins || 0,
        totalUsers: totalUsers || 0,
        totalDoctors: totalDoctors || 0,
        totalPatients: totalPatients || 0,
        totalAppointments: totalAppointments || 0,
        pendingAppointments: pendingAppointments || 0,
        completedAppointments: completedAppointments || 0,
        cancelledAppointments: cancelledAppointments || 0,
        totalRevenue: totalRevenue || 0
      }
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ 
      success: false, 
      data: {
        totalAdmins: 0,
        totalUsers: 0,
        totalDoctors: 0,
        totalPatients: 0,
        totalAppointments: 0,
        pendingAppointments: 0,
        completedAppointments: 0,
        cancelledAppointments: 0,
        totalRevenue: 0
      }
    });
  }
});
// Test endpoint - TEMPORARY
router.get('/test-revenue', async (req, res) => {
  try {
    const Bill = require('../models/Bill');
    const bills = await Bill.find();
    const paidBills = await Bill.find({ paymentStatus: 'paid' });
    let total = 0;
    paidBills.forEach(b => total += b.totalAmount);
    
    res.json({
      billsCount: bills.length,
      paidCount: paidBills.length,
      totalRevenue: total,
      allBills: bills
    });
  } catch (error) {
    res.json({ error: error.message });
  }
});
// ==================== ADMIN MANAGEMENT ====================
router.post('/create', createAdmin);
router.get('/all', getAllAdmins);
router.put('/users/:id', updateUser);
// ==================== SETTINGS MANAGEMENT ====================
router.get('/settings', getAdminSettings);
router.put('/settings', updateAdminSettings);
// Add this 
router.post('/change-password', changeAdminPassword);

// ==================== BILLING MANAGEMENT ====================
router.get('/bills', getAllBills);
router.get('/bills/doctor/:doctorId', getBillsByDoctor);
router.get('/billing/stats', getBillingStats);
router.post('/bills/generate', generateBill);
router.put('/bills/:id/payment', updateBillPayment);
router.delete('/bills/:id', deleteBill);

// ==================== DOCTOR MANAGEMENT ====================
router.get('/doctors', getAllDoctors);
router.get('/doctors/:id', getDoctorById);
router.post('/doctors', addDoctor);
router.put('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);
router.put('/doctors/:id/toggle-approval', toggleDoctorApproval);
router.post('/doctors/:id/reset-password', resetDoctorPassword);

// ==================== PATIENT MANAGEMENT ====================
router.get('/patients', getAllPatients);
router.get('/patients/:id', getPatientById);
router.put('/patients/:id', updatePatientByAdmin);
router.delete('/patients/:id', deletePatientByAdmin);

module.exports = router;