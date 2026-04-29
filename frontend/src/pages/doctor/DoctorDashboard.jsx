import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaCalendarCheck, 
  FaUsers, 
  FaClock, 
  FaRupeeSign, 
  FaUserCircle,
  FaPrescription,
  FaChartLine,
  FaBell,
  FaVideo,
  FaHospitalUser,
  FaArrowRight,
  FaCheckCircle,
  FaSpinner,
  FaTimesCircle
} from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const DoctorDashboard = () => {
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingAppointments: 0,
    totalEarnings: 0,
    completedAppointments: 0,
    cancelledAppointments: 0
  });
  const [loading, setLoading] = useState(true);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);
  const [doctorName, setDoctorName] = useState('');
  const [doctorEmail, setDoctorEmail] = useState('');
  const [greeting, setGreeting] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    // Get doctor info from role-specific storage
    const user = JSON.parse(localStorage.getItem('doctor_user') || '{}');
    setDoctorName(user.name || 'Doctor');
    setDoctorEmail(user.email || '');
    
    // Set greeting based on time of day
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
    
    fetchDashboardData();
    fetchTodayAppointments();
    fetchRecentPatients();
    fetchEarningsSummary(); // ADD THIS - Fetch earnings data
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/doctor/dashboard/stats');
      setStats(prev => ({ ...prev, ...response.data.data }));
    } catch (error) {
      console.error('Failed to fetch stats', error);
    }
  };

  const fetchTodayAppointments = async () => {
    try {
      const response = await api.get('/doctor/appointments/today');
      setTodayAppointments(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch appointments', error);
    }
  };

  const fetchRecentPatients = async () => {
    try {
      const response = await api.get('/doctor/patients/recent');
      setRecentPatients(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch recent patients', error);
    }
  };

  // ADD THIS FUNCTION - Fetch earnings summary
  const fetchEarningsSummary = async () => {
    try {
      const response = await api.get('/doctor/bills/summary');
      if (response.data.success) {
        setStats(prev => ({
          ...prev,
          totalEarnings: response.data.data?.totalEarnings || 0
        }));
      }
    } catch (error) {
      console.error('Failed to fetch earnings:', error);
      // Don't show toast error here as it's not critical
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return <FaCheckCircle className="text-green-500" />;
      case 'confirmed': return <FaSpinner className="text-blue-500 animate-spin" />;
      case 'cancelled': return <FaTimesCircle className="text-red-500" />;
      default: return <FaClock className="text-yellow-500" />;
    }
  };

  const getTimeRemaining = (timeSlot) => {
    const now = new Date();
    const [hours, minutes] = timeSlot.split(':');
    const appointmentTime = new Date();
    appointmentTime.setHours(parseInt(hours), parseInt(minutes), 0);
    
    const diff = appointmentTime - now;
    if (diff < 0) return 'Passed';
    const diffMinutes = Math.floor(diff / 60000);
    if (diffMinutes < 60) return `${diffMinutes} min left`;
    return `${Math.floor(diffMinutes / 60)} hr left`;
  };

  const statCards = [
    { 
      title: "Today's Appointments", 
      value: stats.todayAppointments, 
      icon: <FaCalendarCheck className="text-3xl text-blue-500" />, 
      color: "bg-blue-100",
      link: "/doctor/today-appointments"
    },
    { 
      title: "Total Patients", 
      value: stats.totalPatients, 
      icon: <FaUsers className="text-3xl text-green-500" />, 
      color: "bg-green-100",
      link: "/doctor/patients"
    },
    { 
      title: "Pending Appointments", 
      value: stats.pendingAppointments, 
      icon: <FaClock className="text-3xl text-yellow-500" />, 
      color: "bg-yellow-100",
      link: "/doctor/today-appointments"
    },
    { 
      title: "Total Earnings", 
      value: `₹${(stats.totalEarnings || 0).toLocaleString()}`, 
      icon: <FaRupeeSign className="text-3xl text-purple-500" />, 
      color: "bg-purple-100",
      link: "/doctor/billing"  // Add billing page link
    },
  ];

  // Additional stats for the second row
  const additionalStats = [
    { title: "Completed", value: stats.completedAppointments || 0, icon: <FaCheckCircle className="text-green-500" />, color: "bg-green-50" },
    { title: "Cancelled", value: stats.cancelledAppointments || 0, icon: <FaTimesCircle className="text-red-500" />, color: "bg-red-50" },
    { title: "Completion Rate", value: stats.todayAppointments ? `${Math.round((stats.completedAppointments / stats.todayAppointments) * 100)}%` : "0%", icon: <FaChartLine className="text-indigo-500" />, color: "bg-indigo-50" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Welcome Header with Gradient Background */}
      <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-xl shadow-lg p-6 mb-8 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 mb-3 sm:mb-0">
            <FaUserCircle className="text-5xl" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold">
                {greeting}, Dr. {doctorName}!
              </h1>
              <p className="text-green-100 mt-1 text-sm sm:text-base">
                Here's your practice overview for today
              </p>
              {doctorEmail && (
                <p className="text-green-100 text-xs mt-1 opacity-75">{doctorEmail}</p>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => navigate('/doctor/write-prescription')}
              className="bg-white text-green-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition flex items-center gap-2"
            >
              <FaPrescription /> Write Prescription
            </button>
            <button 
              onClick={() => navigate('/doctor/today-appointments')}
              className="bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-800 transition flex items-center gap-2"
            >
              View Schedule <FaArrowRight size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards - First Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {statCards.map((card, index) => (
          <div 
            key={index} 
            onClick={() => card.link !== '#' && navigate(card.link)}
            className={`bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition transform hover:scale-105 ${card.link !== '#' ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-2">{card.value}</p>
              </div>
              <div className={`${card.color} p-3 rounded-full`}>{card.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Cards - Second Row (Additional Metrics) */}
      {additionalStats.some(stat => stat.value !== 0) && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          {additionalStats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-xs">{stat.title}</p>
                  <p className="text-xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-2 rounded-full`}>{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Appointments Section */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-800">Today's Appointments</h2>
              <span className="text-sm text-gray-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>
          
          {todayAppointments.length === 0 ? (
            <div className="text-center py-12">
              <FaCalendarCheck className="text-5xl text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No appointments scheduled for today.</p>
              <p className="text-sm text-gray-400 mt-1">Enjoy your day! 🎉</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {todayAppointments.map((appointment) => (
                <div key={appointment._id} className="p-4 hover:bg-gray-50 transition">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        {getStatusIcon(appointment.status)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">
                          {appointment.patientId?.name || 'Unknown Patient'}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-1">
                          <span className="text-sm text-gray-500 flex items-center gap-1">
                            <FaClock size={12} /> {appointment.timeSlot}
                          </span>
                          <span className="text-xs text-gray-400">
                            {getTimeRemaining(appointment.timeSlot)}
                          </span>
                          <span className="text-xs text-green-600 flex items-center gap-1">
                            <FaHospitalUser size={10} /> In-person
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {appointment.status !== 'completed' && appointment.status !== 'cancelled' && (
                        <button
                          onClick={() => navigate('/doctor/write-prescription', { 
                            state: { appointment: appointment }
                          })}
                          className="text-sm bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 transition"
                        >
                          Start
                        </button>
                      )}
                      <button
                        onClick={() => navigate('/doctor/write-prescription', { 
                          state: { appointment: appointment }
                        })}
                        className="text-sm text-gray-600 hover:text-gray-800"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {todayAppointments.length > 0 && (
            <div className="bg-gray-50 px-6 py-3 border-t">
              <button 
                onClick={() => navigate('/doctor/today-appointments')}
                className="text-green-600 hover:text-green-800 text-sm font-medium flex items-center gap-1"
              >
                View all appointments <FaArrowRight size={12} />
              </button>
            </div>
          )}
        </div>

        {/* Recent Patients & Quick Actions */}
        <div className="space-y-6">
          {/* Recent Patients */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h2 className="text-lg font-bold text-gray-800">Recent Patients</h2>
            </div>
            {recentPatients.length === 0 ? (
              <div className="text-center py-8">
                <FaUsers className="text-4xl text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">No recent patients</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {recentPatients.slice(0, 5).map((patient, index) => (
                  <div key={index} className="p-4 hover:bg-gray-50 transition flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{patient.name}</p>
                      <p className="text-sm text-gray-500">Last visit: {patient.lastVisit ? new Date(patient.lastVisit).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <button
                      onClick={() => navigate('/doctor/write-prescription', { state: { patient: patient } })}
                      className="text-green-600 hover:text-green-800 text-sm"
                    >
                      Prescribe
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div className="bg-gray-50 px-6 py-3 border-t">
              <button 
                onClick={() => navigate('/doctor/patients')}
                className="text-green-600 hover:text-green-800 text-sm font-medium flex items-center gap-1"
              >
                View all patients <FaArrowRight size={12} />
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-800 mb-4">⚡ Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => navigate('/doctor/write-prescription')}
                className="flex items-center justify-center gap-2 bg-white p-3 rounded-lg hover:shadow-md transition"
              >
                <FaPrescription className="text-green-600" />
                <span className="text-sm font-medium">Write Rx</span>
              </button>
              <button
                onClick={() => navigate('/doctor/patients')}
                className="flex items-center justify-center gap-2 bg-white p-3 rounded-lg hover:shadow-md transition"
              >
                <FaUsers className="text-blue-600" />
                <span className="text-sm font-medium">Patients</span>
              </button>
              <button
                onClick={() => navigate('/doctor/availability')}
                className="flex items-center justify-center gap-2 bg-white p-3 rounded-lg hover:shadow-md transition"
              >
                <FaClock className="text-purple-600" />
                <span className="text-sm font-medium">Schedule</span>
              </button>
              <button
                onClick={() => navigate('/doctor/billing')}  // Add billing button
                className="flex items-center justify-center gap-2 bg-white p-3 rounded-lg hover:shadow-md transition"
              >
                <FaRupeeSign className="text-orange-600" />
                <span className="text-sm font-medium">Earnings</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;