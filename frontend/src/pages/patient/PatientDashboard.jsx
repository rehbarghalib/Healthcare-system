import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaCalendarAlt, FaPrescription, FaUserMd, FaClock, FaArrowRight } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { patientService } from '../../services/api';

const PatientDashboard = () => {
  const [stats, setStats] = useState({
    totalAppointments: 0,
    upcomingAppointments: 0,
    totalPrescriptions: 0,
    lastVisit: null
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [patientName, setPatientName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('patient_user') || '{}');
    setPatientName(user.name || 'Patient');
    fetchDashboardData();
    fetchUpcomingAppointments();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await patientService.getDashboardStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchUpcomingAppointments = async () => {
    try {
      const response = await patientService.getUpcomingAppointments();
      setUpcomingAppointments(response.data.data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-xl shadow-lg p-6 mb-8 text-white">
        <h1 className="text-2xl sm:text-3xl font-bold">
          {getGreeting()}, {patientName}! 👋
        </h1>
        <p className="text-green-100 mt-2">Welcome to your health dashboard</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Appointments</p>
              <p className="text-2xl font-bold text-gray-800">{stats.totalAppointments}</p>
            </div>
            <FaCalendarAlt className="text-3xl text-blue-500 opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Upcoming</p>
              <p className="text-2xl font-bold text-green-600">{stats.upcomingAppointments}</p>
            </div>
            <FaClock className="text-3xl text-green-500 opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Prescriptions</p>
              <p className="text-2xl font-bold text-purple-600">{stats.totalPrescriptions}</p>
            </div>
            <FaPrescription className="text-3xl text-purple-500 opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Doctors</p>
              <p className="text-2xl font-bold text-orange-600">Available</p>
            </div>
            <FaUserMd className="text-3xl text-orange-500 opacity-50" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b">
            <h2 className="text-lg font-semibold text-gray-800">Upcoming Appointments</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No upcoming appointments</p>
                <button
                  onClick={() => navigate('/patient/book-appointment')}
                  className="mt-3 text-green-600 hover:text-green-700 text-sm font-medium"
                >
                  Book an Appointment →
                </button>
              </div>
            ) : (
              upcomingAppointments.map((appointment) => (
                <div key={appointment._id} className="p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">Dr. {appointment.doctorId?.name}</p>
                      <p className="text-sm text-gray-500">{appointment.doctorId?.specialization}</p>
                      <p className="text-xs text-gray-400 mt-1">{appointment.date} at {appointment.timeSlot}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      appointment.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                      appointment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {appointment.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
          {upcomingAppointments.length > 0 && (
            <div className="bg-gray-50 px-6 py-3 border-t">
              <button
                onClick={() => navigate('/patient/appointments')}
                className="text-green-600 hover:text-green-800 text-sm font-medium flex items-center gap-1"
              >
                View All <FaArrowRight size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('/patient/book-appointment')}
                className="p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition text-center"
              >
                <FaCalendarAlt className="text-blue-600 text-xl mx-auto mb-1" />
                <span className="text-sm text-gray-700">Book Appointment</span>
              </button>
              <button
                onClick={() => navigate('/patient/prescriptions')}
                className="p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition text-center"
              >
                <FaPrescription className="text-purple-600 text-xl mx-auto mb-1" />
                <span className="text-sm text-gray-700">View Prescriptions</span>
              </button>
            </div>
          </div>

          {/* Health Tip */}
          <div className="bg-green-50 rounded-lg shadow-md p-4 border border-green-200">
            <h3 className="font-semibold text-green-800">💡 Health Tip</h3>
            <p className="text-sm text-green-700 mt-1">
              Regular check-ups help detect health issues early. Book your next appointment today!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;