import React, { useState, useEffect } from 'react';
import { 
  FaSearch, 
  FaEye, 
  FaEdit, 
  FaTrash, 
  FaUserMd, 
  FaUser,
  FaCalendarAlt,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaClock as FaPending,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaFilter
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const AppointmentsManagement = () => {
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [searchTerm, statusFilter, appointments]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/appointments');
      setAppointments(response.data.data || []);
      setFilteredAppointments(response.data.data || []);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = () => {
    let filtered = [...appointments];
    
    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.doctor?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.patient?.phone?.includes(searchTerm)
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(app => app.status === statusFilter);
    }
    
    setFilteredAppointments(filtered);
    setCurrentPage(1);
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admin/appointments/${id}/status`, { status });
      toast.success(`Appointment ${status} successfully`);
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const deleteAppointment = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await api.delete(`/admin/appointments/${id}`);
        toast.success('Appointment deleted successfully');
        fetchAppointments();
      } catch (error) {
        toast.error('Failed to delete appointment');
      }
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: <FaPending size={12} />, label: 'Pending' },
      confirmed: { color: 'bg-blue-100 text-blue-800', icon: <FaCheckCircle size={12} />, label: 'Confirmed' },
      completed: { color: 'bg-green-100 text-green-800', icon: <FaCheckCircle size={12} />, label: 'Completed' },
      cancelled: { color: 'bg-red-100 text-red-800', icon: <FaTimesCircle size={12} />, label: 'Cancelled' }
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

  // Export to CSV
  const exportToCSV = () => {
    const headers = ['Patient Name', 'Patient Phone', 'Doctor Name', 'Specialization', 'Date', 'Time', 'Status', 'Reason'];
    const rows = filteredAppointments.map(app => [
      app.patient?.name || 'N/A',
      app.patient?.phone || 'N/A',
      app.doctor?.name || 'N/A',
      app.doctor?.specialization || 'N/A',
      new Date(app.date).toLocaleDateString(),
      app.timeSlot,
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
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Appointments Management</h1>
        <p className="text-gray-500 mt-1">View and manage all appointments across the system</p>
      </div>

      {/* Stats Cards */}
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
              placeholder="Search by patient name, doctor name, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
          >
            <FaDownload /> Export
          </button>
          {(searchTerm || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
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
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Date & Time</th>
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
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-900">{appointment.patient?.name}</div>
                          <div className="text-xs text-gray-500">{appointment.patient?.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaUserMd className="text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-900">{appointment.doctor?.name}</div>
                          <div className="text-xs text-gray-500">{appointment.doctor?.specialization}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-gray-400" />
                        <div>
                          <div>{new Date(appointment.date).toLocaleDateString()}</div>
                          <div className="text-sm text-gray-500">{appointment.timeSlot}</div>
                        </div>
                      </div>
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
                        <select
                          value={appointment.status}
                          onChange={(e) => updateStatus(appointment._id, e.target.value)}
                          className="text-sm border rounded px-2 py-1"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          onClick={() => deleteAppointment(appointment._id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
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
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              <FaChevronLeft />
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages} ({filteredAppointments.length} appointments)
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              <FaChevronRight />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AppointmentsManagement;