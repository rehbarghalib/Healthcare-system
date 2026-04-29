// frontend/src/pages/doctor/AllAppointments.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaCalendarAlt, 
  FaSearch, 
  FaEye, 
  FaPrescription,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaUserMd,
  FaUser
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const AllAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [searchTerm, statusFilter, dateRange, appointments]);

  const fetchAllAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctor/appointments');
      setAppointments(response.data.data || []);
      setFilteredAppointments(response.data.data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (id, status) => {
    try {
      const response = await api.put(`/doctor/appointments/${id}/status`, { status });
      if (response.data.success) {
        toast.success(response.data.message);
        fetchAllAppointments();
        if (showDetailsModal) setShowDetailsModal(false);
      }
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const filterAppointments = () => {
    let filtered = [...appointments];

    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.patientId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.patientId?.phone?.includes(searchTerm) ||
        app.reason?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    if (dateRange.startDate) {
      filtered = filtered.filter(app => new Date(app.date) >= new Date(dateRange.startDate));
    }
    if (dateRange.endDate) {
      filtered = filtered.filter(app => new Date(app.date) <= new Date(dateRange.endDate));
    }

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    setFilteredAppointments(filtered);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateRange({ startDate: '', endDate: '' });
  };

  const viewAppointmentDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setShowDetailsModal(true);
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

  const getStatusBadge = (status) => {
    const config = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: <FaClock />, label: 'Pending' },
      confirmed: { color: 'bg-blue-100 text-blue-800', icon: <FaCheckCircle />, label: 'Confirmed' },
      completed: { color: 'bg-green-100 text-green-800', icon: <FaCheckCircle />, label: 'Completed' },
      cancelled: { color: 'bg-red-100 text-red-800', icon: <FaTimesCircle />, label: 'Cancelled' }
    };
    const { color, icon, label } = config[status] || config.pending;
    return (
      <span className={`px-2 py-1 text-xs rounded-full inline-flex items-center gap-1 ${color}`}>
        {icon} {label}
      </span>
    );
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAppointments.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredAppointments.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Patient Name', 'Phone', 'Date', 'Time', 'Type', 'Status', 'Reason'];
    const rows = filteredAppointments.map(app => [
      app.patientId?.name || 'N/A',
      app.patientId?.phone || 'N/A',
      new Date(app.date).toLocaleDateString(),
      app.timeSlot,
      'In-person',
      app.status,
      app.reason || 'General Checkup'
    ]);

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export started!');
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
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">All Appointments</h1>
        <p className="text-gray-500 mt-1">View and manage all your patient appointments</p>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-3 text-center border-l-4 border-blue-500">
          <p className="text-xs text-gray-500">Total</p>
          <p className="text-xl font-bold text-gray-800">{appointments.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-3 text-center border-l-4 border-yellow-500">
          <p className="text-xs text-gray-500">Pending</p>
          <p className="text-xl font-bold text-yellow-600">{appointments.filter(a => a.status === 'pending').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-3 text-center border-l-4 border-blue-500">
          <p className="text-xs text-gray-500">Confirmed</p>
          <p className="text-xl font-bold text-blue-600">{appointments.filter(a => a.status === 'confirmed').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-3 text-center border-l-4 border-green-500">
          <p className="text-xs text-gray-500">Completed</p>
          <p className="text-xl font-bold text-green-600">{appointments.filter(a => a.status === 'completed').length}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-3 text-center border-l-4 border-red-500">
          <p className="text-xs text-gray-500">Cancelled</p>
          <p className="text-xl font-bold text-red-600">{appointments.filter(a => a.status === 'cancelled').length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient name, phone, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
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
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="Start Date"
          />
          <input
            type="date"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            placeholder="End Date"
          />
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
          >
            <FaDownload /> Export
          </button>
          {(searchTerm || statusFilter !== 'all' || dateRange.startDate || dateRange.endDate) && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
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
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                    No appointments found
                   </td>
                </tr>
              ) : (
                currentItems.map((appointment) => (
                  <tr key={appointment._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4" onClick={() => viewAppointmentDetails(appointment)}>
                      <div className="flex items-center gap-3 cursor-pointer">
                        <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                          <FaUser className="text-green-600 text-sm" />
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900">{appointment.patientId?.name || 'Unknown'}</div>
                          <div className="text-xs text-gray-500">{appointment.patientId?.phone || 'No phone'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-gray-900">{new Date(appointment.date).toLocaleDateString()}</div>
                      <div className="text-sm text-gray-500">{appointment.timeSlot}</div>
                      {!isAppointmentDateReached(appointment.date) && appointment.status === 'confirmed' && (
                        <span className="text-xs text-yellow-600 ml-1">(Future)</span>
                      )}
                      {isAppointmentDateReached(appointment.date) && appointment.status === 'confirmed' && (
                        <span className="text-xs text-green-600 ml-1">(Ready)</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 text-green-600">
                        <FaUserMd className="text-green-500" /> In-person
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs truncate text-gray-700">
                        {appointment.reason || 'General Checkup'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(appointment.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => viewAppointmentDetails(appointment)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View Details"
                        >
                          <FaEye />
                        </button>
                        
                        {/* Confirm Appointment - Only for pending */}
                        {canConfirmAppointment(appointment) && (
                          <button
                            onClick={() => updateAppointmentStatus(appointment._id, 'confirmed')}
                            className="text-green-600 hover:text-green-800"
                            title="Confirm"
                          >
                            <FaCheckCircle />
                          </button>
                        )}
                        
                        {/* Write Prescription - Only for confirmed on or after appointment date */}
                        {canWritePrescription(appointment) && (
                          <button
                            onClick={() => navigate('/doctor/write-prescription', { state: { appointment } })}
                            className="text-purple-600 hover:text-purple-800"
                            title="Write Prescription"
                          >
                            <FaPrescription />
                          </button>
                        )}
                        
                        {/* Complete Appointment - Only for confirmed on or after appointment date */}
                        {canCompleteAppointment(appointment) && (
                          <button
                            onClick={() => updateAppointmentStatus(appointment._id, 'completed')}
                            className="text-blue-600 hover:text-blue-800"
                            title="Complete"
                          >
                            <FaCheckCircle />
                          </button>
                        )}
                        
                        {/* Cancel Appointment - Only for pending/confirmed */}
                        {canCancelAppointment(appointment) && (
                          <button
                            onClick={() => {
                              if (window.confirm('⚠️ Are you sure you want to CANCEL this appointment?')) {
                                updateAppointmentStatus(appointment._id, 'cancelled');
                              }
                            }}
                            className="text-red-600 hover:text-red-800"
                            title="Cancel"
                          >
                            <FaTimesCircle />
                          </button>
                        )}
                        
                        {/* Restore Appointment - Only for cancelled */}
                        {appointment.status === 'cancelled' && (
                          <button
                            onClick={() => {
                              if (window.confirm('Do you want to restore this appointment back to pending?')) {
                                updateAppointmentStatus(appointment._id, 'pending');
                              }
                            }}
                            className="text-green-600 hover:text-green-800"
                            title="Restore"
                          >
                            <FaCheckCircle />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center px-6 py-3 bg-white border-t">
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              <FaChevronLeft />
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages} ({filteredAppointments.length} appointments)
            </span>
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              <FaChevronRight />
            </button>
          </div>
        )}
      </div>

      {/* Appointment Details Modal */}
      {showDetailsModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Appointment Details</h2>
                <button onClick={() => setShowDetailsModal(false)} className="text-gray-500 text-2xl hover:text-gray-700">
                  ×
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Patient</p>
                  <p className="font-medium text-gray-900">{selectedAppointment.patientId?.name}</p>
                  <p className="text-sm text-gray-600">{selectedAppointment.patientId?.phone}</p>
                  <p className="text-sm text-gray-600">{selectedAppointment.patientId?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date & Time</p>
                  <p className="text-gray-900">{new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.timeSlot}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Reason</p>
                  <p className="text-gray-900">{selectedAppointment.reason || 'General Checkup'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  {getStatusBadge(selectedAppointment.status)}
                </div>
                <div className="pt-4 flex gap-2">
                  {canConfirmAppointment(selectedAppointment) && (
                    <button
                      onClick={() => {
                        updateAppointmentStatus(selectedAppointment._id, 'confirmed');
                        setShowDetailsModal(false);
                      }}
                      className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                    >
                      Confirm
                    </button>
                  )}
                  {canCompleteAppointment(selectedAppointment) && (
                    <button
                      onClick={() => {
                        updateAppointmentStatus(selectedAppointment._id, 'completed');
                        setShowDetailsModal(false);
                      }}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                    >
                      Complete
                    </button>
                  )}
                  {canWritePrescription(selectedAppointment) && (
                    <button
                      onClick={() => {
                        navigate('/doctor/write-prescription', { state: { appointment: selectedAppointment } });
                        setShowDetailsModal(false);
                      }}
                      className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700"
                    >
                      Prescription
                    </button>
                  )}
                  <button
                    onClick={() => setShowDetailsModal(false)}
                    className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AllAppointments;