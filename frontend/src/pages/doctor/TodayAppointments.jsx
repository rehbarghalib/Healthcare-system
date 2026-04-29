import React, { useState, useEffect } from 'react';
import { 
  FaEye, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaVideo, 
  FaCalendarAlt,
  FaClock,
  FaUserMd,
  FaNotesMedical,
  FaSearch,
  FaFilter,
  FaPrint,
  FaPrescription
} from 'react-icons/fa';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const TodayAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    confirmed: 0,
    pending: 0,
    cancelled: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [searchTerm, statusFilter, appointments]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctor/appointments/today');
      const data = response.data.data || [];
      setAppointments(data);
      calculateStats(data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to fetch appointments');
      setAppointments([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const stats = {
      total: data.length,
      completed: data.filter(a => a.status === 'completed').length,
      confirmed: data.filter(a => a.status === 'confirmed').length,
      pending: data.filter(a => a.status === 'pending').length,
      cancelled: data.filter(a => a.status === 'cancelled').length
    };
    setStats(stats);
  };

  const filterAppointments = () => {
    let filtered = [...appointments];
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(a => a.status === statusFilter);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(a => 
        a.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.patientId?.phone?.includes(searchTerm) ||
        a.reason?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    filtered.sort((a, b) => {
      const timeA = a.timeSlot || '00:00';
      const timeB = b.timeSlot || '00:00';
      return timeA.localeCompare(timeB);
    });
    
    setFilteredAppointments(filtered);
  };

  const updateStatus = async (id, status) => {
    try {
      const response = await api.put(`/doctor/appointments/${id}/status`, { status });
      if (response.data.success) {
        toast.success(response.data.message);
        fetchAppointments();
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  // Helper functions for date-based restrictions
  const isAppointmentDateReached = (appointmentDate) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const appDate = new Date(appointmentDate);
    appDate.setHours(0, 0, 0, 0);
    return appDate <= today;
  };

  const canConfirmAppointment = (appointment) => {
    return appointment.status === 'pending';
  };

  const canWritePrescription = (appointment) => {
    return appointment.status === 'confirmed' && isAppointmentDateReached(appointment.date);
  };

  const canCompleteAppointment = (appointment) => {
    return appointment.status === 'confirmed' && isAppointmentDateReached(appointment.date);
  };

  const canCancelAppointment = (appointment) => {
    return (appointment.status === 'pending' || appointment.status === 'confirmed');
  };

  // Function to navigate to write prescription
  const handleWritePrescription = (appointment) => {
    if (appointment.status === 'cancelled') {
      toast.error('Cannot write prescription for cancelled appointments');
      return;
    }
    if (!isAppointmentDateReached(appointment.date)) {
      toast.error('Cannot write prescription before the appointment date');
      return;
    }
    navigate('/doctor/write-prescription', { 
      state: { 
        appointment: appointment,
        from: 'today-appointments'
      } 
    });
  };

  // Function to view appointment details
  const viewDetails = (appointment) => {
    navigate('/doctor/write-prescription', { 
      state: { 
        appointment: appointment,
        from: 'today-appointments',
        viewOnly: true
      } 
    });
  };

  const getStatusBadge = (status) => {
    const config = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: '⏳' },
      confirmed: { color: 'bg-blue-100 text-blue-800', icon: '✓' },
      completed: { color: 'bg-green-100 text-green-800', icon: '✔' },
      cancelled: { color: 'bg-red-100 text-red-800', icon: '✗' }
    };
    const { color, icon } = config[status] || config.pending;
    return (
      <span className={`px-2 py-1 text-xs rounded-full inline-flex items-center gap-1 ${color}`}>
        <span>{icon}</span> {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getAppointmentType = (type) => {
    return (
      <span className="inline-flex items-center gap-1 text-green-600">
        <FaUserMd className="text-xs" /> In-person
      </span>
    );
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Today's Appointments</h1>
        <p className="text-gray-500 mt-1">Manage your daily schedule and patient consultations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total</p>
              <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
            </div>
            <FaCalendarAlt className="text-blue-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
            </div>
            <FaClock className="text-yellow-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Confirmed</p>
              <p className="text-2xl font-bold text-blue-600">{stats.confirmed}</p>
            </div>
            <FaCheckCircle className="text-blue-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Completed</p>
              <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
            </div>
            <FaCheckCircle className="text-green-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Cancelled</p>
              <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
            </div>
            <FaTimesCircle className="text-red-500 text-3xl opacity-50" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient name, phone or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition flex items-center gap-2"
            >
              <FaPrint /> Print
            </button>
          </div>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {filteredAppointments.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              <FaCalendarAlt className="text-6xl mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">No appointments found</h3>
            <p className="text-gray-500 mt-1">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'No appointments scheduled for today'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Patient</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Date & Time</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Reason</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-medium text-gray-900">
                          {appointment.patientId?.name || 'Patient Name'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {appointment.patientId?.phone || 'No phone'}
                        </div>
                        <div className="text-xs text-gray-400">
                          {appointment.patientId?.email || 'No email'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900">{appointment.timeSlot}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(appointment.date).toLocaleDateString()}
                        {!isAppointmentDateReached(appointment.date) && appointment.status === 'confirmed' && (
                          <span className="ml-2 text-yellow-600 text-xs">(Future)</span>
                        )}
                        {isAppointmentDateReached(appointment.date) && appointment.status === 'confirmed' && (
                          <span className="ml-2 text-green-600 text-xs">(Ready)</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getAppointmentType(appointment.type)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs">
                        <p className="text-gray-700 truncate">
                          {appointment.reason || 'General Checkup'}
                        </p>
                        {appointment.notes && (
                          <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                            <FaNotesMedical className="text-xs" />
                            <span>Has notes</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(appointment.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        {/* View Details */}
                        <button
                          onClick={() => viewDetails(appointment)}
                          className="text-blue-600 hover:text-blue-800 transition"
                          title="View Details"
                        >
                          <FaEye size={18} />
                        </button>
                        
                        {/* Confirm Appointment - Only for pending appointments */}
                        {canConfirmAppointment(appointment) && (
                          <button
                            onClick={() => updateStatus(appointment._id, 'confirmed')}
                            className="text-green-600 hover:text-green-800 transition"
                            title="Confirm Appointment"
                          >
                            <FaCheckCircle size={18} />
                          </button>
                        )}
                        
                        {/* Write Prescription - Only for confirmed appointments on or after appointment date */}
                        {canWritePrescription(appointment) && (
                          <button
                            onClick={() => handleWritePrescription(appointment)}
                            className="text-purple-600 hover:text-purple-800 transition"
                            title="Write Prescription"
                          >
                            <FaPrescription size={18} />
                          </button>
                        )}
                        
                        {/* Complete Appointment - Only for confirmed appointments on or after appointment date */}
                        {canCompleteAppointment(appointment) && (
                          <button
                            onClick={() => updateStatus(appointment._id, 'completed')}
                            className="text-blue-600 hover:text-blue-800 transition"
                            title="Mark as Completed"
                          >
                            <FaCheckCircle size={18} />
                          </button>
                        )}
                        
                        {/* Cancel Appointment - Only for pending/confirmed */}
                        {canCancelAppointment(appointment) && (
                          <button
                            onClick={() => {
                              if (window.confirm('⚠️ Are you sure you want to CANCEL this appointment?')) {
                                updateStatus(appointment._id, 'cancelled');
                              }
                            }}
                            className="text-red-600 hover:text-red-800 transition"
                            title="Cancel Appointment"
                          >
                            <FaTimesCircle size={18} />
                          </button>
                        )}
                        
                        {/* Restore Appointment - Only for cancelled appointments */}
                        {appointment.status === 'cancelled' && (
                          <button
                            onClick={() => {
                              if (window.confirm('Do you want to restore this appointment back to pending?')) {
                                updateStatus(appointment._id, 'pending');
                              }
                            }}
                            className="text-green-600 hover:text-green-800 transition"
                            title="Restore Appointment"
                          >
                            <FaCheckCircle size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Quick Actions Footer */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Today's Summary</h3>
          <p className="text-sm text-blue-700">
            You have {stats.pending + stats.confirmed} pending appointments today.
            {stats.completed} completed so far.
          </p>
        </div>
        <div className="bg-green-50 rounded-lg p-4">
          <h3 className="font-semibold text-green-900 mb-2">Quick Tips</h3>
          <p className="text-sm text-green-700">
            Prescriptions can only be written on or after the appointment date.
          </p>
        </div>
        <div className="bg-purple-50 rounded-lg p-4">
          <h3 className="font-semibold text-purple-900 mb-2">Need Help?</h3>
          <p className="text-sm text-purple-700">
            Contact support if you're having trouble with the appointment system.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TodayAppointments;