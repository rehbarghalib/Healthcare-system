import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaUserMd, 
  FaUsers, 
  FaCalendarCheck, 
  FaMoneyBillWave,
  FaCog,
  FaSignOutAlt,
  FaBars,
  FaTimes
} from 'react-icons/fa';

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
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
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/admin/login';
  };

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const menuItems = [
    { path: '/admin/dashboard', name: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/admin/doctors', name: 'Doctors', icon: <FaUserMd /> },
    { path: '/admin/patients', name: 'Patients', icon: <FaUsers /> },
    { path: '/admin/appointments', name: 'Appointments', icon: <FaCalendarCheck /> },
  { path: '/admin/billing', name: 'Billing', icon: <FaMoneyBillWave /> },
    { path: '/admin/settings', name: 'Settings', icon: <FaCog /> },
  ];

  return (
    <>
      {/* Hamburger Button - Only visible on mobile */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-50 bg-gray-900 text-white p-2 rounded-lg shadow-lg hover:bg-gray-800 transition md:hidden"
        >
          {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
      )}

      {/* Overlay - Only visible on mobile when sidebar is open */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
          bg-gray-900 text-white fixed left-0 top-0 h-full z-40 transition-all duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          ${isMobile ? 'w-64' : 'w-64'}
          md:translate-x-0
        `}
      >
        <div className="p-4 border-b border-gray-800">
          <h1 className="text-xl font-bold">Healthcare System</h1>
          <p className="text-xs text-gray-400 mt-1">Admin Panel</p>
        </div>

        <nav className="mt-6 overflow-y-auto h-[calc(100vh-80px)]">
          {menuItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.path}
              onClick={() => isMobile && setIsOpen(false)}
              className={({ isActive }) =>
                `flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition ${
                  isActive ? 'bg-gray-800 text-white border-r-4 border-blue-500' : ''
                }`
              }
            >
              <span className="mr-3">{item.icon}</span>
              <span>{item.name}</span>
            </NavLink>
          ))}

          <button
            onClick={() => {
              handleLogout();
              if (isMobile) setIsOpen(false);
            }}
            className="flex items-center px-6 py-3 text-gray-300 hover:bg-gray-800 hover:text-white transition w-full mt-4"
          >
            <span className="mr-3"><FaSignOutAlt /></span>
            <span>Logout</span>
          </button>
        </nav>
      </div>

      {/* Main content margin adjustment for desktop */}
      <div className={`${!isMobile ? 'ml-64' : ''} transition-all duration-300`} />
    </>
  );
};

export default Sidebar;