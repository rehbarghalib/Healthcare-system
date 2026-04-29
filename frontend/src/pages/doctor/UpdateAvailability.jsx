import React, { useState, useEffect } from 'react';
import { FaSave } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const UpdateAvailability = () => {
  const [availability, setAvailability] = useState({
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    startTime: '09:00',
    endTime: '17:00',
    breakStart: '13:00',
    breakEnd: '14:00',
    isAvailable: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      const response = await api.get('/doctor/availability');
      const data = response.data.data;
      setAvailability({
        days: data.days || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        startTime: data.startTime || '09:00',
        endTime: data.endTime || '17:00',
        breakStart: data.breakStart || '13:00',
        breakEnd: data.breakEnd || '14:00',
        isAvailable: data.isAvailable !== undefined ? data.isAvailable : true
      });
    } catch (error) {
      console.error('Error fetching availability:', error);
      toast.error('Failed to fetch availability');
    }
  };

  const handleDayToggle = (day) => {
    const currentDays = availability.days;
    if (currentDays.includes(day)) {
      setAvailability({
        ...availability,
        days: currentDays.filter(d => d !== day)
      });
    } else {
      setAvailability({
        ...availability,
        days: [...currentDays, day]
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await api.put('/doctor/availability', availability);
      toast.success('Availability updated successfully!');
    } catch (error) {
      console.error('Error saving availability:', error);
      toast.error(error.response?.data?.message || 'Failed to update availability');
    } finally {
      setLoading(false);
    }
  };

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Update Availability</h1>
        <p className="text-gray-500 mt-1">Set your working hours and days</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Working Days */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Working Days</h2>
          <div className="flex flex-wrap gap-3">
            {daysOfWeek.map((day) => (
              <label key={day} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={availability.days.includes(day)}
                  onChange={() => handleDayToggle(day)}
                  className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
                />
                <span className="text-gray-700">{day}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Working Hours</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
              <input
                type="time"
                value={availability.startTime}
                onChange={(e) => setAvailability({ ...availability, startTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
              <input
                type="time"
                value={availability.endTime}
                onChange={(e) => setAvailability({ ...availability, endTime: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        {/* Break Hours */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Break Hours</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Break Start</label>
              <input
                type="time"
                value={availability.breakStart || '13:00'}
                onChange={(e) => setAvailability({ ...availability, breakStart: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Break End</label>
              <input
                type="time"
                value={availability.breakEnd || '14:00'}
                onChange={(e) => setAvailability({ ...availability, breakEnd: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>
        </div>

        {/* Status */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Practice Status</h2>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={availability.isAvailable}
              onChange={(e) => setAvailability({ ...availability, isAvailable: e.target.checked })}
              className="w-4 h-4 text-green-600 rounded focus:ring-green-500"
            />
            <span className="text-gray-700">Available for appointments</span>
          </label>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50"
          >
            <FaSave /> {loading ? 'Saving...' : 'Save Availability'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateAvailability;