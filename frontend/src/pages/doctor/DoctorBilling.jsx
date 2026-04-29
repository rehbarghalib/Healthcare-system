import React, { useState, useEffect } from 'react';
import { 
  FaRupeeSign, 
  FaMoneyBillWave, 
  FaCalendarAlt,
  FaUser,
  FaCheckCircle,
  FaClock,
  FaChartLine,
  FaArrowLeft
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';

const DoctorBilling = () => {
  const [bills, setBills] = useState([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    pendingPayments: 0,
    totalConsultations: 0,
    paidConsultations: 0,
    pendingConsultations: 0
  });
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const response = await api.get('/doctor/bills');
      setBills(response.data.data.bills || []);
      setStats(response.data.data.stats || {});
    } catch (error) {
      console.error('Error fetching bills:', error);
      toast.error('Failed to fetch billing data');
    } finally {
      setLoading(false);
    }
  };

  const getPaymentStatusBadge = (status) => {
    if (status === 'paid') {
      return <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 flex items-center gap-1"><FaCheckCircle /> Paid</span>;
    }
    return <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800 flex items-center gap-1"><FaClock /> Pending</span>;
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = bills.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(bills.length / itemsPerPage);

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
        <button 
          onClick={() => navigate('/doctor/dashboard')}
          className="text-green-600 hover:text-green-800 mb-2 flex items-center gap-1"
        >
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">My Earnings</h1>
        <p className="text-gray-500 mt-1">View your consultation earnings and payment history</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Earnings</p>
              <p className="text-2xl font-bold text-green-600">₹{stats.totalEarnings.toLocaleString()}</p>
            </div>
            <FaRupeeSign className="text-green-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Pending Payments</p>
              <p className="text-2xl font-bold text-yellow-600">₹{stats.pendingPayments.toLocaleString()}</p>
            </div>
            <FaMoneyBillWave className="text-yellow-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Consultations</p>
              <p className="text-2xl font-bold text-blue-600">{stats.totalConsultations}</p>
            </div>
            <FaCalendarAlt className="text-blue-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Paid Consultations</p>
              <p className="text-2xl font-bold text-purple-600">{stats.paidConsultations}</p>
            </div>
            <FaCheckCircle className="text-purple-500 text-3xl opacity-50" />
          </div>
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-800">Payment History</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Payment Method</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    No billing records found
                   </td>
                </tr>
              ) : (
                currentItems.map((bill) => (
                  <tr key={bill._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-gray-400" />
                        <span className="font-medium">{bill.patientName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">₹{bill.totalAmount}</div>
                      <div className="text-xs text-gray-500">Fee: ₹{bill.consultationFee}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="text-gray-400" />
                        <span>{new Date(bill.billDate).toLocaleDateString()}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm capitalize">{bill.paymentMethod}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getPaymentStatusBadge(bill.paymentStatus)}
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
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorBilling;