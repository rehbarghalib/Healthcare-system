import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { 
  FaPlus, 
  FaSearch, 
  FaTrash, 
  FaCheck, 
  FaTimes, 
  FaEye, 
  FaEyeSlash, 
  FaEnvelope, 
  FaKey,
  FaFileExcel,
  FaChevronLeft,
  FaChevronRight,
  FaUserCheck,
  FaUserTimes,
  FaClock
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const DoctorsManagement = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedDoctorProfile, setSelectedDoctorProfile] = useState(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [approvalFilter, setApprovalFilter] = useState('all');

  // Form state for adding doctor
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    licenseNumber: '',
    consultationFee: '',
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '09:00',
      endTime: '17:00'
    }
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    licenseNumber: '',
    consultationFee: '',
    availability: {
      days: [],
      startTime: '09:00',
      endTime: '17:00'
    }
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await api.get('/admin/doctors');
      setDoctors(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.password || !formData.phone) {
      toast.error('Please fill all required fields');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      const doctorData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        specialization: formData.specialization,
        qualification: formData.qualification,
        experience: parseInt(formData.experience),
        licenseNumber: formData.licenseNumber,
        consultationFee: parseInt(formData.consultationFee),
        availability: formData.availability,
        isApproved: false
      };

      await api.post('/admin/doctors', doctorData);
      
      toast.success(
        (t) => (
          <div>
            <p className="font-bold">✅ Doctor Added Successfully!</p>
            <p className="mt-1">📧 <strong>Email:</strong> {formData.email}</p>
            <p>🔑 <strong>Password:</strong> {formData.password}</p>
            <p className="text-xs text-yellow-600 mt-2">⏳ Status: Pending Approval</p>
            <p className="text-xs text-red-600 mt-1">⚠️ Save this password now - it won't be shown again!</p>
            <button 
              onClick={() => toast.dismiss(t.id)}
              className="mt-2 text-blue-600 text-sm"
            >
              Close
            </button>
          </div>
        ),
        { duration: 15000, position: 'top-center' }
      );
      
      setFormData({
        name: '',
        email: '',
        password: '',
        phone: '',
        specialization: '',
        qualification: '',
        experience: '',
        licenseNumber: '',
        consultationFee: '',
        availability: {
          days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          startTime: '09:00',
          endTime: '17:00'
        }
      });
      setShowAddModal(false);
      fetchDoctors();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add doctor');
    }
  };

  const handleDelete = async (id, doctorName) => {
    if (window.confirm(`Are you sure you want to delete Dr. ${doctorName}? This action cannot be undone!`)) {
      try {
        await api.delete(`/admin/doctors/${id}`);
        toast.success(`Dr. ${doctorName} has been deleted successfully`);
        fetchDoctors();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete doctor');
      }
    }
  };

  const handleToggleApproval = async (id, currentStatus, doctorName) => {
    const confirmMessage = currentStatus 
      ? `Are you sure you want to disapprove Dr. ${doctorName}? They will not be able to log in.`
      : `Are you sure you want to approve Dr. ${doctorName}? They will be able to log in.`;
    
    if (window.confirm(confirmMessage)) {
      try {
        await api.put(`/admin/doctors/${id}/toggle-approval`);
        toast.success(`Dr. ${doctorName} has been ${currentStatus ? 'disapproved' : 'approved'} successfully`);
        fetchDoctors();
      } catch (error) {
        toast.error('Failed to update status');
      }
    }
  };

  // Reset Password Function - Fixed
  const handleResetPassword = async (id, doctorName, doctorEmail) => {
    const newPassword = prompt(
      `Enter new password for Dr. ${doctorName}\n(Min 6 characters):`
    );
    
    if (!newPassword) return;
    
    if (newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    try {
      const response = await api.post(`/admin/doctors/${id}/reset-password`, { 
        newPassword: newPassword 
      });
      
      if (response.data.success) {
        toast.success(
          (t) => (
            <div>
              <p className="font-bold">✅ Password Reset Successfully!</p>
              <p className="mt-1">👨‍⚕️ <strong>Doctor:</strong> {doctorName}</p>
              <p>📧 <strong>Email:</strong> {doctorEmail}</p>
              <p>🔑 <strong>New Password:</strong> {newPassword}</p>
              <p className="text-xs text-red-600 mt-2">⚠️ Share this password with the doctor!</p>
              <button 
                onClick={() => toast.dismiss(t.id)}
                className="mt-2 text-blue-600 text-sm"
              >
                Close
              </button>
            </div>
          ),
          { duration: 15000, position: 'top-center' }
        );
        
        fetchDoctors();
      }
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error(error.response?.data?.message || 'Failed to reset password');
    }
  };

  const viewDoctorProfile = (doctor) => {
    setSelectedDoctorProfile(doctor);
    setShowProfileModal(true);
  };

  const handleEditClick = () => {
    setIsEditing(true);
    setEditFormData({
      name: selectedDoctorProfile.userId?.name || '',
      email: selectedDoctorProfile.userId?.email || '',
      phone: selectedDoctorProfile.userId?.phone || '',
      specialization: selectedDoctorProfile.specialization || '',
      qualification: selectedDoctorProfile.qualification || '',
      experience: selectedDoctorProfile.experience || '',
      licenseNumber: selectedDoctorProfile.licenseNumber || '',
      consultationFee: selectedDoctorProfile.consultationFee || '',
      isApproved: selectedDoctorProfile.isApproved || false,
      availability: {
        days: selectedDoctorProfile.availability?.days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        startTime: selectedDoctorProfile.availability?.startTime || '09:00',
        endTime: selectedDoctorProfile.availability?.endTime || '17:00'
      }
    });
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData({ ...editFormData, [name]: value });
  };

  const handleDaysChange = (day) => {
    const currentDays = editFormData.availability.days;
    if (currentDays.includes(day)) {
      setEditFormData({
        ...editFormData,
        availability: {
          ...editFormData.availability,
          days: currentDays.filter(d => d !== day)
        }
      });
    } else {
      setEditFormData({
        ...editFormData,
        availability: {
          ...editFormData.availability,
          days: [...currentDays, day]
        }
      });
    }
  };

  const handleSaveEdit = async () => {
    try {
      await api.put(`/admin/users/${selectedDoctorProfile.userId?._id}`, {
        name: editFormData.name,
        email: editFormData.email,
        phone: editFormData.phone
      });
      
      await api.put(`/admin/doctors/${selectedDoctorProfile._id}`, {
        specialization: editFormData.specialization,
        qualification: editFormData.qualification,
        experience: parseInt(editFormData.experience),
        licenseNumber: editFormData.licenseNumber,
        consultationFee: parseInt(editFormData.consultationFee),
        availability: editFormData.availability
      });
      
      toast.success('Doctor information updated successfully!');
      setIsEditing(false);
      fetchDoctors();
      setShowProfileModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update doctor');
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditFormData({});
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedSpecialization('');
    setApprovalFilter('all');
    setCurrentPage(1);
  };

  // Filtered doctors logic
  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.userId?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.qualification?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSpecialization = !selectedSpecialization || 
      doctor.specialization === selectedSpecialization;
    
    const matchesApproval = approvalFilter === 'all' || 
      (approvalFilter === 'approved' && doctor.isApproved === true) ||
      (approvalFilter === 'pending' && doctor.isApproved === false);
    
    return matchesSearch && matchesSpecialization && matchesApproval;
  });

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredDoctors.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredDoctors.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Export to Excel function
  const exportToExcel = () => {
    try {
      const exportData = filteredDoctors.map((doctor, index) => ({
        'S.No': index + 1,
        'Doctor Name': doctor.userId?.name || 'N/A',
        'Email': doctor.userId?.email || 'N/A',
        'Phone': doctor.userId?.phone || 'N/A',
        'Specialization': doctor.specialization || 'N/A',
        'Qualification': doctor.qualification || 'N/A',
        'Experience (Years)': doctor.experience || 'N/A',
        'License Number': doctor.licenseNumber || 'N/A',
        'Consultation Fee (Rs.)': doctor.consultationFee || 'N/A',
        'Status': doctor.isApproved ? 'Approved' : 'Pending',
        'Working Days': doctor.availability?.days?.join(', ') || 'N/A',
        'Working Hours': `${doctor.availability?.startTime || 'N/A'} - ${doctor.availability?.endTime || 'N/A'}`,
        'Joined Date': new Date(doctor.createdAt).toLocaleDateString() || 'N/A'
      }));

      const ws = XLSX.utils.json_to_sheet(exportData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Doctors List');
      const fileName = `Doctors_List_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(wb, fileName);
      
      toast.success(`Exported ${filteredDoctors.length} doctors successfully!`);
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export doctors list');
    }
  };

  const specializations = [...new Set(doctors.map(doctor => doctor.specialization))];
  
  // Stats
  const approvedCount = doctors.filter(d => d.isApproved === true).length;
  const pendingCount = doctors.filter(d => d.isApproved === false).length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading doctors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Doctors Management</h1>
          <p className="text-sm text-gray-500 mt-1">Manage all doctors in the system</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <button
            onClick={exportToExcel}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-green-700 transition text-sm sm:text-base"
          >
            <FaFileExcel /> Export to Excel
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700 transition text-sm sm:text-base"
          >
            <FaPlus /> Add New Doctor
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Doctors</p>
              <p className="text-2xl font-bold text-gray-800">{doctors.length}</p>
            </div>
            <FaUserCheck className="text-blue-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Pending Approval</p>
              <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
            </div>
            <FaClock className="text-yellow-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Approved</p>
              <p className="text-2xl font-bold text-green-600">{approvedCount}</p>
            </div>
            <FaUserCheck className="text-green-500 text-3xl opacity-50" />
          </div>
        </div>
      </div>

      {/* Search Bar & Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, specialization, or qualification..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div className="w-full md:w-48">
            <select
              value={approvalFilter}
              onChange={(e) => setApprovalFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <div className="w-full md:w-64">
            <select
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm"
            >
              <option value="">All Specializations</option>
              {specializations.map((spec, index) => (
                <option key={index} value={spec}>
                  {spec}
                </option>
              ))}
            </select>
          </div>
          {(searchTerm || selectedSpecialization || approvalFilter !== 'all') && (
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition text-sm"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Doctors Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Doctor</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase tracking-wider hidden sm:table-cell">Specialization</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase tracking-wider hidden md:table-cell">Qualification</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase tracking-wider hidden lg:table-cell">Experience</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Fee</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Status</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentItems.map((doctor) => (
                <tr 
                  key={doctor._id} 
                  className="hover:bg-gray-50 cursor-pointer"
                  onClick={() => viewDoctorProfile(doctor)}
                >
                  <td className="px-4 sm:px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900 text-sm sm:text-base">{doctor.userId?.name}</div>
                      <div className="text-xs sm:text-sm text-gray-500">{doctor.userId?.email}</div>
                      <div className="text-xs sm:text-sm text-gray-500">{doctor.userId?.phone}</div>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-gray-700 text-sm hidden sm:table-cell">{doctor.specialization}</td>
                  <td className="px-4 sm:px-6 py-4 text-gray-700 text-sm hidden md:table-cell">{doctor.qualification}</td>
                  <td className="px-4 sm:px-6 py-4 text-gray-700 text-sm hidden lg:table-cell">{doctor.experience} years</td>
                  <td className="px-4 sm:px-6 py-4 text-gray-700 text-sm">Rs.{doctor.consultationFee}</td>
                  <td className="px-4 sm:px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 w-fit ${
                      doctor.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {doctor.isApproved ? <FaUserCheck className="text-xs" /> : <FaClock className="text-xs" />}
                      {doctor.isApproved ? 'Approved' : 'Pending'}
                    </span>
                   </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="flex gap-2 flex-wrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard.writeText(doctor.userId?.email);
                          toast.success('Email copied to clipboard!');
                        }}
                        className="text-blue-600 hover:text-blue-800"
                        title="Copy Email"
                      >
                        <FaEnvelope />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleResetPassword(doctor._id, doctor.userId?.name, doctor.userId?.email);
                        }}
                        className="text-purple-600 hover:text-purple-800"
                        title="Reset Password"
                      >
                        <FaKey />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleApproval(doctor._id, doctor.isApproved, doctor.userId?.name);
                        }}
                        className={`${
                          doctor.isApproved 
                            ? 'text-red-600 hover:text-red-800' 
                            : 'text-green-600 hover:text-green-800'
                        }`}
                        title={doctor.isApproved ? 'Disapprove Doctor' : 'Approve Doctor'}
                      >
                        {doctor.isApproved ? <FaUserTimes /> : <FaUserCheck />}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(doctor._id, doctor.userId?.name);
                        }}
                        className="text-red-600 hover:text-red-800"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                   </td>
                 </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to{' '}
                  <span className="font-medium">
                    {Math.min(indexOfLastItem, filteredDoctors.length)}
                  </span>{' '}
                  of <span className="font-medium">{filteredDoctors.length}</span> results
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => paginate(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <FaChevronLeft />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                    <button
                      key={number}
                      onClick={() => paginate(number)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        currentPage === number
                          ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      }`}
                    >
                      {number}
                    </button>
                  ))}
                  <button
                    onClick={() => paginate(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <FaChevronRight />
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Doctor Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-2xl w-full my-8 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Add New Doctor</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddDoctor}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2 border-b pb-1">Personal Information</h3>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Dr. John Doe"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="doctor@example.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10 text-sm"
                      placeholder="Min 6 characters"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Doctor will use this password to login</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="9876543210"
                  />
                </div>

                <div className="sm:col-span-2 mt-2">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-700 mb-2 border-b pb-1">Professional Information</h3>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Specialization *</label>
                  <input
                    type="text"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="Cardiologist, Neurologist, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Qualification *</label>
                  <input
                    type="text"
                    name="qualification"
                    value={formData.qualification}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="MBBS, MD, MS, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience (Years) *</label>
                  <input
                    type="number"
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    required
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="5"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">License Number *</label>
                  <input
                    type="text"
                    name="licenseNumber"
                    value={formData.licenseNumber}
                    onChange={handleInputChange}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="LIC123456"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Consultation Fee (Rs.) *</label>
                  <input
                    type="number"
                    name="consultationFee"
                    value={formData.consultationFee}
                    onChange={handleInputChange}
                    required
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="500"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Add Doctor
                </button>
              </div>
            </form>

            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs sm:text-sm text-blue-800">
                <strong>Note:</strong> New doctors will be created with <strong className="text-yellow-600">"Pending Approval"</strong> status.
                <br />
                You must approve them before they can log in to the system.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Profile Modal */}
      {showProfileModal && selectedDoctorProfile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-3xl w-full my-8 max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800">
                {isEditing ? 'Edit Doctor Profile' : 'Doctor Profile'}
              </h2>
              <button
                onClick={() => {
                  setShowProfileModal(false);
                  setIsEditing(false);
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="space-y-6">
              {/* Status Banner */}
              <div className={`p-3 rounded-lg ${selectedDoctorProfile.isApproved ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
                <div className="flex items-center gap-2">
                  {selectedDoctorProfile.isApproved ? (
                    <>
                      <FaUserCheck className="text-green-600" />
                      <span className="text-green-800 font-medium">Approved Doctor - Can login to the system</span>
                    </>
                  ) : (
                    <>
                      <FaClock className="text-yellow-600" />
                      <span className="text-yellow-800 font-medium">Pending Approval - Cannot login until approved</span>
                    </>
                  )}
                </div>
              </div>

              {/* Personal Information */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 border-b pb-2 mb-3">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Full Name</p>
                    {isEditing ? (
                      <input
                        type="text"
                        name="name"
                        value={editFormData.name}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{selectedDoctorProfile.userId?.name}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email Address</p>
                    {isEditing ? (
                      <input
                        type="email"
                        name="email"
                        value={editFormData.email}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{selectedDoctorProfile.userId?.email}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Phone Number</p>
                    {isEditing ? (
                      <input
                        type="tel"
                        name="phone"
                        value={editFormData.phone}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{selectedDoctorProfile.userId?.phone}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="font-medium">
                      <span className={`px-2 py-1 text-xs rounded-full inline-flex items-center gap-1 ${selectedDoctorProfile.isApproved ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {selectedDoctorProfile.isApproved ? <FaUserCheck /> : <FaClock />}
                        {selectedDoctorProfile.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 border-b pb-2 mb-3">Professional Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500">Specialization</p>
                    {isEditing ? (
                      <input
                        type="text"
                        name="specialization"
                        value={editFormData.specialization}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{selectedDoctorProfile.specialization}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Qualification</p>
                    {isEditing ? (
                      <input
                        type="text"
                        name="qualification"
                        value={editFormData.qualification}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{selectedDoctorProfile.qualification}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Experience (Years)</p>
                    {isEditing ? (
                      <input
                        type="number"
                        name="experience"
                        value={editFormData.experience}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{selectedDoctorProfile.experience} years</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">License Number</p>
                    {isEditing ? (
                      <input
                        type="text"
                        name="licenseNumber"
                        value={editFormData.licenseNumber}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">{selectedDoctorProfile.licenseNumber}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Consultation Fee (Rs.)</p>
                    {isEditing ? (
                      <input
                        type="number"
                        name="consultationFee"
                        value={editFormData.consultationFee}
                        onChange={handleEditInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                      />
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">Rs.{selectedDoctorProfile.consultationFee}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Availability Information */}
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-700 border-b pb-2 mb-3">Availability</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-2">Working Days</p>
                    {isEditing ? (
                      <div className="flex flex-wrap gap-2">
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                          <label key={day} className="flex items-center gap-1">
                            <input
                              type="checkbox"
                              checked={editFormData.availability?.days?.includes(day)}
                              onChange={() => handleDaysChange(day)}
                              className="rounded"
                            />
                            <span className="text-xs">{day.substring(0, 3)}</span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedDoctorProfile.availability?.days?.map((day, idx) => (
                          <span key={idx} className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                            {day}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Working Hours</p>
                    {isEditing ? (
                      <div className="flex gap-2">
                        <input
                          type="time"
                          name="startTime"
                          value={editFormData.availability?.startTime}
                          onChange={(e) => setEditFormData({
                            ...editFormData,
                            availability: { ...editFormData.availability, startTime: e.target.value }
                          })}
                          className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                        <span className="self-center">to</span>
                        <input
                          type="time"
                          name="endTime"
                          value={editFormData.availability?.endTime}
                          onChange={(e) => setEditFormData({
                            ...editFormData,
                            availability: { ...editFormData.availability, endTime: e.target.value }
                          })}
                          className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                    ) : (
                      <p className="font-medium text-gray-900 text-sm sm:text-base">
                        {selectedDoctorProfile.availability?.startTime} - {selectedDoctorProfile.availability?.endTime}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="border-t pt-4 flex flex-wrap justify-end gap-2 sm:gap-3">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleCancelEdit}
                      className="px-3 sm:px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition text-sm"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                    >
                      Save Changes
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={handleEditClick}
                      className="px-3 sm:px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition text-sm"
                    >
                      Edit Profile
                    </button>
                    {!selectedDoctorProfile.isApproved && (
                      <button
                        onClick={() => {
                          handleToggleApproval(selectedDoctorProfile._id, selectedDoctorProfile.isApproved, selectedDoctorProfile.userId?.name);
                          setShowProfileModal(false);
                        }}
                        className="px-3 sm:px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
                      >
                        Approve Doctor
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setShowProfileModal(false);
                        handleResetPassword(selectedDoctorProfile._id, selectedDoctorProfile.userId?.name, selectedDoctorProfile.userId?.email);
                      }}
                      className="px-3 sm:px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm"
                    >
                      Reset Password
                    </button>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(selectedDoctorProfile.userId?.email);
                        toast.success('Email copied to clipboard!');
                      }}
                      className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                    >
                      Copy Email
                    </button>
                    <button
                      onClick={() => setShowProfileModal(false)}
                      className="px-3 sm:px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition text-sm"
                    >
                      Close
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorsManagement;