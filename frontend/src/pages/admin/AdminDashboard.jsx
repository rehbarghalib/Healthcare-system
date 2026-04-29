import React, { useState, useEffect } from 'react';
import { 
  FaUsers, 
  FaUserMd, 
  FaCalendarCheck, 
  FaChartLine, 
  FaUserPlus, 
  FaClock, 
  FaCheckCircle, 
  FaTimesCircle,
  FaMoneyBillWave
} from 'react-icons/fa';
import { adminService } from '../../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalAdmins: 0,
    totalUsers: 0,
    totalDoctors: 0,
    totalPatients: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
  try {
    const response = await adminService.getDashboardStats();
    console.log('Full response:', response);
    console.log('Response data:', response.data);
    console.log('Total revenue from API:', response.data?.data?.totalRevenue);
    
    // Safely set stats with fallback values
    const data = response.data?.data || {};
    setStats({
      totalAdmins: data.totalAdmins || 0,
      totalUsers: data.totalUsers || 0,
      totalDoctors: data.totalDoctors || 0,
      totalPatients: data.totalPatients || 0,
      totalAppointments: data.totalAppointments || 0,
      pendingAppointments: data.pendingAppointments || 0,
      completedAppointments: data.completedAppointments || 0,
      cancelledAppointments: data.cancelledAppointments || 0,
      totalRevenue: data.totalRevenue || 0
    });
    
    console.log('Stats after setting:', {
      totalRevenue: data.totalRevenue
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    toast.error('Failed to load dashboard stats');
  } finally {
    setLoading(false);
  }
};

  const statCards = [
  {
    title: 'Total Admins',
    value: stats.totalAdmins || 0,
    icon: <FaUsers className="text-3xl text-blue-500" />,
    color: 'bg-blue-100',
  },
  {
    title: 'Total Doctors',
    value: stats.totalDoctors || 0,
    icon: <FaUserMd className="text-3xl text-green-500" />,
    color: 'bg-green-100',
  },
  {
    title: 'Total Patients',
    value: stats.totalPatients || 0,
    icon: <FaUserPlus className="text-3xl text-purple-500" />,
    color: 'bg-purple-100',
  },
  {
    title: 'Total Appointments',
    value: stats.totalAppointments || 0,
    icon: <FaCalendarCheck className="text-3xl text-indigo-500" />,
    color: 'bg-indigo-100',
  },
  {
    title: 'Pending',
    value: stats.pendingAppointments || 0,
    icon: <FaClock className="text-3xl text-yellow-500" />,
    color: 'bg-yellow-100',
  },
  {
    title: 'Completed',
    value: stats.completedAppointments || 0,
    icon: <FaCheckCircle className="text-3xl text-green-500" />,
    color: 'bg-green-100',
  },
  {
    title: 'Cancelled',
    value: stats.cancelledAppointments || 0,
    icon: <FaTimesCircle className="text-3xl text-red-500" />,
    color: 'bg-red-100',
  },
 {
  title: 'Total Revenue',
  value: `Rs.${(stats.totalRevenue || 0).toLocaleString('en-IN')}`,
  icon: <FaMoneyBillWave className="text-3xl text-orange-500" />,
  color: 'bg-orange-100',
},
];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, Admin!</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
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

      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-md p-8 text-white">
        <h2 className="text-2xl font-bold mb-2">Healthcare System Admin Panel</h2>
        <p className="text-blue-100">
          Manage doctors, patients, appointments, and monitor hospital operations from this dashboard.
        </p>
      </div>
    </div>
  );
};

export default AdminDashboard;