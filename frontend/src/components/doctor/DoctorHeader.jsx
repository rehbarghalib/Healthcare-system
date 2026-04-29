import React, { useState, useEffect } from 'react';
import { FaBell, FaUserCircle, FaSignOutAlt, FaStethoscope } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const DoctorHeader = () => {
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Get user data from localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    console.log('Doctor header user:', userData); // Debug
    setUser(userData);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/doctor/login');
  };

  return (
    <header className="bg-white shadow-md px-4 sm:px-6 py-4 flex justify-between items-center">
      <div className="flex items-center gap-3">
        <FaStethoscope className="text-2xl text-green-600" />
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-800">Doctor Portal</h2>
          <p className="text-xs text-gray-500 hidden sm:block">Healthcare Management System</p>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <button className="text-gray-400 hover:text-gray-600 relative">
          <FaBell className="text-xl" />
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
            3
          </span>
        </button>
        
        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center space-x-2 border-l border-gray-300 pl-4"
          >
            <FaUserCircle className="text-2xl text-gray-400" />
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-gray-700">Dr. {user?.name || 'Doctor'}</p>
              <p className="text-xs text-gray-500">{user?.email || 'doctor@hospital.com'}</p>
            </div>
          </button>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 z-50">
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 flex items-center gap-2"
              >
                <FaSignOutAlt /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default DoctorHeader;