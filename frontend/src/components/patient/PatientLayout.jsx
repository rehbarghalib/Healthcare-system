// frontend/src/components/patient/PatientLayout.jsx
import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { FaCog } from 'react-icons/fa';  // Add import
import { 
  FaHome, 
  FaCalendarAlt, 
  FaPrescription, 
  FaUser, 
  FaSignOutAlt, 
  FaBars, 
  FaTimes,
  FaStethoscope
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';

const PatientLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [patientName, setPatientName] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('patient_token');
    const user = JSON.parse(localStorage.getItem('patient_user') || '{}');
    
    if (!token || user.role !== 'patient') {
      navigate('/patient/login');
      return;
    }
    
    setPatientName(user.name || 'Patient');
    
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('patient_token');
    localStorage.removeItem('patient_user');
    toast.success('Logged out successfully');
    navigate('/patient/login');
  };

  const menuItems = [
    { path: '/patient/dashboard', name: 'Dashboard', icon: <FaHome /> },
    { path: '/patient/appointments', name: 'My Appointments', icon: <FaCalendarAlt /> },
    { path: '/patient/prescriptions', name: 'Prescriptions', icon: <FaPrescription /> },
    { path: '/patient/profile', name: 'Profile', icon: <FaUser /> },
    { path: '/patient/settings', name: 'Settings', icon: <FaCog /> }, 
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Hamburger Button */}
      {isMobile && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="fixed top-4 left-4 z-50 bg-green-600 text-white p-2 rounded-lg shadow-lg hover:bg-green-700 transition md:hidden"
        >
          {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      )}

      {/* Overlay */}
      {isMobile && isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden" onClick={() => setIsOpen(false)} />
      )}

      {/* Sidebar */}
      <div
        className={`
          bg-gradient-to-b from-green-800 to-teal-800 text-white fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          w-64 md:translate-x-0
        `}
      >
        <div className="p-4 border-b border-green-700">
          <div className="flex items-center gap-2">
            <FaStethoscope className="text-2xl" />
            <div>
              <h1 className="text-xl font-bold">Patient Portal</h1>
              <p className="text-xs text-green-200 mt-1">Healthcare System</p>
            </div>
          </div>
        </div>

        <nav className="mt-6">
          {menuItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              onClick={() => isMobile && setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center px-6 py-3 text-green-100 hover:bg-green-700 hover:text-white transition ${
                  isActive ? 'bg-green-700 text-white border-r-4 border-yellow-400' : ''
                }`
              }
            >
              <span className="mr-3">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}

          <button
            onClick={handleLogout}
            className="flex items-center px-6 py-3 text-green-100 hover:bg-green-700 hover:text-white transition w-full mt-4"
          >
            <span className="mr-3"><FaSignOutAlt /></span>
            <span>Logout</span>
          </button>
        </nav>
        
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-green-700 text-center">
          <p className="text-xs text-green-300">Welcome, {patientName}</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="md:ml-64">
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default PatientLayout;