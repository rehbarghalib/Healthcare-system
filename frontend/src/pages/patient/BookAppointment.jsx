// frontend/src/pages/patient/BookAppointment.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaUserMd, FaRupeeSign, FaVideo, FaHospitalUser } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const BookAppointment = () => {
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [appointmentType, setAppointmentType] = useState('in-person');
  const [reason, setReason] = useState('');
  const navigate = useNavigate();

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem('patient_token');
    const user = JSON.parse(localStorage.getItem('patient_user') || '{}');
    
    console.log('BookAppointment mounted - Token exists:', !!token);
    console.log('User role:', user.role);
    
    if (!token || user.role !== 'patient') {
      console.log('No valid token, redirecting to login');
      toast.error('Please login to continue');
      navigate('/patient/login');
      return;
    }
    
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('patient_token');
      console.log('Fetching doctors with token:', !!token);
      
      // Use direct fetch to avoid interceptor issues
      const response = await fetch('http://localhost:5000/api/patient/doctors', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      const data = await response.json();
      console.log('Doctors API response:', data);
      
      if (data.success) {
        setDoctors(data.data || []);
        setFilteredDoctors(data.data || []);
      } else {
        toast.error(data.message || 'Failed to load doctors');
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedDate || !selectedTime) {
      toast.error('Please select date and time');
      return;
    }

    try {
      const token = localStorage.getItem('patient_token');
      const response = await fetch('http://localhost:5000/api/patient/appointments', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          doctorId: selectedDoctor._id,
          date: selectedDate,
          timeSlot: selectedTime,
          type: appointmentType,
          reason: reason
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        toast.success('Appointment booked successfully!');
        setShowBookingModal(false);
        navigate('/patient/appointments');
      } else {
        toast.error(data.message || 'Failed to book appointment');
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast.error('Failed to book appointment');
    }
  };

  const availableTimeSlots = ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM'];
  const minDate = new Date().toISOString().split('T')[0];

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
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Book Appointment</h1>
        <p className="text-gray-500 mt-1">Find and book appointment with our doctors</p>
      </div>

      {/* Refresh Button */}
      <div className="mb-4 flex justify-end">
        <button
          onClick={fetchDoctors}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
        >
          Refresh Doctors
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="relative">
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by doctor name or specialization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Doctors List */}
      {filteredDoctors.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500 text-lg">No doctors found</p>
          <p className="text-sm text-gray-400 mt-2">Try adjusting your search or click Refresh</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDoctors.map((doctor) => (
            <div key={doctor._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <FaUserMd className="text-green-600 text-xl" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Dr. {doctor.name}</h3>
                    <p className="text-sm text-green-600">{doctor.specialization}</p>
                  </div>
                </div>
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-600">{doctor.qualification}</p>
                  <p className="text-sm text-gray-600">{doctor.experience} years experience</p>
                  <p className="text-sm text-gray-600 flex items-center gap-1">
                    <FaRupeeSign className="text-xs" /> {doctor.consultationFee} consultation fee
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedDoctor(doctor);
                    setShowBookingModal(true);
                  }}
                  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Book Appointment
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Booking Modal - Keep as is */}
      {showBookingModal && selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Book Appointment</h2>
                <button onClick={() => setShowBookingModal(false)} className="text-gray-500 text-2xl">×</button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600">Doctor</p>
                <p className="font-medium">Dr. {selectedDoctor.name}</p>
                <p className="text-sm text-gray-500">{selectedDoctor.specialization}</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={minDate}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {availableTimeSlots.map((time) => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`px-3 py-2 border rounded-lg text-sm ${
                          selectedTime === time
                            ? 'bg-green-600 text-white'
                            : 'hover:bg-green-50'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setAppointmentType('in-person')}
                      className={`flex-1 px-4 py-2 border rounded-lg flex items-center justify-center gap-2 ${
                        appointmentType === 'in-person' ? 'bg-green-600 text-white' : ''
                      }`}
                    >
                      <FaHospitalUser /> In-person
                    </button>
                 
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Reason</label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows="2"
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Brief reason for visit..."
                  />
                </div>

                <button
                  onClick={handleBookAppointment}
                  className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700"
                >
                  Confirm Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookAppointment;