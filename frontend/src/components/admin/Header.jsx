import React, { useState, useEffect } from 'react';
import { FaBell, FaUserCircle } from 'react-icons/fa';

const Header = () => {
  const [user, setUser] = useState({});
  useEffect(() => {
  const userData = JSON.parse(localStorage.getItem('admin_user') || '{}');
  console.log('=== HEADER DEBUG ===');
  console.log('User data from localStorage:', userData);
  console.log('User name:', userData.name);
  setUser(userData);
}, []);

  useEffect(() => {
    // Get admin info from role-specific storage
    const userData = JSON.parse(localStorage.getItem('admin_user') || '{}');
    console.log('Header loading user:', userData); // Debug
    setUser(userData);
  }, []); // This only runs once on mount

  // Alternative: Add a storage event listener to update when localStorage changes
  useEffect(() => {
    const handleStorageChange = () => {
      const userData = JSON.parse(localStorage.getItem('admin_user') || '{}');
      setUser(userData);
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <header className="bg-blue-600 shadow-sm px-6 py-4 flex justify-between items-center">
      <div>
        <h2 className="text-xl font-semibold text-white px-3 py-1 rounded">Admin Dashboard</h2>
      </div>

      <div className="flex items-center space-x-4">
        <button className="text-white hover:text-gray-200">
          <FaBell className="text-xl" />
        </button>
        
        <div className="flex items-center space-x-2">
          <FaUserCircle className="text-2xl text-white" />
          <div>
            <p className="text-sm font-medium text-white">{user.name || 'Admin'}</p>
            <p className="text-xs text-gray-200">{user.email || 'admin@healthcare.com'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;