// backend/src/controllers/patientController.js
const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Prescription = require('../models/Prescription');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// ==================== AUTHENTICATION ====================

// Patient Registration
const patientRegister = async (req, res) => {
  try {
    const { name, email, password, phone, age, gender } = req.body;
    
    console.log('Registration attempt for:', email);
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    // Hash the password manually
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'patient'
    });
    
    await user.save();
    console.log('User created successfully:', user._id);
    
    // Create patient profile
    const patient = new Patient({
      userId: user._id,
      age: age || null,
      gender: gender || null
    });
    
    await patient.save();
    console.log('Patient profile created:', patient._id);
    
    res.status(201).json({
      success: true,
      message: 'Registration successful! Please login.',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
    
  } catch (error) {
    console.error('Registration error details:', error);
    res.status(500).json({
      success: false,
      message: 'Registration failed: ' + error.message
    });
  }
};

// Patient Login
// backend/src/controllers/patientController.js

const patientLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('=== PATIENT LOGIN DEBUG ===');
    console.log('Login attempt for email:', email);
    
    // Find user with role 'patient'
    const user = await User.findOne({ email, role: 'patient' });
    
    if (!user) {
      console.log('❌ Patient not found with role: patient');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    console.log('✅ Patient found:', user._id);
    console.log('Patient email:', user.email);
    console.log('Patient role:', user.role);
    
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      console.log('❌ Invalid password');
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    console.log('✅ Password valid');
    
    const patient = await Patient.findOne({ userId: user._id });
    
    // Create token with the patient's user ID
    const token = jwt.sign(
      { 
        id: user._id,  // This should be the patient's ID
        email: user.email, 
        role: user.role
      },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );
    
    console.log('✅ Token created for patient:', user.email);
    console.log('Token payload - id:', user._id);
    console.log('Token payload - role:', user.role);
    
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      patientId: patient?._id
    };
    
    console.log('Sending userData:', userData);
    
    res.json({
      success: true,
      token,
      data: userData
    });
    
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed: ' + error.message
    });
  }
};
// ==================== PATIENT PROFILE ====================

// backend/src/controllers/patientController.js

// Get Patient Profile - FIXED VERSION
const getPatientProfile = async (req, res) => {
  try {
    // Get the logged-in user from the token (req.user.id)
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Get patient profile using the user's ID
    const patient = await Patient.findOne({ userId: user._id });
    
    console.log('Patient profile requested for user:', user.email);
    console.log('Found patient:', patient?._id);
    
    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        age: patient?.age || '',
        gender: patient?.gender || ''
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile'
    });
  }
};
// Update Patient Profile
const updatePatientProfile = async (req, res) => {
  try {
    const { name, phone, age, gender } = req.body;
    
    await User.findByIdAndUpdate(req.user.id, { name, phone });
    await Patient.findOneAndUpdate(
      { userId: req.user.id },
      { age, gender },
      { upsert: true }
    );
    
    res.json({
      success: true,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

// ==================== DOCTORS LIST ====================

// Get All Doctors for Patients
const getDoctorsForPatients = async (req, res) => {
  try {
    const doctors = await Doctor.find({ isApproved: true })
      .populate('userId', 'name email phone');
    
    const doctorList = doctors.map(doctor => ({
      _id: doctor._id,
      name: doctor.userId?.name,
      email: doctor.userId?.email,
      phone: doctor.userId?.phone,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: doctor.experience,
      consultationFee: doctor.consultationFee,
      availability: doctor.availability
    }));
    
    res.json({
      success: true,
      data: doctorList
    });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch doctors'
    });
  }
};

// ==================== APPOINTMENTS ====================

// Book Appointment - FIXED VERSION
// Book Appointment - WITH NOTIFICATION
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, date, timeSlot, type, reason } = req.body;
    
    console.log('=== BOOKING APPOINTMENT ===');
    console.log('Doctor ID:', doctorId);
    console.log('Date:', date);
    console.log('Time:', timeSlot);
    
    // Find the patient
    const patient = await Patient.findOne({ userId: req.user.id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient profile not found'
      });
    }
    
    // Find the doctor to get doctor's user ID
    const doctor = await Doctor.findById(doctorId);
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    // Create appointment
    const appointment = new Appointment({
      patientId: patient._id,
      doctorId: doctorId,
      date: new Date(date),
      timeSlot: timeSlot,
      type: type || 'in-person',
      reason: reason || '',
      status: 'pending'
    });
    
    await appointment.save();
    
    // Get patient user details
    const patientUser = await User.findById(req.user.id);
    
    // CREATE NOTIFICATION FOR DOCTOR
    const Notification = require('../models/Notification');
    
    const notification = new Notification({
      doctorId: doctor._id,
      title: 'New Appointment Request',
      message: `New appointment request from ${patientUser.name} on ${new Date(date).toLocaleDateString()} at ${timeSlot}`,
      type: 'new_appointment',
      relatedId: appointment._id,
      relatedModel: 'Appointment',
      isRead: false,
      createdAt: new Date()
    });
    
    await notification.save();
    console.log('Notification created for doctor:', doctor._id);
    
    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: appointment
    });
    
  } catch (error) {
    console.error('Book appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to book appointment: ' + error.message
    });
  }
};


// Get Patient Appointments - FIXED to show doctor names and status
const getPatientAppointments = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.id });
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    const appointments = await Appointment.find({ patientId: patient._id })
      .populate({
        path: 'doctorId',
        populate: {
          path: 'userId',
          select: 'name email phone specialization'
        }
      })
      .sort({ date: -1 });
    
    const formattedAppointments = appointments.map(app => ({
      _id: app._id,
      doctorId: {
        _id: app.doctorId?._id,
        name: app.doctorId?.userId?.name || 'Unknown Doctor',
        specialization: app.doctorId?.specialization || 'N/A'
      },
      date: app.date,
      timeSlot: app.timeSlot,
      type: app.type,
      reason: app.reason,
      status: app.status,
      createdAt: app.createdAt
    }));
    
    res.json({
      success: true,
      data: formattedAppointments
    });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch appointments'
    });
  }
};
// Delete appointment (Patient) - Add this function
// Delete appointment (Patient) - Add this function
const deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findById(id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    // Only allow deletion if status is 'cancelled'
    if (appointment.status !== 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Only cancelled appointments can be deleted'
      });
    }
    
    await Appointment.findByIdAndDelete(id);
    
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

// Get Upcoming Appointments
const getUpcomingAppointments = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.id });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const appointments = await Appointment.find({
      patientId: patient._id,
      date: { $gte: today },
      status: { $in: ['pending', 'confirmed'] }
    })
      .populate('doctorId', 'specialization consultationFee')
      .populate({
        path: 'doctorId',
        populate: {
          path: 'userId',
          select: 'name'
        }
      })
      .sort({ date: 1 });
    
    const formattedAppointments = appointments.map(app => ({
      _id: app._id,
      doctorId: {
        _id: app.doctorId?._id,
        name: app.doctorId?.userId?.name,
        specialization: app.doctorId?.specialization
      },
      date: app.date.toLocaleDateString(),
      timeSlot: app.timeSlot,
      status: app.status
    }));
    
    res.json({
      success: true,
      data: formattedAppointments
    });
  } catch (error) {
    console.error('Get upcoming appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch upcoming appointments'
    });
  }
};

// Cancel Appointment
const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    
    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { status: 'cancelled', updatedAt: Date.now() },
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
      message: 'Appointment cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to cancel appointment'
    });
  }
};

// ==================== PRESCRIPTIONS ====================

// Get Patient Prescriptions
const getPatientPrescriptions = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.id });
    
    const prescriptions = await Prescription.find({ patientId: patient._id })
      .populate('doctorId', 'specialization')
      .populate({
        path: 'doctorId',
        populate: {
          path: 'userId',
          select: 'name'
        }
      })
      .sort({ date: -1 });
    
    const formattedPrescriptions = prescriptions.map(pres => ({
      _id: pres._id,
      doctorId: {
        name: pres.doctorId?.userId?.name,
        specialization: pres.doctorId?.specialization
      },
      diagnosis: pres.diagnosis,
      medicines: pres.medicines,
      notes: pres.notes,
      date: pres.date
    }));
    
    res.json({
      success: true,
      data: formattedPrescriptions
    });
  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch prescriptions'
    });
  }
};

// ==================== PATIENT DASHBOARD STATS ====================

// Get Patient Dashboard Stats
const getPatientDashboardStats = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user.id });
    
    const totalAppointments = await Appointment.countDocuments({ patientId: patient._id });
    
    const upcomingAppointments = await Appointment.countDocuments({
      patientId: patient._id,
      date: { $gte: new Date() },
      status: { $in: ['pending', 'confirmed'] }
    });
    
    const totalPrescriptions = await Prescription.countDocuments({ patientId: patient._id });
    
    const lastAppointment = await Appointment.findOne({ patientId: patient._id })
      .sort({ date: -1 });
    
    res.json({
      success: true,
      data: {
        totalAppointments,
        upcomingAppointments,
        totalPrescriptions,
        lastVisit: lastAppointment?.date || null
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats'
    });
  }
};

// ==================== ADMIN FUNCTIONS ====================

// Get all patients (Admin)
const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find()
      .populate('userId', 'name email phone createdAt isActive')
      .sort({ createdAt: -1 });
    
    const patientsWithStats = await Promise.all(patients.map(async (patient) => {
      const appointmentCount = await Appointment.countDocuments({ patientId: patient._id });
      const prescriptionCount = await Prescription.countDocuments({ patientId: patient._id });
      
      return {
        _id: patient._id,
        name: patient.userId?.name || 'N/A',
        email: patient.userId?.email || 'N/A',
        phone: patient.userId?.phone || 'N/A',
        age: patient.age || 'N/A',
        gender: patient.gender || 'N/A',
        bloodGroup: patient.bloodGroup || 'N/A',
        appointmentCount,
        prescriptionCount,
        registeredAt: patient.userId?.createdAt,
        isActive: patient.userId?.isActive !== false
      };
    }));
    
    res.json({
      success: true,
      data: patientsWithStats
    });
  } catch (error) {
    console.error('Get all patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patients'
    });
  }
};

// Get single patient by ID (Admin)
const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const patient = await Patient.findById(id).populate('userId', '-password');
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Get patient's appointments
    const appointments = await Appointment.find({ patientId: patient._id })
      .populate('doctorId')
      .populate({
        path: 'doctorId',
        populate: {
          path: 'userId',
          select: 'name'
        }
      })
      .sort({ date: -1 });
    
    // Get patient's prescriptions
    const prescriptions = await Prescription.find({ patientId: patient._id })
      .populate('doctorId')
      .populate({
        path: 'doctorId',
        populate: {
          path: 'userId',
          select: 'name'
        }
      })
      .sort({ date: -1 });
    
    res.json({
      success: true,
      data: {
        profile: {
          _id: patient._id,
          name: patient.userId?.name,
          email: patient.userId?.email,
          phone: patient.userId?.phone,
          age: patient.age,
          gender: patient.gender,
          bloodGroup: patient.bloodGroup,
          emergencyContact: patient.emergencyContact,
          registeredAt: patient.userId?.createdAt,
          isActive: patient.userId?.isActive
        },
        appointments,
        prescriptions
      }
    });
  } catch (error) {
    console.error('Get patient by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patient details'
    });
  }
};

// Update patient (Admin)
const updatePatientByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, age, gender, bloodGroup, isActive } = req.body;
    
    const patient = await Patient.findById(id);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Update user info
    if (name || phone || isActive !== undefined) {
      await User.findByIdAndUpdate(patient.userId, { name, phone, isActive });
    }
    
    // Update patient profile
    if (age !== undefined) patient.age = age;
    if (gender !== undefined) patient.gender = gender;
    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
    patient.updatedAt = Date.now();
    await patient.save();
    
    res.json({
      success: true,
      message: 'Patient updated successfully'
    });
  } catch (error) {
    console.error('Update patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update patient'
    });
  }
};

// Delete patient (Admin)
const deletePatientByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    
    const patient = await Patient.findById(id);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }
    
    // Delete user
    await User.findByIdAndDelete(patient.userId);
    
    // Delete patient profile
    await Patient.findByIdAndDelete(id);
    
    // Delete all appointments for this patient
    await Appointment.deleteMany({ patientId: patient._id });
    
    // Delete all prescriptions for this patient
    await Prescription.deleteMany({ patientId: patient._id });
    
    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });
  } catch (error) {
    console.error('Delete patient error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete patient'
    });
  }
};

// Get admin dashboard stats
// Get admin dashboard stats - SIMPLIFIED VERSION
const getAdminDashboardStats = async (req, res) => {
  try {
    // Get counts
    const totalPatients = await Patient.countDocuments();
    const totalDoctors = await Doctor.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const pendingAppointments = await Appointment.countDocuments({ status: 'pending' });
    const completedAppointments = await Appointment.countDocuments({ status: 'completed' });
    const cancelledAppointments = await Appointment.countDocuments({ status: 'cancelled' });
    
    // Calculate total earnings
    const completedApps = await Appointment.find({ status: 'completed' }).populate('doctorId');
    let totalEarnings = 0;
    completedApps.forEach(app => {
      if (app.doctorId && app.doctorId.consultationFee) {
        totalEarnings += app.doctorId.consultationFee;
      }
    });
    
    // Get recent patients - DIRECT APPROACH
    const recentPatientsRaw = await Patient.find()
      .sort({ createdAt: -1 })
      .limit(5);
    
    const recentPatients = [];
    for (const patient of recentPatientsRaw) {
      const user = await User.findById(patient.userId).select('name email phone');
      recentPatients.push({
        _id: patient._id,
        name: user?.name || 'Unknown',
        email: user?.email || 'N/A',
        phone: user?.phone || 'N/A',
        registeredAt: patient.createdAt
      });
    }
    
    // Get recent appointments
    const recentAppointmentsRaw = await Appointment.find()
      .sort({ createdAt: -1 })
      .limit(5);
    
    const recentAppointments = [];
    for (const app of recentAppointmentsRaw) {
      const patient = await Patient.findById(app.patientId);
      const doctor = await Doctor.findById(app.doctorId);
      const patientUser = patient ? await User.findById(patient.userId) : null;
      const doctorUser = doctor ? await User.findById(doctor.userId) : null;
      
      recentAppointments.push({
        _id: app._id,
        patientName: patientUser?.name || 'Unknown',
        doctorName: doctorUser?.name || 'Unknown',
        date: app.date,
        status: app.status
      });
    }
    
    res.json({
      success: true,
      data: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        pendingAppointments,
        completedAppointments,
        cancelledAppointments,
        totalEarnings,
        recentPatients,
        recentAppointments
      }
    });
  } catch (error) {
    console.error('Get admin stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats'
    });
  }
};
// Delete prescription (Patient)
const deletePrescription = async (req, res) => {
  try {
    const { id } = req.params;
    
    const prescription = await Prescription.findById(id);
    
    if (!prescription) {
      return res.status(404).json({
        success: false,
        message: 'Prescription not found'
      });
    }
    
    // Check if the prescription belongs to this patient
    const patient = await Patient.findOne({ userId: req.user.id });
    
    if (prescription.patientId.toString() !== patient._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this prescription'
      });
    }
    
    await Prescription.findByIdAndDelete(id);
    
    res.json({
      success: true,
      message: 'Prescription deleted successfully'
    });
  } catch (error) {
    console.error('Delete prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete prescription'
    });
  }
};
// Get patient preferences
const getPatientPreferences = async (req, res) => {
  try {
    const Patient = require('../models/Patient');
    const patient = await Patient.findOne({ userId: req.user.id });
    
    res.json({
      success: true,
      data: patient?.preferences || {
        emailNotifications: true,
        smsNotifications: false,
        appointmentReminders: true,
        promotionalEmails: false,
        language: 'english',
        dateFormat: 'DD/MM/YYYY'
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update patient preferences
const updatePatientPreferences = async (req, res) => {
  try {
    const Patient = require('../models/Patient');
    const patient = await Patient.findOneAndUpdate(
      { userId: req.user.id },
      { preferences: req.body },
      { new: true, upsert: true }
    );
    
    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: patient.preferences
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
const changePatientPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    const bcrypt = require('bcryptjs');
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }
    
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: 'Passwords do not match' });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    
    const user = await User.findById(req.user.id);
    
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();
    
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};




// ==================== EXPORTS ====================
module.exports = {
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
  deletePrescription,  // ← Move here (under prescriptions)
  
  // Preferences
  getPatientPreferences,
  updatePatientPreferences,
  
  // Password
  changePatientPassword,
  
  // Patient Dashboard
  getPatientDashboardStats,
  
  // Admin Functions
  getAllPatients,
  getPatientById,
  updatePatientByAdmin,
  deletePatientByAdmin,
  getAdminDashboardStats
};