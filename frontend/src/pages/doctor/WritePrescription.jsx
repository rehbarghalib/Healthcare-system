import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  FaPlus, 
  FaTrash, 
  FaSave, 
  FaUser, 
  FaCalendarAlt, 
  FaClock, 
  FaStethoscope,
  FaNotesMedical,
  FaPrescription,
  FaPrint,
  FaDownload,
  FaHistory,
  FaShare,
  FaEnvelope,
  FaSms,
  FaCopy,
  FaStar,
  FaRegStar,
  FaSearch,
  FaFilePdf,
  FaWhatsapp
} from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const WritePrescription = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const appointment = location.state?.appointment;
  const [patientHistory, setPatientHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [showTemplates, setShowTemplates] = useState(false);
  const [medicineSuggestions, setMedicineSuggestions] = useState([]);
  const [showMedicineSuggestions, setShowMedicineSuggestions] = useState(false);
  const [currentMedicineIndex, setCurrentMedicineIndex] = useState(null);

  const [formData, setFormData] = useState({
    diagnosis: '',
    symptoms: [],
    tempSymptom: '',
    bloodPressure: '',
    temperature: '',
    heartRate: '',
    weight: '',
    allergies: '',
    notes: '',
    followUpDate: ''
  });

  const [medicines, setMedicines] = useState([
    { 
      id: 1, 
      name: '', 
      dosage: '', 
      frequency: '', 
      duration: '', 
      instructions: '',
      timing: '' 
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [tests, setTests] = useState([]);
  const [newTest, setNewTest] = useState('');
  const [saveAsTemplate, setSaveAsTemplate] = useState(false);
  const [templateName, setTemplateName] = useState('');

  // Common medicines list for suggestions
  const commonMedicines = [
    'Paracetamol', 'Ibuprofen', 'Amoxicillin', 'Azithromycin', 'Ciprofloxacin',
    'Metformin', 'Lisinopril', 'Amlodipine', 'Atorvastatin', 'Omeprazole',
    'Losartan', 'Gabapentin', 'Tramadol', 'Prednisone', 'Albuterol',
    'Cetirizine', 'Fexofenadine', 'Diclofenac', 'Mefenamic Acid', 'Domperidone'
  ];

  useEffect(() => {
    if (appointment?.patientId?._id) {
      fetchPatientHistory();
    }
    fetchSavedTemplates();
  }, [appointment]);

  const fetchPatientHistory = async () => {
    try {
      const response = await api.get(`/doctor/patients/${appointment.patientId._id}/prescriptions`);
      setPatientHistory(response.data.data || []);
    } catch (error) {
      console.error('Error fetching patient history:', error);
    }
  };

  const fetchSavedTemplates = async () => {
    try {
      const response = await api.get('/doctor/prescription-templates');
      setSavedTemplates(response.data.data || []);
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const handleMedicineSearch = (value, index) => {
    setCurrentMedicineIndex(index);
    if (value.length > 1) {
      const suggestions = commonMedicines.filter(m => 
        m.toLowerCase().includes(value.toLowerCase())
      );
      setMedicineSuggestions(suggestions);
      setShowMedicineSuggestions(true);
    } else {
      setShowMedicineSuggestions(false);
    }
    updateMedicine(index, 'name', value);
  };

  const selectMedicineSuggestion = (medicine, index) => {
    updateMedicine(index, 'name', medicine);
    setShowMedicineSuggestions(false);
    setMedicineSuggestions([]);
  };

  const addMedicine = () => {
    const newId = medicines.length + 1;
    setMedicines([...medicines, { 
      id: newId, 
      name: '', 
      dosage: '', 
      frequency: '', 
      duration: '', 
      instructions: '',
      timing: '' 
    }]);
  };

  const removeMedicine = (id) => {
    if (medicines.length === 1) {
      toast.error('At least one medicine is required');
      return;
    }
    const newMedicines = medicines.filter(medicine => medicine.id !== id);
    setMedicines(newMedicines);
  };

  const updateMedicine = (id, field, value) => {
    const newMedicines = medicines.map(medicine =>
      medicine.id === id ? { ...medicine, [field]: value } : medicine
    );
    setMedicines(newMedicines);
  };

  const addSymptom = () => {
    if (formData.tempSymptom && !formData.symptoms.includes(formData.tempSymptom)) {
      setFormData({
        ...formData,
        symptoms: [...formData.symptoms, formData.tempSymptom],
        tempSymptom: ''
      });
    }
  };

  const removeSymptom = (symptomToRemove) => {
    setFormData({
      ...formData,
      symptoms: formData.symptoms.filter(symptom => symptom !== symptomToRemove)
    });
  };

  const addTest = () => {
    if (newTest && !tests.includes(newTest)) {
      setTests([...tests, newTest]);
      setNewTest('');
    }
  };

  const removeTest = (testToRemove) => {
    setTests(tests.filter(test => test !== testToRemove));
  };

  const loadTemplate = (template) => {
    setFormData({
      ...formData,
      diagnosis: template.diagnosis,
      notes: template.notes
    });
    if (template.medicines) {
      setMedicines(template.medicines.map((m, idx) => ({ ...m, id: idx + 1 })));
    }
    if (template.tests) {
      setTests(template.tests);
    }
    toast.success('Template loaded successfully');
    setShowTemplates(false);
  };

  const saveCurrentAsTemplate = async () => {
    if (!templateName.trim()) {
      toast.error('Please enter a template name');
      return;
    }
    
    try {
      await api.post('/doctor/prescription-templates', {
        name: templateName,
        diagnosis: formData.diagnosis,
        medicines: medicines.filter(m => m.name.trim()),
        tests: tests,
        notes: formData.notes
      });
      toast.success('Template saved successfully');
      setSaveAsTemplate(false);
      setTemplateName('');
      fetchSavedTemplates();
    } catch (error) {
      toast.error('Failed to save template');
    }
  };

  const validateForm = () => {
    if (!formData.diagnosis.trim()) {
      toast.error('Please enter diagnosis');
      return false;
    }
    
    const hasMedicine = medicines.some(m => m.name.trim());
    if (!hasMedicine) {
      toast.error('Please add at least one medicine');
      return false;
    }
    
    return true;
  };

  const generatePDF = async () => {
    try {
      const prescriptionData = {
        appointmentId: appointment?._id,
        patientId: appointment?.patientId?._id,
        patientName: appointment?.patientId?.name,
        doctorName: JSON.parse(localStorage.getItem('doctor_user') || '{}').name,
        diagnosis: formData.diagnosis,
        symptoms: formData.symptoms,
        vitalSigns: {
          bloodPressure: formData.bloodPressure,
          temperature: formData.temperature,
          heartRate: formData.heartRate,
          weight: formData.weight
        },
        medicines: medicines.filter(m => m.name.trim()),
        tests: tests,
        notes: formData.notes,
        date: new Date().toLocaleDateString(),
        followUpDate: formData.followUpDate
      };
      
      const response = await api.post('/doctor/prescriptions/generate-pdf', prescriptionData, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `prescription_${appointment?.patientId?.name}_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF downloaded successfully');
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to generate PDF');
    }
  };

  const shareViaEmail = async () => {
    if (!appointment?.patientId?.email) {
      toast.error('Patient email not available');
      return;
    }
    
    try {
      await api.post('/doctor/prescriptions/share-email', {
        patientEmail: appointment.patientId.email,
        patientName: appointment.patientId.name,
        diagnosis: formData.diagnosis,
        medicines: medicines.filter(m => m.name.trim()),
        notes: formData.notes
      });
      toast.success('Prescription shared via email successfully!');
    } catch (error) {
      toast.error('Failed to share prescription');
    }
  };

  const copyToClipboard = () => {
    const prescriptionText = `
      PRESCRIPTION
      Patient: ${appointment?.patientId?.name}
      Date: ${new Date().toLocaleDateString()}
      Diagnosis: ${formData.diagnosis}
      Medicines: ${medicines.filter(m => m.name.trim()).map(m => `${m.name} (${m.dosage})`).join(', ')}
      Notes: ${formData.notes}
    `;
    navigator.clipboard.writeText(prescriptionText);
    toast.success('Copied to clipboard!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);

    try {
      const prescriptionData = {
        appointmentId: appointment?._id,
        patientId: appointment?.patientId?._id,
        diagnosis: formData.diagnosis,
        symptoms: formData.symptoms,
        vitalSigns: {
          bloodPressure: formData.bloodPressure,
          temperature: formData.temperature,
          heartRate: formData.heartRate,
          weight: formData.weight
        },
        allergies: formData.allergies,
        medicines: medicines.filter(m => m.name.trim()),
        tests: tests,
        notes: formData.notes,
        followUpDate: formData.followUpDate || null,
        prescribedBy: 'Doctor',
        date: new Date()
      };

      await api.post('/doctor/prescriptions', prescriptionData);
      
      await api.put(`/doctor/appointments/${appointment?._id}/status`, { status: 'completed' });
      
      toast.success('Prescription saved successfully!');
      
      const shouldPrint = window.confirm('Prescription saved! Do you want to print it?');
      if (shouldPrint) {
        window.print();
      }
      
      navigate('/doctor/appointments/today');
    } catch (error) {
      console.error('Error saving prescription:', error);
      toast.error(error.response?.data?.message || 'Failed to save prescription');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // In WritePrescription.jsx - Update the check for appointment
if (!appointment) {
  return (
    <div className="text-center py-12">
      <div className="text-gray-400 mb-4">
        <FaPrescription className="text-6xl mx-auto" />
      </div>
      <p className="text-gray-500">No appointment selected</p>
      <p className="text-sm text-gray-400 mt-2">Please select an appointment from the appointments list</p>
      <button
        onClick={() => navigate('/doctor/today-appointments')}
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
      >
        Back to Appointments
      </button>
    </div>
  );
}

  return (
    <div className="max-w-5xl mx-auto prescription-print">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Write Prescription</h1>
          <p className="text-gray-500 mt-1">Create a detailed prescription for the patient</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowTemplates(!showTemplates)}
            className="px-3 py-2 bg-purple-100 text-purple-600 rounded-lg hover:bg-purple-200 transition text-sm flex items-center gap-2"
          >
            <FaStar /> Load Template
          </button>
          <button
            type="button"
            onClick={() => setSaveAsTemplate(true)}
            className="px-3 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition text-sm flex items-center gap-2"
          >
            <FaRegStar /> Save as Template
          </button>
        </div>
      </div>

      {/* Templates Modal */}
      {showTemplates && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">Saved Templates</h2>
                <button onClick={() => setShowTemplates(false)} className="text-gray-500 text-2xl">×</button>
              </div>
              {savedTemplates.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No saved templates</p>
              ) : (
                <div className="space-y-3">
                  {savedTemplates.map((template, idx) => (
                    <div key={idx} className="border rounded-lg p-4 hover:bg-gray-50 cursor-pointer" onClick={() => loadTemplate(template)}>
                      <h3 className="font-semibold text-gray-800">{template.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">{template.diagnosis?.substring(0, 100)}</p>
                      <p className="text-xs text-gray-400 mt-1">{template.medicines?.length} medicines</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Save as Template Modal */}
      {saveAsTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Save as Template</h2>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="Template name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-4"
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setSaveAsTemplate(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button onClick={saveCurrentAsTemplate} className="px-4 py-2 bg-green-600 text-white rounded-lg">Save</button>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient Information Card */}
        <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-lg shadow-md p-6">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <FaUser className="text-green-600" /> Patient Information
              </h2>
              <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Name</p>
                  <p className="font-medium text-gray-900">{appointment.patientId?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium text-gray-900">{appointment.patientId?.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Age / Gender</p>
                  <p className="font-medium text-gray-900">
                    {appointment.patientId?.age || 'N/A'} yrs / {appointment.patientId?.gender || 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Appointment Time</p>
                  <p className="font-medium text-gray-900">{appointment.timeSlot}</p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowHistory(!showHistory)}
              className="text-blue-600 hover:text-blue-800 flex items-center gap-1 text-sm"
            >
              <FaHistory /> {showHistory ? 'Hide' : 'View'} History
            </button>
          </div>
          
          {showHistory && patientHistory.length > 0 && (
            <div className="mt-4 p-4 bg-white rounded-lg">
              <h3 className="font-semibold text-gray-800 mb-2">Previous Prescriptions</h3>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {patientHistory.map((history, idx) => (
                  <div key={idx} className="border-l-4 border-green-500 pl-3 py-2">
                    <p className="text-sm font-medium">{history.diagnosis}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(history.date).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Share Buttons */}
        <div className="flex gap-2 justify-end">
          <button type="button" onClick={shareViaEmail} className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm flex items-center gap-1">
            <FaEnvelope /> Email
          </button>
          <button type="button" onClick={copyToClipboard} className="px-3 py-1 bg-gray-500 text-white rounded-lg text-sm flex items-center gap-1">
            <FaCopy /> Copy
          </button>
          <button type="button" onClick={generatePDF} className="px-3 py-1 bg-red-500 text-white rounded-lg text-sm flex items-center gap-1">
            <FaFilePdf /> PDF
          </button>
        </div>

        {/* Rest of your existing form sections remain the same */}
        {/* Clinical Information */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FaStethoscope className="text-green-600" /> Clinical Information
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Blood Pressure</label>
              <input
                type="text"
                value={formData.bloodPressure}
                onChange={(e) => setFormData({...formData, bloodPressure: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 120/80"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Temperature (°C)</label>
              <input
                type="text"
                value={formData.temperature}
                onChange={(e) => setFormData({...formData, temperature: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 98.6"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Heart Rate (bpm)</label>
              <input
                type="text"
                value={formData.heartRate}
                onChange={(e) => setFormData({...formData, heartRate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 72"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
              <input
                type="text"
                value={formData.weight}
                onChange={(e) => setFormData({...formData, weight: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="e.g., 70"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Allergies</label>
              <input
                type="text"
                value={formData.allergies}
                onChange={(e) => setFormData({...formData, allergies: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Any allergies?"
              />
            </div>
          </div>
        </div>

        {/* Diagnosis & Symptoms */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Diagnosis & Symptoms</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis *</label>
              <textarea
                value={formData.diagnosis}
                onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Enter diagnosis..."
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={formData.tempSymptom}
                  onChange={(e) => setFormData({...formData, tempSymptom: e.target.value})}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter symptom (e.g., Fever, Cough)"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSymptom())}
                />
                <button
                  type="button"
                  onClick={addSymptom}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                >
                  <FaPlus />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.symptoms.map((symptom, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm flex items-center gap-2"
                  >
                    {symptom}
                    <button
                      type="button"
                      onClick={() => removeSymptom(symptom)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Medicines with Suggestions */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Prescribed Medicines</h2>
            <button
              type="button"
              onClick={addMedicine}
              className="text-green-600 hover:text-green-700 flex items-center gap-1"
            >
              <FaPlus /> Add Medicine
            </button>
          </div>

          {medicines.map((medicine, idx) => (
            <div key={medicine.id} className="border border-gray-200 rounded-lg p-4 mb-4 relative">
              <div className="absolute top-2 right-2">
                <button
                  type="button"
                  onClick={() => removeMedicine(medicine.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <FaTrash />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Medicine Name *</label>
  <input
    type="text"
    value={medicine.name}
    onChange={(e) => updateMedicine(medicine.id, 'name', e.target.value)}
    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
    placeholder="e.g., Paracetamol, Brufen, or any medicine name"
  />
                  {showMedicineSuggestions && currentMedicineIndex === idx && medicineSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full bg-white border rounded-lg shadow-lg mt-1 max-h-48 overflow-y-auto">
                      {medicineSuggestions.map((suggestion, i) => (
                        <div
                          key={i}
                          className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                          onClick={() => selectMedicineSuggestion(suggestion, idx)}
                        >
                          {suggestion}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dosage</label>
                  <input
                    type="text"
                    value={medicine.dosage}
                    onChange={(e) => updateMedicine(medicine.id, 'dosage', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g., 500mg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                  <select
                    value={medicine.frequency}
                    onChange={(e) => updateMedicine(medicine.id, 'frequency', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Select frequency</option>
                    <option value="Once daily">Once daily</option>
                    <option value="Twice daily">Twice daily</option>
                    <option value="Three times daily">Three times daily</option>
                    <option value="Four times daily">Four times daily</option>
                    <option value="Every 6 hours">Every 6 hours</option>
                    <option value="Every 8 hours">Every 8 hours</option>
                    <option value="As needed">As needed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={medicine.duration}
                    onChange={(e) => updateMedicine(medicine.id, 'duration', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="e.g., 5 days"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Timing</label>
                  <select
                    value={medicine.timing}
                    onChange={(e) => updateMedicine(medicine.id, 'timing', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Select timing</option>
                    <option value="Before meals">Before meals</option>
                    <option value="After meals">After meals</option>
                    <option value="With meals">With meals</option>
                    <option value="Empty stomach">Empty stomach</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                  <input
                    type="text"
                    value={medicine.instructions}
                    onChange={(e) => updateMedicine(medicine.id, 'instructions', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    placeholder="Special instructions"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recommended Tests */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Recommended Tests</h2>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              value={newTest}
              onChange={(e) => setNewTest(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              placeholder="Enter test name"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTest())}
            />
            <button
              type="button"
              onClick={addTest}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <FaPlus />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tests.map((test, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm flex items-center gap-2"
              >
                {test}
                <button
                  type="button"
                  onClick={() => removeTest(test)}
                  className="text-purple-600 hover:text-purple-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Additional Notes & Follow-up */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <FaNotesMedical className="text-green-600" /> Additional Information
          </h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Doctor's Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({...formData, notes: e.target.value})}
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Any additional instructions for the patient..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Follow-up Date</label>
              <input
                type="date"
                value={formData.followUpDate}
                onChange={(e) => setFormData({...formData, followUpDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/doctor/appointments/today')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center gap-2"
          >
            <FaPrint /> Print
          </button>
          <button
            type="button"
            onClick={generatePDF}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
          >
            <FaFilePdf /> PDF
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2 disabled:opacity-50"
          >
            <FaSave /> {loading ? 'Saving...' : 'Save Prescription'}
          </button>
        </div>
      </form>

      <style jsx>{`
        @media print {
          .prescription-print {
            padding: 20px;
          }
          .prescription-print button,
          .prescription-print .prescription-print button {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default WritePrescription;