import React from 'react';
import { Navigate } from 'react-router-dom';

const DoctorRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  
  if (!token || user.role !== 'doctor') {
    return <Navigate to="/doctor/login" />;
  }
  
  return children;
};

export default DoctorRoute;