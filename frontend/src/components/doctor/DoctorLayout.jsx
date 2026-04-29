import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaCalendarCheck, 
  FaClock, 
  FaUser, 
  FaSignOutAlt, 
  FaBars, 
  FaTimes,
  FaPrescription,
  FaCalendarAlt,
  FaUsers,
   FaRupeeSign,
    FaCog  
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import NotificationBell from '../../components/doctor/NotificationBell';

const DoctorLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if doctor is logged in
    const token = localStorage.getItem('doctor_token');
    const user = JSON.parse(localStorage.getItem('doctor_user') || '{}');
    
    if (!token || user.role !== 'doctor') {
      navigate('/doctor/login');
      return;
    }
    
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
    localStorage.removeItem('doctor_token');
    localStorage.removeItem('doctor_user');
    toast.success('Logged out successfully');
    navigate('/doctor/login');
  };

 const menuItems = [
  { path: '/doctor/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
  { path: '/doctor/profile', name: 'Profile', icon: <FaUser /> },
  { path: '/doctor/today-appointments', name: "Today's Appointments", icon: <FaCalendarCheck /> },
  { path: '/doctor/patients', name: 'My Patients', icon: <FaUsers /> },
  { path: '/doctor/all-appointments', name: "All Appointments", icon: <FaCalendarAlt /> },
  { path: '/doctor/write-prescription', name: 'Write Prescription', icon: <FaPrescription /> },
 { path: '/doctor/billing', name: 'My Earnings', icon: <FaRupeeSign /> },
  { path: '/doctor/availability', name: 'Availability', icon: <FaClock /> },
   { path: '/doctor/settings', name: 'Settings', icon: <FaCog /> },
];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Hamburger Button */}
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
          bg-gray-900 text-white fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          w-64 md:translate-x-0
        `}
      >
        <div className="p-4 border-b border-gray-800">
          <h1 className="text-xl font-bold">Doctor Portal</h1>
          <p className="text-xs text-gray-400 mt-1">Healthcare System</p>
        </div>

        <nav className="mt-6">
          {menuItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              onClick={() => isMobile && setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition ${
                  isActive ? 'bg-gray-800 text-white border-r-4 border-green-500' : ''
                }`
              }
            >
              <span className="mr-3">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}

          <button
            onClick={handleLogout}
            className="flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition w-full mt-4"
          >
            <span className="mr-3"><FaSignOutAlt /></span>
            <span>Logout</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="md:ml-64">
        {/* Top Bar with Notification Bell and Profile */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="flex justify-end items-center px-6 py-3">
            <div className="flex items-center gap-4">
              <NotificationBell />
             
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="p-4 sm:p-6">
        
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DoctorLayout;