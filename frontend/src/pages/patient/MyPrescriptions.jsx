import React, { useState, useEffect } from 'react';
import { FaPrescription, FaEye, FaPrint, FaTrash } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import { patientService } from '../../services/api';

const MyPrescriptions = () => {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      const response = await patientService.getPrescriptions();
      setPrescriptions(response.data.data || []);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  };

  // Delete prescription function
  const deletePrescription = async (id) => {
    if (window.confirm('Are you sure you want to delete this prescription? This action cannot be undone.')) {
      try {
        await patientService.deletePrescription(id);
        toast.success('Prescription deleted successfully');
        fetchPrescriptions(); // Refresh the list
        if (showModal) setShowModal(false);
      } catch (error) {
        console.error('Error deleting prescription:', error);
        toast.error(error.response?.data?.message || 'Failed to delete prescription');
      }
    }
  };

  const handlePrint = (prescription) => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Prescription</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 20px; }
            .doctor-info { margin-bottom: 20px; }
            .patient-info { margin-bottom: 20px; }
            .medicines-table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            .medicines-table th, .medicines-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .medicines-table th { background-color: #f2f2f2; }
            .footer { margin-top: 40px; text-align: center; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Doctor's Prescription</h2>
            <p>Healthcare System</p>
          </div>
          <div class="doctor-info">
            <h3>Doctor Information</h3>
            <p><strong>Name:</strong> Dr. ${prescription.doctorId?.name}</p>
            <p><strong>Specialization:</strong> ${prescription.doctorId?.specialization}</p>
          </div>
          <div class="patient-info">
            <h3>Patient Information</h3>
            <p><strong>Name:</strong> ${prescription.patientName || 'Patient'}</p>
            <p><strong>Date:</strong> ${new Date(prescription.date).toLocaleDateString()}</p>
          </div>
          <div>
            <h3>Diagnosis</h3>
            <p>${prescription.diagnosis}</p>
          </div>
          <div>
            <h3>Prescribed Medicines</h3>
            <table class="medicines-table">
              <thead>
                <tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr>
              </thead>
              <tbody>
                ${prescription.medicines.map(m => `
                  <tr>
                    <td>${m.name}</td>
                    <td>${m.dosage || 'N/A'}</td>
                    <td>${m.frequency || 'N/A'}</td>
                    <td>${m.duration || 'N/A'}</td>
                    <td>${m.instructions || 'N/A'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${prescription.notes ? `<div><h3>Additional Notes</h3><p>${prescription.notes}</p></div>` : ''}
          <div class="footer">
            <p>This is a computer generated prescription. No signature required.</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">My Prescriptions</h1>
        <p className="text-gray-500 mt-1">View and manage all your prescriptions</p>
      </div>

      <div className="space-y-4">
        {prescriptions.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <FaPrescription className="text-5xl text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No prescriptions found</p>
          </div>
        ) : (
          prescriptions.map((prescription) => (
            <div key={prescription._id} className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-gray-500">Dr. {prescription.doctorId?.name}</p>
                  <p className="text-sm text-gray-500">{prescription.doctorId?.specialization}</p>
                  <p className="font-medium text-gray-800 mt-2">{prescription.diagnosis}</p>
                  <p className="text-xs text-gray-400 mt-1">{new Date(prescription.date).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedPrescription(prescription);
                      setShowModal(true);
                    }}
                    className="text-blue-600 hover:text-blue-800"
                    title="View Details"
                  >
                    <FaEye />
                  </button>
                  <button
                    onClick={() => handlePrint(prescription)}
                    className="text-gray-600 hover:text-gray-800"
                    title="Print"
                  >
                    <FaPrint />
                  </button>
                  <button
                    onClick={() => deletePrescription(prescription._id)}
                    className="text-red-600 hover:text-red-700"
                    title="Delete Prescription"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-sm text-gray-600">
                  <strong>Medicines:</strong> {prescription.medicines?.length || 0} prescribed
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Prescription Details Modal */}
      {showModal && selectedPrescription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Prescription Details</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-500 text-2xl">×</button>
              </div>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-700">Doctor Information</h3>
                  <p>Dr. {selectedPrescription.doctorId?.name}</p>
                  <p className="text-sm text-gray-500">{selectedPrescription.doctorId?.specialization}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700">Diagnosis</h3>
                  <p>{selectedPrescription.diagnosis}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700">Medicines</h3>
                  <div className="space-y-2 mt-2">
                    {selectedPrescription.medicines.map((medicine, idx) => (
                      <div key={idx} className="border rounded p-3">
                        <p className="font-medium">{medicine.name}</p>
                        <p className="text-sm text-gray-600">Dosage: {medicine.dosage}</p>
                        <p className="text-sm text-gray-600">Frequency: {medicine.frequency}</p>
                        <p className="text-sm text-gray-600">Duration: {medicine.duration}</p>
                        {medicine.instructions && (
                          <p className="text-sm text-gray-600">Instructions: {medicine.instructions}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {selectedPrescription.notes && (
                  <div>
                    <h3 className="font-semibold text-gray-700">Additional Notes</h3>
                    <p>{selectedPrescription.notes}</p>
                  </div>
                )}
                
                {/* Delete button in modal */}
                <div className="border-t pt-4 mt-4">
                  <button
                    onClick={() => deletePrescription(selectedPrescription._id)}
                    className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition flex items-center justify-center gap-2"
                  >
                    <FaTrash /> Delete Prescription
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyPrescriptions;