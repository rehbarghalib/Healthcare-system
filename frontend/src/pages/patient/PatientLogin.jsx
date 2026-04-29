// frontend/src/pages/patient/PatientLogin.jsx
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaUser, FaLock, FaStethoscope, FaArrowRight } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const PatientLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // In PatientLogin.jsx - handleSubmit function
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const response = await api.post('/patient/login', { email, password });
    
    if (response.data.success) {
      // IMPORTANT: These lines must exist
      localStorage.setItem('patient_token', response.data.token);
      localStorage.setItem('patient_user', JSON.stringify(response.data.data));
      
      console.log('Token stored:', response.data.token); // Debug
      console.log('User stored:', response.data.data); // Debug
      
      toast.success('Login successful!');
      navigate('/patient/dashboard');
    }
  } catch (error) {
    console.error('Login error:', error);
    toast.error(error.response?.data?.message || 'Login failed');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-gradient-to-r from-green-600 to-teal-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8">
        <div className="text-center mb-8">
          <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaStethoscope className="text-4xl text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Patient Login</h1>
          <p className="text-gray-500 mt-1">Access your health records</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
            <div className="relative">
              <FaUser className="absolute left-3 top-3 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="patient@example.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <FaLock className="absolute left-3 top-3 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Don't have an account?{' '}
            <Link to="/patient/register" className="text-green-600 hover:text-green-700 font-medium">
              Register here <FaArrowRight className="inline text-xs" />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PatientLogin;