// backend/src/controllers/doctorController.js
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');  // ← ADD THIS LINE
const Notification = require('../models/Notification');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
// ==================== AUTHENTICATION ====================

// Doctor Login
const doctorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email, role: 'doctor' });
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }
    
    const doctor = await Doctor.findOne({ userId: user._id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }
    
    if (!doctor.isApproved) {
      return res.status(403).json({
        success: false,
        message: 'Your account is pending approval. Please wait for admin approval before logging in.'
      });
    }
    
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email, 
        role: user.role,
        doctorId: doctor._id 
      },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );
    
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      doctorId: doctor._id,
      specialization: doctor.specialization,
      isApproved: doctor.isApproved
    };
    
    res.json({
      success: true,
      token,
      data: userData
    });
    
  } catch (error) {
    console.error('Doctor login error:', error);
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    });
  }
};

// Change Password
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new password'
      });
    }
    
    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters'
      });
    }
    
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    user.password = hashedPassword;
    await user.save();
    
    res.json({
      success: true,
      message: 'Password changed successfully'
    });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password: ' + error.message
    });
  }
};

// Upload Profile Picture
const uploadProfilePicture = async (req, res) => {
  try {
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';
    
    await Doctor.findOneAndUpdate(
      { userId: req.user.id },
      { profilePicture: imageUrl }
    );
    
    res.json({
      success: true,
      message: 'Profile picture uploaded successfully',
      imageUrl: imageUrl
    });
  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to upload profile picture'
    });
  }
};

// Delete Profile Picture
const deleteProfilePicture = async (req, res) => {
  try {
    await Doctor.findOneAndUpdate(
      { userId: req.user.id },
      { profilePicture: '' }
    );
    
    res.json({
      success: true,
      message: 'Profile picture removed successfully'
    });
  } catch (error) {
    console.error('Delete profile picture error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove profile picture'
    });
  }
};

// ==================== PROFILE ====================

const getDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id }).populate('userId', '-password');
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }
    
    res.json({
      success: true,
      data: {
        _id: doctor._id,
        name: doctor.userId.name,
        email: doctor.userId.email,
        phone: doctor.userId.phone,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experience: doctor.experience,
        licenseNumber: doctor.licenseNumber,
        consultationFee: doctor.consultationFee,
        isApproved: doctor.isApproved,
        availability: doctor.availability,
        profilePicture: doctor.profilePicture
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

const updateDoctorProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      specialization,
      qualification,
      experience,
      licenseNumber,
      consultationFee,
      availability,
      profilePicture
    } = req.body;
    
    await User.findByIdAndUpdate(req.user.id, { name, phone });
    
    const updatedDoctor = await Doctor.findOneAndUpdate(
      { userId: req.user.id },
      {
        specialization,
        qualification,
        experience,
        licenseNumber,
        consultationFee,
        availability,
        profilePicture,
        updatedAt: Date.now()
      },
      { new: true }
    );
    
    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedDoctor
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
};

// ==================== PATIENTS (ADD THESE FUNCTIONS) ====================
// backend/src/controllers/doctorController.js

const getDoctorPatients = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    // Get all appointments for this doctor
    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate({
        path: 'patientId',
        populate: {
          path: 'userId',
          select: 'name email phone'
        }
      })
      .sort({ date: -1 });
    
    // Group by patient and get latest appointment
    const patientsMap = new Map();
    
    appointments.forEach(app => {
      if (app.patientId && app.patientId.userId) {
        const patientId = app.patientId._id.toString();
        const patientUserId = app.patientId.userId;
        
        if (!patientsMap.has(patientId)) {
          patientsMap.set(patientId, {
            _id: patientId,
            name: patientUserId.name || 'Unknown',
            email: patientUserId.email || 'N/A',
            phone: patientUserId.phone || 'N/A',
            appointmentCount: 1,
            lastVisit: app.date,
            prescriptions: []
          });
        } else {
          const existing = patientsMap.get(patientId);
          existing.appointmentCount++;
          // Update lastVisit if this appointment is more recent
          if (new Date(app.date) > new Date(existing.lastVisit)) {
            existing.lastVisit = app.date;
          }
        }
      }
    });
    
    // Get prescription counts for each patient
    const patientsList = Array.from(patientsMap.values());
    
    for (const patient of patientsList) {
      const prescriptionCount = await Prescription.countDocuments({ 
        patientId: patient._id,
        doctorId: doctor._id
      });
      patient.prescriptionCount = prescriptionCount;
    }
    
    res.json({
      success: true,
      data: patientsList
    });
    
  } catch (error) {
    console.error('Get doctor patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patients'
    });
  }
};

const getRecentPatients = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate('patientId', 'name email phone')
      .sort({ date: -1 })
      .limit(10);
    
    const uniquePatients = [];
    const seenIds = new Set();
    
    appointments.forEach(app => {
      if (app.patientId && !seenIds.has(app.patientId._id.toString())) {
        seenIds.add(app.patientId._id.toString());
        uniquePatients.push({
          _id: app.patientId._id,
          name: app.patientId.name,
          email: app.patientId.email,
          phone: app.patientId.phone,
          lastVisit: app.date
        });
      }
    });
    
    res.json({
      success: true,
      data: uniquePatients.slice(0, 5)
    });
  } catch (error) {
    console.error('Get recent patients error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent patients'
    });
  }
};

// ==================== APPOINTMENTS ====================

// Get today's appointments - FIXED to show patient names
const getTodayAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    // Get today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    
    const appointments = await Appointment.find({
      doctorId: doctor._id,
      date: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    }).populate({
      path: 'patientId',
      populate: {
        path: 'userId',
        select: 'name email phone'
      }
    });
    
    // Format appointments with patient data
    const formattedAppointments = appointments.map(app => ({
      _id: app._id,
      patientId: {
        _id: app.patientId?._id,
        name: app.patientId?.userId?.name || 'Unknown Patient',
        email: app.patientId?.userId?.email || 'No email',
        phone: app.patientId?.userId?.phone || 'No phone'
      },
      doctorId: app.doctorId,
      date: app.date,
      timeSlot: app.timeSlot,
      type: app.type,
      reason: app.reason,
      status: app.status,
      notes: app.notes,
      createdAt: app.createdAt
    }));
    
    res.json({
      success: true,
      data: formattedAppointments
    });
  } catch (error) {
    console.error('Get today appointments error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch appointments'
    });
  }
};

// Get all appointments - FIXED to show patient names
// Get all appointments - FIXED to show patient names
const getAllAppointments = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    const appointments = await Appointment.find({ doctorId: doctor._id })
      .populate({
        path: 'patientId',
        populate: {
          path: 'userId',
          select: 'name email phone'
        }
      })
      .sort({ date: -1 });
    
    // Format appointments with patient data
    const formattedAppointments = appointments.map(app => ({
      _id: app._id,
      patientId: {
        _id: app.patientId?._id,
        name: app.patientId?.userId?.name || 'Unknown Patient',
        email: app.patientId?.userId?.email || 'No email',
        phone: app.patientId?.userId?.phone || 'No phone'
      },
      doctorId: app.doctorId,
      date: app.date,
      timeSlot: app.timeSlot,
      type: app.type,
      reason: app.reason,
      status: app.status,
      notes: app.notes,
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

// Update appointment status - WITH NOTIFICATIONS WORKING
const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    console.log('=== UPDATE APPOINTMENT STATUS ===');
    console.log('Appointment ID:', id);
    console.log('New status:', status);
    
    // Validate status
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      });
    }
    
    // Find the appointment
    const appointment = await Appointment.findById(id);
    
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }
    
    console.log('Current status:', appointment.status);
    console.log('Appointment date:', appointment.date);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const appointmentDate = new Date(appointment.date);
    appointmentDate.setHours(0, 0, 0, 0);
    
    // Get doctor and patient info for notifications
    const doctor = await Doctor.findById(appointment.doctorId);
    const patient = await Patient.findById(appointment.patientId);
    const patientUser = patient ? await User.findById(patient.userId) : null;
    const Notification = require('../models/Notification');
    
    // Restore cancelled appointment
    if (appointment.status === 'cancelled' && status === 'pending') {
      appointment.status = status;
      appointment.updatedAt = new Date();
      await appointment.save();
      
      console.log('Appointment restored to pending');
      
      return res.json({
        success: true,
        message: 'Appointment restored successfully',
        data: appointment
      });
    }
    
    // Prevent modifications to completed appointments
    if (appointment.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot modify completed appointments'
      });
    }
    
    // Confirm appointment (pending → confirmed)
    if (status === 'confirmed' && appointment.status === 'pending') {
      appointment.status = status;
      appointment.updatedAt = new Date();
      await appointment.save();
      
      console.log('Appointment confirmed');
      
      // CREATE NOTIFICATION
      try {
        const notification = new Notification({
          doctorId: doctor._id,
          title: '✅ Appointment Confirmed',
          message: `Appointment with ${patientUser?.name || 'Patient'} on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.timeSlot} has been confirmed`,
          type: 'appointment_confirmed',
          relatedId: appointment._id,
          relatedModel: 'Appointment',
          isRead: false,
          createdAt: new Date()
        });
        await notification.save();
        console.log('Notification sent to doctor');
      } catch (notifError) {
        console.log('Notification error (non-critical):', notifError.message);
      }
      
      return res.json({
        success: true,
        message: 'Appointment confirmed successfully',
        data: appointment
      });
    }
    
    // Complete appointment (confirmed → completed)
    if (status === 'completed' && appointment.status === 'confirmed') {
      // Check if appointment date is today or in the past
      if (appointmentDate > today) {
        return res.status(400).json({
          success: false,
          message: 'Cannot complete appointment before the scheduled date. Please wait until the appointment date.'
        });
      }
      
      appointment.status = status;
      appointment.updatedAt = new Date();
      await appointment.save();
      
      console.log('Appointment completed');
      
      // CREATE NOTIFICATION
      try {
        const notification = new Notification({
          doctorId: doctor._id,
          title: '🏥 Appointment Completed',
          message: `Appointment with ${patientUser?.name || 'Patient'} on ${new Date(appointment.date).toLocaleDateString()} has been completed`,
          type: 'appointment_completed',
          relatedId: appointment._id,
          relatedModel: 'Appointment',
          isRead: false,
          createdAt: new Date()
        });
        await notification.save();
        console.log('Notification sent to doctor');
      } catch (notifError) {
        console.log('Notification error (non-critical):', notifError.message);
      }
      
      return res.json({
        success: true,
        message: 'Appointment completed successfully',
        data: appointment
      });
    }
    
    // Cancel appointment (pending/confirmed → cancelled)
    if (status === 'cancelled' && (appointment.status === 'pending' || appointment.status === 'confirmed')) {
      appointment.status = status;
      appointment.updatedAt = new Date();
      await appointment.save();
      
      console.log('Appointment cancelled');
      
      // CREATE NOTIFICATION
      try {
        const notification = new Notification({
          doctorId: doctor._id,
          title: '❌ Appointment Cancelled',
          message: `Appointment with ${patientUser?.name || 'Patient'} on ${new Date(appointment.date).toLocaleDateString()} at ${appointment.timeSlot} has been cancelled`,
          type: 'appointment_cancelled',
          relatedId: appointment._id,
          relatedModel: 'Appointment',
          isRead: false,
          createdAt: new Date()
        });
        await notification.save();
        console.log('Notification sent to doctor');
      } catch (notifError) {
        console.log('Notification error (non-critical):', notifError.message);
      }
      
      return res.json({
        success: true,
        message: 'Appointment cancelled successfully',
        data: appointment
      });
    }
    
    // If no conditions matched
    res.status(400).json({
      success: false,
      message: `Cannot change status from ${appointment.status} to ${status}`
    });
    
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update appointment status: ' + error.message
    });
  }
};

// ==================== PRESCRIPTIONS ====================

const addPrescription = async (req, res) => {
  try {
    const {
      appointmentId,
      patientId,
      diagnosis,
      symptoms,
      vitalSigns,
      allergies,
      medicines,
      tests,
      notes,
      followUpDate
    } = req.body;
    
    console.log('=== RECEIVED PRESCRIPTION DATA ===');
    console.log('appointmentId:', appointmentId);
    console.log('patientId:', patientId);
    console.log('diagnosis:', diagnosis);
    console.log('medicines:', JSON.stringify(medicines, null, 2));
    
    // Validate required fields
    if (!diagnosis || diagnosis.trim() === '') {
      console.log('❌ Diagnosis missing');
      return res.status(400).json({
        success: false,
        message: 'Diagnosis is required'
      });
    }
    
    if (!medicines || medicines.length === 0) {
      console.log('❌ No medicines');
      return res.status(400).json({
        success: false,
        message: 'At least one medicine is required'
      });
    }
    
    // Check if first medicine has a name
    if (!medicines[0].name || medicines[0].name.trim() === '') {
      console.log('❌ Medicine name missing');
      return res.status(400).json({
        success: false,
        message: 'Medicine name is required'
      });
    }
    
    console.log('✅ Validation passed');
    
    // Find the doctor
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor profile not found'
      });
    }
    
    // Create prescription
    const prescription = new Prescription({
      doctorId: doctor._id,
      patientId: patientId,
      appointmentId: appointmentId,
      diagnosis: diagnosis,
      symptoms: symptoms || [],
      vitalSigns: vitalSigns || {},
      allergies: allergies || '',
      medicines: medicines || [],
      tests: tests || [],
      notes: notes || '',
      followUpDate: followUpDate || null,
      date: new Date()
    });
    
    await prescription.save();
    console.log('✅ Prescription saved:', prescription._id);
    
    // Update appointment status
    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, { 
        status: 'completed',
        prescription: prescription._id
      });
      console.log('✅ Appointment updated to completed');
    }
    
    res.status(201).json({
      success: true,
      message: 'Prescription saved successfully',
      data: prescription
    });
    
  } catch (error) {
    console.error('❌ Add prescription error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save prescription: ' + error.message
    });
  }
};

const getPatientHistory = async (req, res) => {
  try {
    const { patientId } = req.params;
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    const prescriptions = await Prescription.find({
      doctorId: doctor._id,
      patientId: patientId
    }).sort({ date: -1 });
    
    res.json({
      success: true,
      data: prescriptions
    });
  } catch (error) {
    console.error('Get patient history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch patient history'
    });
  }
};

// ==================== ADMIN FUNCTIONS ====================

const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('userId', '-password')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: doctors
    });
  } catch (error) {
    console.error('Get all doctors error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch doctors'
    });
  }
};

const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', '-password');
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    res.json({
      success: true,
      data: doctor
    });
  } catch (error) {
    console.error('Get doctor by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch doctor'
    });
  }
};

const addDoctor = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      specialization,
      qualification,
      experience,
      licenseNumber,
      consultationFee,
      availability
    } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      role: 'doctor'
    });
    
    await user.save();
    
    const doctor = new Doctor({
      userId: user._id,
      specialization,
      qualification,
      experience,
      licenseNumber,
      consultationFee,
      isApproved: false,
      availability: availability || {
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        startTime: '09:00',
        endTime: '17:00'
      }
    });
    
    await doctor.save();
    
    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      data: { doctor, user: { _id: user._id, name: user.name, email: user.email, phone: user.phone } }
    });
  } catch (error) {
    console.error('Add doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add doctor'
    });
  }
};

const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { specialization, qualification, experience, licenseNumber, consultationFee, availability } = req.body;
    
    const doctor = await Doctor.findByIdAndUpdate(
      id,
      { specialization, qualification, experience, licenseNumber, consultationFee, availability, updatedAt: Date.now() },
      { new: true }
    );
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Doctor updated successfully',
      data: doctor
    });
  } catch (error) {
    console.error('Update doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update doctor'
    });
  }
};

const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    await User.findByIdAndDelete(doctor.userId);
    await Doctor.findByIdAndDelete(id);
    
    res.json({
      success: true,
      message: 'Doctor deleted successfully'
    });
  } catch (error) {
    console.error('Delete doctor error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete doctor'
    });
  }
};

const toggleDoctorApproval = async (req, res) => {
  try {
    const { id } = req.params;
    
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    doctor.isApproved = !doctor.isApproved;
    await doctor.save();
    
    res.json({
      success: true,
      message: `Doctor ${doctor.isApproved ? 'approved' : 'disapproved'} successfully`,
      data: doctor
    });
  } catch (error) {
    console.error('Toggle approval error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update doctor status: ' + error.message
    });
  }
};

const resetDoctorPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }
    
    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    const user = await User.findById(doctor.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    user.password = hashedPassword;
    await user.save();
    
    res.json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reset password: ' + error.message
    });
  }
};
// Get doctor availability
const getAvailability = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    res.json({
      success: true,
      data: doctor.availability || {
        days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        startTime: '09:00',
        endTime: '17:00'
      }
    });
  } catch (error) {
    console.error('Get availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch availability'
    });
  }
};

// Update doctor availability
const updateAvailability = async (req, res) => {
  try {
    const { days, startTime, endTime } = req.body;
    
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    doctor.availability = {
      days: days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: startTime || '09:00',
      endTime: endTime || '17:00'
    };
    doctor.updatedAt = Date.now();
    
    await doctor.save();
    
    res.json({
      success: true,
      message: 'Availability updated successfully',
      data: doctor.availability
    });
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update availability'
    });
  }
};
// ==================== NOTIFICATIONS ====================

const getNotifications = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    const notifications = await Notification.find({ doctorId: doctor._id })
      .sort({ createdAt: -1 })
      .limit(50);
    
    res.json({
      success: true,
      data: notifications
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch notifications'
    });
  }
};

const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findByIdAndUpdate(id, { isRead: true });
    
    res.json({
      success: true,
      message: 'Notification marked as read'
    });
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notification'
    });
  }
};

const markAllNotificationsAsRead = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    await Notification.updateMany({ doctorId: doctor._id, isRead: false }, { isRead: true });
    
    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update notifications'
    });
  }
};

const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findByIdAndDelete(id);
    
    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notification'
    });
  }
};

const deleteAllNotifications = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    await Notification.deleteMany({ doctorId: doctor._id });
    
    res.json({
      success: true,
      message: 'All notifications deleted'
    });
  } catch (error) {
    console.error('Delete all notifications error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete notifications'
    });
  }
};

const createNotification = async (doctorId, title, message, type, relatedId = null, relatedModel = null) => {
  try {
    const notification = new Notification({
      doctorId,
      title,
      message,
      type,
      relatedId,
      relatedModel
    });
    await notification.save();
  } catch (error) {
    console.error('Create notification error:', error);
  }
};

// ==================== DASHBOARD STATS ====================

const getDashboardStats = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    
    const todayAppointments = await Appointment.find({
      doctorId: doctor._id,
      date: { $gte: startOfDay, $lte: endOfDay }
    });
    
    const allAppointments = await Appointment.find({ doctorId: doctor._id });
    const uniquePatients = new Set(allAppointments.map(a => a.patientId.toString()));
    
    const completedAppointments = todayAppointments.filter(a => a.status === 'completed').length;
    const cancelledAppointments = todayAppointments.filter(a => a.status === 'cancelled').length;
    const pendingAppointments = todayAppointments.filter(a => a.status === 'pending' || a.status === 'confirmed').length;
    const totalEarnings = completedAppointments * doctor.consultationFee;
    
    res.json({
      success: true,
      data: {
        todayAppointments: todayAppointments.length,
        totalPatients: uniquePatients.size,
        pendingAppointments: pendingAppointments,
        totalEarnings: totalEarnings,
        completedAppointments: completedAppointments,
        cancelledAppointments: cancelledAppointments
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
// ==================== DOCTOR BILLING ====================

// Get doctor's bills - WITHOUT TAX
const getDoctorBills = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    const Bill = require('../models/Bill');
    
    const bills = await Bill.find({ doctorId: doctor._id })
      .sort({ createdAt: -1 });
    
    // Calculate using consultation fee (no tax)
    const totalEarnings = bills
      .filter(b => b.paymentStatus === 'paid')
      .reduce((sum, b) => sum + (b.consultationFee || 0), 0);
    
    const pendingPayments = bills
      .filter(b => b.paymentStatus === 'pending')
      .reduce((sum, b) => sum + (b.consultationFee || 0), 0);
    
    res.json({
      success: true,
      data: {
        bills,
        stats: {
          totalEarnings,
          pendingPayments,
          totalConsultations: bills.length,
          paidConsultations: bills.filter(b => b.paymentStatus === 'paid').length,
          pendingConsultations: bills.filter(b => b.paymentStatus === 'pending').length
        }
      }
    });
  } catch (error) {
    console.error('Get doctor bills error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch billing data'
    });
  }
};

// Get doctor's earnings summary (for dashboard widget)
// Get doctor's earnings summary - WITHOUT TAX
const getDoctorEarningsSummary = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }
    
    const Bill = require('../models/Bill');
    
    // Total earnings from consultation fee only (no tax)
    const totalEarnings = await Bill.aggregate([
      { 
        $match: { 
          doctorId: doctor._id,
          paymentStatus: 'paid'
        } 
      },
      { $group: { _id: null, total: { $sum: '$consultationFee' } } }
    ]);
    
    // Pending payments
    const pendingPayments = await Bill.aggregate([
      { 
        $match: { 
          doctorId: doctor._id,
          paymentStatus: 'pending'
        } 
      },
      { $group: { _id: null, total: { $sum: '$consultationFee' } } }
    ]);
    
    // This month's earnings
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const thisMonthEarnings = await Bill.aggregate([
      { 
        $match: { 
          doctorId: doctor._id,
          paymentStatus: 'paid',
          billDate: { $gte: startOfMonth }
        } 
      },
      { $group: { _id: null, total: { $sum: '$consultationFee' } } }
    ]);
    
    res.json({
      success: true,
      data: {
        thisMonthEarnings: thisMonthEarnings[0]?.total || 0,
        totalEarnings: totalEarnings[0]?.total || 0,
        pendingPayments: pendingPayments[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Get doctor earnings summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch earnings summary'
    });
  }
};
// ==================== PREFERENCES ====================

// Get doctor preferences
const getDoctorPreferences = async (req, res) => {
  try {
    const Doctor = require('../models/Doctor');
    const doctor = await Doctor.findOne({ userId: req.user.id });
    
    res.json({
      success: true,
      data: doctor?.preferences || {
        emailNotifications: true,
        smsNotifications: false,
        appointmentReminders: true,
        newAppointmentAlert: true,
        language: 'english'
      }
    });
  } catch (error) {
    console.error('Get preferences error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update doctor preferences
const updateDoctorPreferences = async (req, res) => {
  try {
    const Doctor = require('../models/Doctor');
    const doctor = await Doctor.findOneAndUpdate(
      { userId: req.user.id },
      { preferences: req.body },
      { new: true, upsert: true }
    );
    
    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: doctor.preferences
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== EXPORTS ====================
module.exports = {
  // Auth
  doctorLogin,
  changePassword,
  uploadProfilePicture,
  deleteProfilePicture,
  
  // Profile
  getDoctorProfile,
  updateDoctorProfile,
  
  // Patients
  getDoctorPatients,
  getRecentPatients,
  
  // Appointments
  getTodayAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  
  // Prescriptions
  addPrescription,
  getPatientHistory,
  
  // Availability (ADD THESE)
  getAvailability,
  updateAvailability,

   getDoctorPreferences,
  updateDoctorPreferences,
  
  // Admin
  getAllDoctors,
  getDoctorById,
  addDoctor,
  updateDoctor,
  deleteDoctor,
  toggleDoctorApproval,
  resetDoctorPassword,
  
  // Notifications
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications,
  createNotification,
  
  // Dashboard
  getDashboardStats,
  getDoctorBills,
  getDoctorEarningsSummary
};