import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Admin Components
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminLayout from './components/admin/AdminLayout';
import DoctorsManagement from './pages/admin/DoctorsManagement';
import PatientsManagement from './pages/admin/PatientsManagement';
import AppointmentsManagement from './pages/admin/AppointmentsManagement';
import BillingManagement from './pages/admin/BillingManagement';
import AdminSettings from './pages/admin/AdminSettings';

// Doctor Components
import DoctorLogin from './pages/doctor/DoctorLogin';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorLayout from './components/doctor/DoctorLayout';
import TodayAppointments from './pages/doctor/TodayAppointments';
import AllAppointments from './pages/doctor/AllAppointments';
import WritePrescription from './pages/doctor/WritePrescription';
import UpdateAvailability from './pages/doctor/UpdateAvailability';
import DoctorProfile from './pages/doctor/DoctorProfile';
import PatientList from './pages/doctor/PatientList';
import NotificationsPage from './pages/doctor/NotificationsPage';
import DoctorBilling from './pages/doctor/DoctorBilling';
import DoctorSettings from './pages/doctor/DoctorSettings';

// Patient Components
import PatientLayout from './components/patient/PatientLayout';
import PatientLogin from './pages/patient/PatientLogin';
import PatientRegister from './pages/patient/PatientRegister';
import PatientDashboard from './pages/patient/PatientDashboard';
import MyAppointments from './pages/patient/MyAppointments';
import MyPrescriptions from './pages/patient/MyPrescriptions';
import PatientProfile from './pages/patient/PatientProfile';
import BookAppointment from './pages/patient/BookAppointment';
import PatientSettings from './pages/patient/PatientSettings';


// Protected Route Components
const AdminRoute = ({ children }) => {
  const token = localStorage.getItem('admin_token');
  const user = JSON.parse(localStorage.getItem('admin_user') || '{}');
  
  if (!token || user.role !== 'admin') {
    return <Navigate to="/admin/login" />;
  }
  return children;
};

const DoctorRoute = ({ children }) => {
  const token = localStorage.getItem('doctor_token');
  const user = JSON.parse(localStorage.getItem('doctor_user') || '{}');
  
  if (!token || user.role !== 'doctor') {
    return <Navigate to="/doctor/login" />;
  }
  return children;
};

const PatientRoute = ({ children }) => {
  const token = localStorage.getItem('patient_token');
  const user = JSON.parse(localStorage.getItem('patient_user') || '{}');
  
  if (!token || user.role !== 'patient') {
    return <Navigate to="/patient/login" />;
  }
  return children;
};

function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        {/* Admin Routes */}
<Route path="/admin/login" element={<AdminLogin />} />
<Route path="/admin" element={
  <AdminRoute>
    <AdminLayout />
  </AdminRoute>
}>
  <Route index element={<Navigate to="/admin/dashboard" />} />
  <Route path="dashboard" element={<AdminDashboard />} />
  <Route path="doctors" element={<DoctorsManagement />} />
  <Route path="patients" element={<PatientsManagement />} />
  <Route path="appointments" element={<AppointmentsManagement />} />
 <Route path="billing" element={<BillingManagement />} />
 <Route path="settings" element={<AdminSettings />} />
</Route>

        {/* Doctor Routes */}
        <Route path="/doctor/login" element={<DoctorLogin />} />
        <Route path="/doctor" element={
          <DoctorRoute>
            <DoctorLayout />
          </DoctorRoute>
        }>
          <Route index element={<Navigate to="/doctor/dashboard" />} />
          <Route path="dashboard" element={<DoctorDashboard />} />
          <Route path="today-appointments" element={<TodayAppointments />} />
          <Route path="patients" element={<PatientList />} />
          <Route path="appointments" element={<TodayAppointments />} />
          <Route path="all-appointments" element={<AllAppointments />} />
          <Route path="write-prescription" element={<WritePrescription />} />
          <Route path="availability" element={<UpdateAvailability />} />
          <Route path="profile" element={<DoctorProfile />} />
          <Route path="billing" element={<DoctorBilling />} />
          <Route path="settings" element={<DoctorSettings />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>

        {/* Patient Routes */}
        <Route path="/patient/login" element={<PatientLogin />} />
        <Route path="/patient/register" element={<PatientRegister />} />
        <Route path="/patient" element={
          <PatientRoute>
            <PatientLayout />
          </PatientRoute>
        }>
          <Route index element={<Navigate to="/patient/dashboard" />} />
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="appointments" element={<MyAppointments />} />
          <Route path="book-appointment" element={<BookAppointment />} />
          <Route path="prescriptions" element={<MyPrescriptions />} />
          <Route path="profile" element={<PatientProfile />} />
         
          <Route path="settings" element={<PatientSettings />} />
        </Route>
        
        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/admin/login" />} />
        <Route path="*" element={<Navigate to="/admin/login" />} />
      </Routes>
    </>
  );
}

export default App;