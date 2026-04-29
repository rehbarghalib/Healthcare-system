// frontend/src/services/api.js
import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests based on the route - WITH DEBUG LOGS
api.interceptors.request.use(
  (config) => {
    console.log('=== INTERCEPTOR RUNNING ===');  // Add this line
    console.log('URL:', config.url);  // Add this line
    
    let token = null;
    
    if (config.url.includes('/admin')) {
      token = localStorage.getItem('admin_token');
    } 
    else if (config.url.includes('/doctor')) {
      token = localStorage.getItem('doctor_token');
    } 
    else if (config.url.includes('/patient')) {
      token = localStorage.getItem('patient_token');
      console.log('Patient token from localStorage:', token);  // Add this line
    }
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Token added');
    } else {
      console.log('❌ No token found');
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.log('401 Unauthorized for:', error.config?.url);
      // Don't redirect on login attempts
      if (!error.config?.url.includes('/login')) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('doctor_token');
        localStorage.removeItem('patient_token');
        localStorage.removeItem('admin_user');
        localStorage.removeItem('doctor_user');
        localStorage.removeItem('patient_user');
      }
    }
    return Promise.reject(error);
  }
);

// ==================== AUTH SERVICE ====================
export const authService = {
  login: (email, password, role) => {
    if (role === 'admin') return api.post('/admin/login', { email, password });
    if (role === 'doctor') return api.post('/doctor/login', { email, password });
    if (role === 'patient') return api.post('/patient/login', { email, password });
    return api.post('/auth/login', { email, password });
  },
  adminLogin: (email, password) => api.post('/admin/login', { email, password }),
  doctorLogin: (email, password) => api.post('/doctor/login', { email, password }),
  patientLogin: (email, password) => api.post('/patient/login', { email, password }),
  patientRegister: (userData) => api.post('/patient/register', userData),
};

// ==================== ADMIN SERVICES ====================
export const adminService = {
  login: (email, password) => api.post('/admin/login', { email, password }),
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getAllAdmins: () => api.get('/admin/all'),
  createAdmin: (adminData) => api.post('/admin/create', adminData),
  getAllDoctors: () => api.get('/admin/doctors'),
  getAllPatients: () => api.get('/admin/patients'),
  updateDoctorStatus: (id) => api.put(`/admin/doctors/${id}/toggle-approval`),
  deleteDoctor: (id) => api.delete(`/admin/doctors/${id}`),
  resetDoctorPassword: (id, newPassword) => api.post(`/admin/doctors/${id}/reset-password`, { newPassword }),
  updatePatient: (id, data) => api.put(`/admin/patients/${id}`, data),
  deletePatient: (id) => api.delete(`/admin/patients/${id}`),
};

// ==================== DOCTOR SERVICES ====================
export const doctorService = {
  login: (email, password) => api.post('/doctor/login', { email, password }),
  getAvailability: () => api.get('/doctor/availability'),
  updateAvailability: (data) => api.put('/doctor/availability', data),
  getDashboardStats: () => api.get('/doctor/dashboard/stats'),
  getTodayAppointments: () => api.get('/doctor/appointments/today'),
  getAllAppointments: () => api.get('/doctor/appointments'),
  updateAppointmentStatus: (id, status) => api.put(`/doctor/appointments/${id}/status`, { status }),
  createPrescription: (data) => api.post('/doctor/prescriptions', data),
  getPatients: () => api.get('/doctor/patients'),
  getNotifications: () => api.get('/doctor/notifications'),
  markNotificationRead: (id) => api.put(`/doctor/notifications/${id}/read`),
  getProfile: () => api.get('/doctor/profile'),
  updateProfile: (data) => api.put('/doctor/profile', data),
  changePassword: (data) => api.post('/doctor/change-password', data),
};

// ==================== PATIENT SERVICES ====================
export const patientService = {
  login: (email, password) => api.post('/patient/login', { email, password }),
  register: (userData) => api.post('/patient/register', userData),
  getDashboardStats: () => api.get('/patient/dashboard/stats'),
  getProfile: () => api.get('/patient/profile'),
  updateProfile: (data) => api.put('/patient/profile', data),
  getDoctors: () => api.get('/patient/doctors'),
  bookAppointment: (data) => api.post('/patient/appointments', data),
  getAppointments: () => api.get('/patient/appointments'),
  getUpcomingAppointments: () => api.get('/patient/appointments/upcoming'),
  cancelAppointment: (id) => api.put(`/patient/appointments/${id}/cancel`),
  getPrescriptions: () => api.get('/patient/prescriptions'),
  deleteAppointment: (id) => api.delete(`/patient/appointments/${id}`),
  deletePrescription: (id) => api.delete(`/patient/prescriptions/${id}`),
};

// Default export for backward compatibility
export default api;