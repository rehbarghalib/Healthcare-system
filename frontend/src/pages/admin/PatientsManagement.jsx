// frontend/src/pages/admin/PatientsManagement.jsx
import React, { useState, useEffect } from 'react';
import { 
  FaSearch, 
  FaEye, 
  FaEdit, 
  FaTrash, 
  FaUser, 
  FaCalendarAlt,
  FaPrescription,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
  FaSave,
  FaUserMd,
  FaPhone,
  FaEnvelope,
  FaVenusMars,
  FaTint
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const PatientsManagement = () => {
  const [patients, setPatients] = useState([]);
  const [filteredPatients, setFilteredPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    filterPatients();
  }, [searchTerm, patients]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/patients');
      setPatients(response.data.data);
      setFilteredPatients(response.data.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
      toast.error('Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  };

  const filterPatients = () => {
    let filtered = [...patients];
    if (searchTerm) {
      filtered = filtered.filter(patient =>
        patient.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.phone?.includes(searchTerm)
      );
    }
    setFilteredPatients(filtered);
    setCurrentPage(1);
  };

  const viewPatientDetails = async (id) => {
    try {
      const response = await api.get(`/admin/patients/${id}`);
      setSelectedPatient(response.data.data);
      setEditForm(response.data.data.profile);
      setShowModal(true);
      setIsEditing(false);
    } catch (error) {
      console.error('Error fetching patient details:', error);
      toast.error('Failed to fetch patient details');
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await api.put(`/admin/patients/${selectedPatient.profile._id}`, editForm);
      toast.success('Patient updated successfully');
      setIsEditing(false);
      fetchPatients();
      viewPatientDetails(selectedPatient.profile._id);
    } catch (error) {
      console.error('Error updating patient:', error);
      toast.error('Failed to update patient');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete patient ${name}? This action cannot be undone!`)) {
      try {
        await api.delete(`/admin/patients/${id}`);
        toast.success('Patient deleted successfully');
        fetchPatients();
        if (showModal) setShowModal(false);
      } catch (error) {
        console.error('Error deleting patient:', error);
        toast.error('Failed to delete patient');
      }
    }
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredPatients.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredPatients.length / itemsPerPage);

  const getStatusBadge = (isActive) => {
    return isActive !== false ? (
      <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Active</span>
    ) : (
      <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Inactive</span>
    );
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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Patients Management</h1>
        <p className="text-gray-500 mt-1">View and manage all registered patients</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Patients</p>
              <p className="text-2xl font-bold text-gray-800">{patients.length}</p>
            </div>
            <FaUser className="text-blue-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Active Patients</p>
              <p className="text-2xl font-bold text-green-600">{patients.filter(p => p.isActive !== false).length}</p>
            </div>
            <FaUserMd className="text-green-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Appointments</p>
              <p className="text-2xl font-bold text-purple-600">{patients.reduce((sum, p) => sum + (p.appointmentCount || 0), 0)}</p>
            </div>
            <FaCalendarAlt className="text-purple-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-orange-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Prescriptions</p>
              <p className="text-2xl font-bold text-orange-600">{patients.reduce((sum, p) => sum + (p.prescriptionCount || 0), 0)}</p>
            </div>
            <FaPrescription className="text-orange-500 text-3xl opacity-50" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="relative">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase hidden sm:table-cell">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase hidden md:table-cell">Details</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Stats</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase hidden lg:table-cell">Registered</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    No patients found
                    </td>
                </tr>
              ) : (
                currentItems.map((patient) => (
                  <tr key={patient._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => viewPatientDetails(patient._id)}>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <FaUser className="text-blue-600" />
                        </div>
                        <div className="ml-3">
                          <div className="font-medium text-gray-900">{patient.name}</div>
                          <div className="text-xs text-gray-500">ID: {patient._id.slice(-6)}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <div className="text-sm text-gray-900 flex items-center gap-1">
                        <FaEnvelope className="text-xs text-gray-400" /> {patient.email}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <FaPhone className="text-xs text-gray-400" /> {patient.phone}
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="text-sm text-gray-900">Age: {patient.age}</div>
                      <div className="text-sm text-gray-500">Gender: {patient.gender}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <span className="text-sm text-gray-600" title="Appointments">
                          📅 {patient.appointmentCount || 0}
                        </span>
                        <span className="text-sm text-gray-600" title="Prescriptions">
                          💊 {patient.prescriptionCount || 0}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500 hidden lg:table-cell">
                      {new Date(patient.registeredAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(patient.isActive)}
                    </td>
                    <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-2">
                        <button
                          onClick={() => viewPatientDetails(patient._id)}
                          className="text-blue-600 hover:text-blue-800"
                          title="View Details"
                        >
                          <FaEye />
                        </button>
                        <button
                          onClick={() => handleDelete(patient._id, patient.name)}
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
            <span className="text-sm text-gray-600">Page {currentPage} of {totalPages}</span>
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

      {/* Patient Details Modal */}
      {showModal && selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-800">Patient Details</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 text-2xl hover:text-gray-700">
                <FaTimes />
              </button>
            </div>

            <div className="p-6">
              {/* Patient Profile */}
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-full bg-blue-200 flex items-center justify-center">
                      <FaUser className="text-2xl text-blue-600" />
                    </div>
                    <div>
                      {isEditing ? (
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                          className="text-xl font-bold border rounded px-2"
                        />
                      ) : (
                        <h3 className="text-xl font-bold text-gray-800">{selectedPatient.profile.name}</h3>
                      )}
                      <p className="text-gray-500">Patient ID: {selectedPatient.profile._id}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {!isEditing ? (
                      <button onClick={handleEdit} className="px-3 py-1 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600">
                        <FaEdit className="inline mr-1" /> Edit
                      </button>
                    ) : (
                      <>
                        <button onClick={() => setIsEditing(false)} className="px-3 py-1 bg-gray-500 text-white rounded-lg">Cancel</button>
                        <button onClick={handleSave} className="px-3 py-1 bg-green-600 text-white rounded-lg">
                          <FaSave className="inline mr-1" /> Save
                        </button>
                      </>
                    )}
                    <button onClick={() => handleDelete(selectedPatient.profile._id, selectedPatient.profile.name)} className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700">
                      <FaTrash className="inline mr-1" /> Delete
                    </button>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="border rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Contact Information</h3>
                  <p><strong>Email:</strong> {selectedPatient.profile.email}</p>
                  <p><strong>Phone:</strong> 
                    {isEditing ? (
                      <input type="text" value={editForm.phone} onChange={(e) => setEditForm({...editForm, phone: e.target.value})} className="border rounded px-2 ml-2" />
                    ) : selectedPatient.profile.phone}
                  </p>
                  <p><strong>Registered:</strong> {new Date(selectedPatient.profile.registeredAt).toLocaleDateString()}</p>
                  <p><strong>Status:</strong> 
                    {isEditing ? (
                      <select value={editForm.isActive} onChange={(e) => setEditForm({...editForm, isActive: e.target.value === 'true'})} className="border rounded px-2 ml-2">
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    ) : (
                      <span className={`ml-2 px-2 py-1 text-xs rounded-full ${selectedPatient.profile.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {selectedPatient.profile.isActive ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </p>
                </div>
                <div className="border rounded-lg p-4">
                  <h3 className="font-semibold text-gray-800 mb-2">Personal Information</h3>
                  <p><strong>Age:</strong> 
                    {isEditing ? (
                      <input type="number" value={editForm.age} onChange={(e) => setEditForm({...editForm, age: e.target.value})} className="border rounded px-2 ml-2 w-20" />
                    ) : selectedPatient.profile.age || 'N/A'}
                  </p>
                  <p><strong>Gender:</strong> 
                    {isEditing ? (
                      <select value={editForm.gender} onChange={(e) => setEditForm({...editForm, gender: e.target.value})} className="border rounded px-2 ml-2">
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    ) : selectedPatient.profile.gender || 'Not specified'}
                  </p>
                  <p><strong>Blood Group:</strong> 
                    {isEditing ? (
                      <select value={editForm.bloodGroup} onChange={(e) => setEditForm({...editForm, bloodGroup: e.target.value})} className="border rounded px-2 ml-2">
                        <option value="">Select</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                      </select>
                    ) : selectedPatient.profile.bloodGroup || 'Not specified'}
                  </p>
                </div>
              </div>

              {/* Appointments History */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-800 mb-3">Appointments History ({selectedPatient.appointments?.length || 0})</h3>
                {selectedPatient.appointments?.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No appointments found</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedPatient.appointments?.map((app, idx) => (
                      <div key={idx} className="border rounded-lg p-3 flex justify-between items-center">
                        <div>
                          <p className="font-medium">Dr. {app.doctorId?.userId?.name}</p>
                          <p className="text-sm text-gray-500">{new Date(app.date).toLocaleDateString()} at {app.timeSlot}</p>
                          <p className="text-sm text-gray-500">{app.type === 'video' ? '📹 Video Call' : '🏥 In-person'}</p>
                        </div>
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          app.status === 'completed' ? 'bg-green-100 text-green-800' :
                          app.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {app.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Prescriptions */}
              <div>
                <h3 className="font-semibold text-gray-800 mb-3">Prescriptions ({selectedPatient.prescriptions?.length || 0})</h3>
                {selectedPatient.prescriptions?.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No prescriptions found</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {selectedPatient.prescriptions?.map((pres, idx) => (
                      <div key={idx} className="border rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">Dr. {pres.doctorId?.userId?.name}</p>
                            <p className="text-sm text-gray-500">{new Date(pres.date).toLocaleDateString()}</p>
                            <p className="text-sm mt-1"><strong>Diagnosis:</strong> {pres.diagnosis}</p>
                            <p className="text-sm"><strong>Medicines:</strong> {pres.medicines?.length} prescribed</p>
                            {pres.notes && <p className="text-sm text-gray-600 mt-1"><strong>Notes:</strong> {pres.notes}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientsManagement;