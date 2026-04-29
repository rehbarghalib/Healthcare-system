// backend/src/controllers/adminController.js
const mongoose = require('mongoose'); 
const User = require('../models/User');
const Admin = require('../models/Admin');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Bill = require('../models/Bill');
const AdminSettings = require('../models/AdminSettings');  // Add this
const bcrypt = require('bcryptjs');

// Create admin (Super Admin only)
const createAdmin = async (req, res) => {
  try {
    const { name, email, password, phone, employeeId, position, permissions } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: 'admin',
      isVerified: true
    });

    const admin = await Admin.create({
      userId: user._id,
      employeeId,
      position: position || 'hospital_admin',
      permissions: permissions || ['manage_doctors', 'manage_patients', 'view_reports'],
      createdBy: req.user.id
    });

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        admin: {
          employeeId: admin.employeeId,
          position: admin.position,
          permissions: admin.permissions
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all admins
const getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().populate('userId', 'name email phone profilePicture');
    res.json({ success: true, count: admins.length, data: admins });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalAdmins = await Admin.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalPatients = await Patient.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
    
    // Calculate total revenue from paid bills
    const Bill = require('../models/Bill');
    const paidBills = await Bill.find({ paymentStatus: 'paid' });
    let totalRevenue = 0;
    for (const bill of paidBills) {
      totalRevenue += bill.totalAmount || 0;
    }
    
    console.log('=== DASHBOARD STATS ===');
    console.log('Total Revenue calculated:', totalRevenue);
    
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
    console.error('Get dashboard stats error:', error);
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
};
// Update user
const updateUser = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    
    await user.save();
    
    res.json({ 
      success: true, 
      message: 'User updated successfully', 
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all appointments (Admin)
const getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find()
      .populate({
        path: 'patientId',
        populate: {
          path: 'userId',
          select: 'name email phone'
        }
      })
      .populate({
        path: 'doctorId',
        populate: {
          path: 'userId',
          select: 'name email phone specialization'
        }
      })
      .sort({ createdAt: -1 });
    
    const formattedAppointments = appointments.map(app => ({
      _id: app._id,
      patient: {
        id: app.patientId?._id,
        name: app.patientId?.userId?.name || 'Unknown',
        email: app.patientId?.userId?.email || 'N/A',
        phone: app.patientId?.userId?.phone || 'N/A'
      },
      doctor: {
        id: app.doctorId?._id,
        name: app.doctorId?.userId?.name || 'Unknown',
        specialization: app.doctorId?.specialization || 'N/A'
      },
      date: app.date,
      timeSlot: app.timeSlot,
      type: app.type || 'in-person',
      reason: app.reason || 'General Checkup',
      status: app.status,
      createdAt: app.createdAt
    }));
    
    res.json({
      success: true,
      data: formattedAppointments
    });
  } catch (error) {
    console.error('Get all appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch appointments'
    });
  }
};

// Update appointment status (Admin)
const updateAppointmentStatusByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    res.json({
      success: true,
      message: `Appointment ${status} successfully`,
      data: appointment
    });
  } catch (error) {
    console.error('Update appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update appointment'
    });
  }
};

// Delete appointment (Admin)
const deleteAppointmentByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findByIdAndDelete(id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Appointment deleted successfully'
    });
  } catch (error) {
    console.error('Delete appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete appointment'
    });
  }
};

// ==================== BILLING MANAGEMENT ====================

// Get all bills (Admin)
const getAllBills = async (req, res) => {
  try {
    const bills = await Bill.find()
      .populate('doctorId', 'specialization')
      .populate('patientId')
      .populate('appointmentId')
      .sort({ createdAt: -1 });
    
    const totalEarnings = await Bill.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    const pendingPayments = await Bill.aggregate([
      { $match: { paymentStatus: 'pending' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    res.json({
      success: true,
      data: {
        bills,
        summary: {
          totalEarnings: totalEarnings[0]?.total || 0,
          pendingPayments: pendingPayments[0]?.total || 0,
          totalBills: bills.length,
          paidBills: bills.filter(b => b.paymentStatus === 'paid').length,
          pendingBills: bills.filter(b => b.paymentStatus === 'pending').length
        }
      }
    });
  } catch (error) {
    console.error('Get all bills error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bills'
    });
  }
};

// Get bills by doctor
const getBillsByDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    
    const bills = await Bill.find({ doctorId })
      .populate('patientId')
      .populate('appointmentId')
      .sort({ createdAt: -1 });
    
    const doctorStats = await Bill.aggregate([
      { $match: { doctorId: new mongoose.Types.ObjectId(doctorId), paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    res.json({
      success: true,
      data: {
        bills,
        totalEarnings: doctorStats[0]?.total || 0,
        totalAppointments: bills.length
      }
    });
  } catch (error) {
    console.error('Get bills by doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch doctor bills'
    });
  }
};

// Generate bill for completed appointment - NO TAX
const generateBill = async (req, res) => {
  try {
    const { appointmentId, paymentMethod, discount, notes } = req.body;
    
    const appointment = await Appointment.findById(appointmentId)
      .populate('doctorId')
      .populate('patientId');
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    const doctor = await Doctor.findById(appointment.doctorId._id).populate('userId');
    const patient = await Patient.findById(appointment.patientId._id).populate('userId');
    
    // Calculate amounts - NO TAX
    const consultationFee = appointment.doctorId.consultationFee || 500;
    const tax = 0;  // TAX REMOVED
    const discountAmount = discount || 0;
    const totalAmount = consultationFee - discountAmount;  // No tax added
    
    const bill = new Bill({
      doctorId: appointment.doctorId._id,
      doctorName: doctor?.userId?.name || 'Unknown Doctor',
      patientId: appointment.patientId._id,
      patientName: patient?.userId?.name || 'Unknown Patient',
      appointmentId: appointment._id,
      consultationFee,
      tax: 0,  // TAX SET TO 0
      discount: discountAmount,
      totalAmount,
      paymentMethod: paymentMethod || 'cash',
      paymentStatus: 'pending',
      billDate: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      notes: notes || ''
    });
    
    await bill.save();
    
    res.status(201).json({
      success: true,
      message: 'Bill generated successfully',
      data: bill
    });
  } catch (error) {
    console.error('Generate bill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate bill'
    });
  }
};

// Update bill payment status
const updateBillPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus, paymentMethod } = req.body;
    
    const bill = await Bill.findByIdAndUpdate(
      id,
      { 
        paymentStatus, 
        paymentMethod,
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    if (!bill) {
      return res.status(404).json({
        success: false,
        message: 'Bill not found'
      });
    }
    
    res.json({
      success: true,
      message: `Payment ${paymentStatus} successfully`,
      data: bill
    });
  } catch (error) {
    console.error('Update bill payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update payment status'
    });
  }
};

// Delete bill
const deleteBill = async (req, res) => {
  try {
    const { id } = req.params;
    
    await Bill.findByIdAndDelete(id);
    
    res.json({
      success: true,
      message: 'Bill deleted successfully'
    });
  } catch (error) {
    console.error('Delete bill error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete bill'
    });
  }
};

// Get billing dashboard stats
const getBillingStats = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);
    
    const todayEarnings = await Bill.aggregate([
      { $match: { paymentStatus: 'paid', billDate: { $gte: today } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    const monthlyEarnings = await Bill.aggregate([
      { $match: { paymentStatus: 'paid', billDate: { $gte: thisMonth } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    const earningsByDoctor = await Bill.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { 
        _id: '$doctorId',
        doctorName: { $first: '$doctorName' },
        total: { $sum: '$totalAmount' },
        count: { $sum: 1 }
      }},
      { $sort: { total: -1 } },
      { $limit: 10 }
    ]);
    
    res.json({
      success: true,
      data: {
        todayEarnings: todayEarnings[0]?.total || 0,
        monthlyEarnings: monthlyEarnings[0]?.total || 0,
        earningsByDoctor
      }
    });
  } catch (error) {
    console.error('Get billing stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch billing stats'
    });
  }
};

// ==================== SETTINGS MANAGEMENT ====================

// Get admin settings
/// Get admin settings - WITH DEBUG LOGS
const getAdminSettings = async (req, res) => {
  try {
    console.log('=== GET ADMIN SETTINGS ===');
    console.log('User ID:', req.user.id);
    
    const AdminSettings = require('../models/AdminSettings');
    let settings = await AdminSettings.findOne();
    
    console.log('Settings found:', settings ? 'Yes' : 'No');
    
    if (!settings) {
      console.log('Creating default settings...');
      settings = new AdminSettings({});
      await settings.save();
      console.log('Default settings created');
    }
    
    // Get the logged-in admin's email
    const adminUser = await User.findById(req.user.id);
    console.log('Admin email:', adminUser?.email);
    
    const responseData = {
      ...settings.toObject(),
      contactEmail: adminUser?.email || settings.contactEmail
    };
    
    console.log('Sending response with contactEmail:', responseData.contactEmail);
    
    res.json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch settings: ' + error.message
    });
  }
};

// Update admin settings
// Update admin settings - ALSO updates logged-in user's email
const updateAdminSettings = async (req, res) => {
  try {
    const AdminSettings = require('../models/AdminSettings');
    const { contactEmail, ...otherSettings } = req.body;
    
    // Update settings
    const settings = await AdminSettings.findOneAndUpdate(
      {},
      { ...otherSettings, contactEmail, updatedAt: Date.now() },
      { new: true, upsert: true }
    );
    
    // If contact email was changed, update the logged-in admin's email in User collection
    if (contactEmail) {
      const adminUser = await User.findById(req.user.id);
      if (adminUser && adminUser.role === 'admin') {
        const oldEmail = adminUser.email;
        adminUser.email = contactEmail;
        await adminUser.save();
        console.log(`Admin email updated from ${oldEmail} to ${contactEmail}`);
      }
    }
    
    res.json({
      success: true,
      message: 'Settings updated successfully. Please login with new email next time.',
      data: settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update settings'
    });
  }
};
// ==================== CHANGE PASSWORD ====================

// Add this function to adminController.js (before the exports)
const changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    
    // Validate input
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }
    
    // Check if new password matches confirm password
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password and confirm password do not match'
      });
    }
    
    // Check password length
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }
    
    // Get the admin user
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // Update password
    user.password = hashedPassword;
    await user.save();
    
    res.json({
      success: true,
      message: 'Password changed successfully. Please login with your new password.'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
};
// ==================== EXPORTS ====================
module.exports = { 
  createAdmin, 
  getAllAdmins, 
  getDashboardStats, 
  updateUser,
  getAllAppointments,
  updateAppointmentStatusByAdmin,
  deleteAppointmentByAdmin,
  getAllBills,
  getBillsByDoctor,
  generateBill,
  updateBillPayment,
  deleteBill,
  getBillingStats,
  getAdminSettings,      // Added
  updateAdminSettings  ,
  changeAdminPassword   // Added
};