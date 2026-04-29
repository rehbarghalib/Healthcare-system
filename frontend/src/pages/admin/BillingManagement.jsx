import React, { useState, useEffect } from 'react';
import { 
  FaSearch, 
  FaEye, 
  FaEdit, 
  FaTrash, 
  FaRupeeSign,
  FaCalendarAlt,
  FaUserMd,
  FaUser,
  FaMoneyBillWave,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaChevronLeft,
  FaChevronRight,
  FaDownload,
  FaChartLine,
  FaFileInvoice,
  FaFilePdf  // Add this import
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import html2pdf from 'html2pdf.js';  // Add this import

const BillingManagement = () => {
  const [bills, setBills] = useState([]);
  const [filteredBills, setFilteredBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [summary, setSummary] = useState({
    totalEarnings: 0,
    pendingPayments: 0,
    totalBills: 0,
    paidBills: 0,
    pendingBills: 0
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchBills();
    fetchCompletedAppointments();
  }, []);

  useEffect(() => {
    filterBills();
  }, [searchTerm, statusFilter, bills]);

  const fetchBills = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/bills');
      setBills(response.data.data.bills || []);
      setSummary(response.data.data.summary || {});
      setFilteredBills(response.data.data.bills || []);
    } catch (error) {
      console.error('Error fetching bills:', error);
      toast.error('Failed to fetch bills');
    } finally {
      setLoading(false);
    }
  };

  const fetchCompletedAppointments = async () => {
    try {
      const response = await api.get('/admin/appointments');
      const allAppointments = response.data.data || [];
      const completed = allAppointments.filter(a => a.status === 'completed');
      setAppointments(completed);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const filterBills = () => {
    let filtered = [...bills];
    
    if (searchTerm) {
      filtered = filtered.filter(bill =>
        bill.doctorName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bill.patientName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (statusFilter !== 'all') {
      filtered = filtered.filter(bill => bill.paymentStatus === statusFilter);
    }
    
    setFilteredBills(filtered);
    setCurrentPage(1);
  };

  const generateBill = async () => {
    if (!selectedAppointment) {
      toast.error('Please select an appointment');
      return;
    }
    
    try {
      await api.post('/admin/bills/generate', {
        appointmentId: selectedAppointment,
        paymentMethod,
        discount,
        notes
      });
      toast.success('Bill generated successfully');
      setShowGenerateModal(false);
      fetchBills();
      setSelectedAppointment(null);
      setPaymentMethod('cash');
      setDiscount(0);
      setNotes('');
    } catch (error) {
      console.error('Error generating bill:', error);
      toast.error(error.response?.data?.message || 'Failed to generate bill');
    }
  };

  const updatePaymentStatus = async (id, status) => {
    try {
      await api.put(`/admin/bills/${id}/payment`, { paymentStatus: status });
      toast.success(`Payment marked as ${status}`);
      fetchBills();
    } catch (error) {
      toast.error('Failed to update payment status');
    }
  };

  const deleteBill = async (id) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      try {
        await api.delete(`/admin/bills/${id}`);
        toast.success('Bill deleted successfully');
        fetchBills();
      } catch (error) {
        toast.error('Failed to delete bill');
      }
    }
  };

  // PDF Generation Function - IMPROVED VERSION
const downloadPDF = (bill) => {
  const element = document.createElement('div');
  element.innerHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Invoice_${bill._id.slice(-8)}</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'Arial', sans-serif;
          padding: 40px;
          background: white;
        }
        .invoice-container {
          max-width: 800px;
          margin: 0 auto;
          background: white;
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #4CAF50;
          padding-bottom: 20px;
          margin-bottom: 20px;
        }
        .header h1 {
          color: #2c3e50;
          margin-bottom: 10px;
          font-size: 28px;
        }
        .header p {
          color: #7f8c8d;
          margin: 5px 0;
          font-size: 12px;
        }
        .invoice-title {
          text-align: center;
          margin: 30px 0;
        }
        .invoice-title h2 {
          color: #4CAF50;
          font-size: 24px;
          letter-spacing: 2px;
        }
        .info-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 30px;
          padding: 15px;
          background: #f8f9fa;
          border-radius: 8px;
        }
        .info-box {
          flex: 1;
        }
        .info-box p {
          margin: 8px 0;
          font-size: 12px;
        }
        .info-box strong {
          color: #2c3e50;
        }
        .section {
          margin-bottom: 25px;
        }
        .section-title {
          font-size: 16px;
          font-weight: bold;
          color: #2c3e50;
          border-left: 4px solid #4CAF50;
          padding-left: 12px;
          margin-bottom: 12px;
        }
        .info-card {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 8px;
        }
        .info-card p {
          margin: 8px 0;
          font-size: 13px;
        }
        .info-card strong {
          color: #2c3e50;
          width: 100px;
          display: inline-block;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin: 15px 0;
        }
        th {
          background: #4CAF50;
          color: white;
          padding: 12px;
          text-align: left;
          font-weight: bold;
          font-size: 13px;
        }
        td {
          padding: 12px;
          border-bottom: 1px solid #ddd;
          font-size: 13px;
        }
        .total-row {
          background: #f8f9fa;
          font-weight: bold;
        }
        .total-row td {
          font-weight: bold;
          font-size: 14px;
        }
        .amount {
          text-align: right;
        }
        .notes-section {
          margin-top: 30px;
          padding: 15px;
          background: #fff3cd;
          border-left: 4px solid #ffc107;
          border-radius: 5px;
        }
        .notes-section p {
          margin: 5px 0;
          font-size: 12px;
          color: #856404;
        }
        .footer {
          margin-top: 40px;
          text-align: center;
          border-top: 1px solid #ddd;
          padding-top: 20px;
        }
        .footer p {
          color: #7f8c8d;
          font-size: 11px;
          margin: 5px 0;
        }
        .status-paid {
          color: #28a745;
          font-weight: bold;
        }
        .status-pending {
          color: #ffc107;
          font-weight: bold;
        }
        .status-refunded {
          color: #dc3545;
          font-weight: bold;
        }
        @media print {
          body {
            padding: 0;
          }
          .invoice-container {
            margin: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <!-- Header -->
        <div class="header">
          <h1>🏥 Healthcare System</h1>
          <p>123 Healthcare Street, Medical District, City - 123456</p>
          <p>📞 +91 1234567890 | ✉️ info@healthcare.com</p>
        </div>
        
        <!-- Invoice Title -->
        <div class="invoice-title">
          <h2> INVOICE</h2>
        </div>
        
        <!-- Invoice Info Row -->
        <div class="info-row">
          <div class="info-box">
            <p><strong>Invoice No:</strong> #${bill._id.slice(-8)}</p>
            <p><strong>Invoice Date:</strong> ${new Date(bill.billDate).toLocaleDateString()}</p>
            <p><strong>Due Date:</strong> ${new Date(bill.dueDate).toLocaleDateString()}</p>
          </div>
          <div class="info-box">
            <p><strong>Payment Status:</strong> <span class="status-${bill.paymentStatus}">${bill.paymentStatus.toUpperCase()}</span></p>
            <p><strong>Payment Method:</strong> ${bill.paymentMethod.toUpperCase()}</p>
          </div>
        </div>
        
        <!-- Doctor Information -->
        <div class="section">
          <div class="section-title">👨‍⚕️ Doctor Information</div>
          <div class="info-card">
            <p><strong>Name:</strong> Dr. ${bill.doctorName}</p>
          </div>
        </div>
        
        <!-- Patient Information -->
        <div class="section">
          <div class="section-title">👤 Patient Information</div>
          <div class="info-card">
            <p><strong>Name:</strong> ${bill.patientName}</p>
          </div>
        </div>
        
        <!-- Bill Details Table -->
        <div class="section">
          <div class="section-title">💰 Bill Details</div>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th class="amount">Amount (Rs)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Consultation Fee</td>
                <td class="amount">${bill.consultationFee.toFixed(2)}</td>
              </tr>
              ${bill.discount > 0 ? `
              <tr>
                <td>Discount</td>
                <td class="amount">-${bill.discount.toFixed(2)}</td>
              </tr>
              ` : ''}
              <tr class="total-row">
                <td><strong>Total Amount</strong></td>
                <td class="amount"><strong>Rs${bill.totalAmount.toFixed(2)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Notes Section -->
        ${bill.notes ? `
        <div class="notes-section">
          <p><strong>📝 Notes:</strong></p>
          <p>${bill.notes}</p>
        </div>
        ` : ''}
        
        <!-- Footer -->
        <div class="footer">
          <p>Thank you for choosing Healthcare System</p>
          <p>This is a computer generated invoice. No signature required.</p>
          <p>For any queries, please contact our support team.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  const opt = {
    margin: [0.5, 0.5, 0.5, 0.5],
    filename: `Invoice_${bill._id.slice(-8)}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2,
      logging: false,
      useCORS: true
    },
    jsPDF: { 
      unit: 'in', 
      format: 'a4', 
      orientation: 'portrait' 
    }
  };
  
  html2pdf().set(opt).from(element).save();
  toast.success('PDF downloaded successfully');
};

  const getPaymentStatusBadge = (status) => {
    const config = {
      paid: { color: 'bg-green-100 text-green-800', icon: <FaCheckCircle />, label: 'Paid' },
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: <FaClock />, label: 'Pending' },
      refunded: { color: 'bg-red-100 text-red-800', icon: <FaTimesCircle />, label: 'Refunded' }
    };
    const { color, icon, label } = config[status] || config.pending;
    return (
      <span className={`px-2 py-1 text-xs rounded-full inline-flex items-center gap-1 ${color}`}>
        {icon} {label}
      </span>
    );
  };

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredBills.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredBills.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Billing Management</h1>
        <p className="text-gray-500 mt-1">Manage doctor consultations and payments</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Earnings</p>
              <p className="text-2xl font-bold text-green-600">Rs {summary.totalEarnings.toLocaleString()}</p>
            </div>
            <FaRupeeSign className="text-green-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Pending Payments</p>
              <p className="text-2xl font-bold text-yellow-600">Rs {summary.pendingPayments.toLocaleString()}</p>
            </div>
            <FaMoneyBillWave className="text-yellow-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Bills</p>
              <p className="text-2xl font-bold text-gray-800">{summary.totalBills}</p>
            </div>
            <FaFileInvoice className="text-blue-500 text-3xl opacity-50" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Paid Bills</p>
              <p className="text-2xl font-bold text-purple-600">{summary.paidBills}</p>
            </div>
            <FaCheckCircle className="text-purple-500 text-3xl opacity-50" />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end mb-6">
        <button
          onClick={() => setShowGenerateModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
        >
          <FaMoneyBillWave /> Generate Bill
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by doctor or patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Bills Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-bold text-gray-900 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    No bills found
                   </td>
                </tr>
              ) : (
                currentItems.map((bill) => (
                  <tr key={bill._id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaUserMd className="text-gray-400" />
                        <span className="font-medium">{bill.doctorName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-gray-400" />
                        <span>{bill.patientName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-900">Rs {bill.totalAmount}</div>
                      <div className="text-xs text-gray-500">Fee: Rs {bill.consultationFee}</div>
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
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <select
                          value={bill.paymentStatus}
                          onChange={(e) => updatePaymentStatus(bill._id, e.target.value)}
                          className="text-sm border rounded px-2 py-1"
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="refunded">Refunded</option>
                        </select>
                        <button
                          onClick={() => downloadPDF(bill)}
                          className="text-red-600 hover:text-red-800"
                          title="Download PDF"
                        >
                          <FaFilePdf />
                        </button>
                        <button
                          onClick={() => deleteBill(bill._id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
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
              <FaChevronLeft />
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages} ({filteredBills.length} bills)
            </span>
            <button
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border rounded-lg disabled:opacity-50 hover:bg-gray-50"
            >
              <FaChevronRight />
            </button>
          </div>
        )}
      </div>

      {/* Generate Bill Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Generate Bill</h2>
                <button onClick={() => setShowGenerateModal(false)} className="text-gray-500 text-2xl">×</button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Select Completed Appointment</label>
                  <select
                    value={selectedAppointment || ''}
                    onChange={(e) => setSelectedAppointment(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                    required
                  >
                    <option value="">Select an appointment</option>
                    {appointments.map((app) => (
                      <option key={app._id} value={app._id}>
                        {app.patient?.name} - Dr. {app.doctor?.name} - {new Date(app.date).toLocaleDateString()}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="online">Online</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount (Rs)</label>
                  <input
                    type="number"
                    value={discount}
                    onChange={(e) => setDiscount(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border rounded-lg"
                    min="0"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows="3"
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder="Additional notes..."
                  />
                </div>
                
                <button
                  onClick={generateBill}
                  className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
                >
                  Generate Bill
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BillingManagement;