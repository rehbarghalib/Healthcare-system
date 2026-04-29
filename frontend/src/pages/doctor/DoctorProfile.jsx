import React, { useState, useEffect, useRef } from 'react';
import { FaUser, FaEnvelope, FaPhone, FaGraduationCap, FaStethoscope, FaIdCard, FaRupeeSign, FaSave, FaEdit, FaEye, FaEyeSlash, FaCamera, FaTrash } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

const DoctorProfile = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    licenseNumber: '',
    consultationFee: '',
    profilePicture: ''
  });
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchDoctorProfile();
  }, []);

  const fetchDoctorProfile = async () => {
  try {
    setLoading(true);
    const response = await api.get('/doctor/profile');
    const profileData = response.data.data;
    
    console.log('Fetched profile:', profileData);
      
      setProfile(profileData);
      
      // Check if profile picture is a valid image URL or base64
     if (profileData.profilePicture) {
      if (profileData.profilePicture.startsWith('data:image')) {
        console.log('✅ Profile picture is Base64, length:', profileData.profilePicture.length);
        setProfilePicturePreview(profileData.profilePicture);
      } else {
        console.log('⚠️ Profile picture is URL (will show default):', profileData.profilePicture);
        setProfilePicturePreview('');
      }
    }
      
      // Update localStorage
      const user = JSON.parse(localStorage.getItem('doctor_user') || '{}');
      user.name = profileData.name;
      user.email = profileData.email;
      user.profilePicture = profileData.profilePicture;
      localStorage.setItem('doctor_user', JSON.stringify(user));
      
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  // Convert file to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size should be less than 2MB');
        return;
      }
      
      setProfilePictureFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async () => {
    setUploading(true);
    
    try {
      let imageData = profile.profilePicture;
      
      // Convert new profile picture to base64 if selected
      if (profilePictureFile) {
        const base64String = await convertToBase64(profilePictureFile);
        imageData = base64String;
        console.log('Converted image to base64 (length:', base64String.length, ')');
      } else if (profile.profilePicture && profile.profilePicture.startsWith('http')) {
        // If existing image is a broken HTTP URL, clear it
        imageData = '';
      }
      
      // Prepare update data
      const updateData = {
        name: profile.name,
        phone: profile.phone,
        specialization: profile.specialization,
        qualification: profile.qualification,
        experience: profile.experience,
        licenseNumber: profile.licenseNumber,
        consultationFee: profile.consultationFee,
        profilePicture: imageData // Send base64 string instead of file path
      };
      
      console.log('Updating profile with base64 image');
      
      // Update profile
      const updateResponse = await api.put('/doctor/profile', updateData);
      
      console.log('Update response:', updateResponse.data);
      
      // Update local state with response data
      const updatedProfile = updateResponse.data.data || updateResponse.data;
      setProfile(updatedProfile);
      
      // Update profile picture preview
      if (updatedProfile.profilePicture && updatedProfile.profilePicture.startsWith('data:image')) {
        setProfilePicturePreview(updatedProfile.profilePicture);
      } else {
        setProfilePicturePreview('');
      }
      
      // Update localStorage
      const user = JSON.parse(localStorage.getItem('doctor_user') || '{}');
      user.name = updatedProfile.name;
      user.email = updatedProfile.email;
      user.profilePicture = updatedProfile.profilePicture;
      localStorage.setItem('doctor_user', JSON.stringify(user));
      
      toast.success('Profile updated successfully!');
      setEditing(false);
      setProfilePictureFile(null);
      
    } catch (error) {
      console.error('Update error:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveProfilePicture = async () => {
    if (window.confirm('Are you sure you want to remove your profile picture?')) {
      try {
        // Send empty string to remove profile picture
        await api.put('/doctor/profile', {
          ...profile,
          profilePicture: ''
        });
        
        // Clear both preview and profile state
        setProfilePicturePreview('');
        setProfile(prev => ({ ...prev, profilePicture: '' }));
        setProfilePictureFile(null);
        
        // Update localStorage
        const user = JSON.parse(localStorage.getItem('doctor_user') || '{}');
        user.profilePicture = '';
        localStorage.setItem('doctor_user', JSON.stringify(user));
        
        toast.success('Profile picture removed successfully');
        
        // Refresh profile data
        await fetchDoctorProfile();
        
      } catch (error) {
        console.error('Remove error:', error);
        toast.error('Failed to remove profile picture');
      }
    }
  };

  const handleCancelEdit = () => {
    setEditing(false);
    setProfilePictureFile(null);
    // Reset preview to original profile picture
    if (profile.profilePicture && profile.profilePicture.startsWith('data:image')) {
      setProfilePicturePreview(profile.profilePicture);
    } else {
      setProfilePicturePreview('');
    }
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      await api.post('/doctor/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      toast.success('Password changed successfully!');
      setShowChangePassword(false);
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      
    } catch (error) {
      console.error('Password change error:', error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Doctor Profile</h1>
        <p className="text-gray-500 mt-1">View and manage your profile information</p>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Profile Header with Photo */}
        <div className="bg-gradient-to-r from-green-600 to-teal-600 px-6 py-8">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Profile Picture */}
            <div className="relative">
              <div className="w-28 h-28 rounded-full bg-white overflow-hidden flex items-center justify-center">
                {profilePicturePreview ? (
                  <img 
                    src={profilePicturePreview} 
                    alt={profile.name || 'Doctor'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <FaUser className="text-5xl text-green-600" />
                )}
              </div>
              
              {editing && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition"
                  title="Upload Photo"
                >
                  <FaCamera className="text-green-600" />
                </button>
              )}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleProfilePictureChange}
                accept="image/*"
                className="hidden"
              />
            </div>
            
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-bold text-white">
                {profile.name || 'Doctor Name'}
              </h2>
              <p className="text-green-100 text-lg mt-1">
                {profile.specialization || 'Specialization not set'}
              </p>
            </div>
          </div>
          
          {/* Remove photo button */}
          {editing && profilePicturePreview && (
            <div className="flex justify-center mt-4">
              <button
                onClick={handleRemoveProfilePicture}
                className="text-red-200 hover:text-white text-sm transition flex items-center gap-1"
                title="Remove Photo"
              >
                <FaTrash className="inline" /> Remove Profile Picture
              </button>
            </div>
          )}
        </div>

        {/* Profile Form */}
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-800">Personal Information</h3>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
              >
                <FaEdit /> Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleCancelEdit}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateProfile}
                  disabled={uploading}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                >
                  <FaSave /> {uploading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaUser className="inline mr-2" /> Full Name
              </label>
              {editing ? (
                <input
                  type="text"
                  name="name"
                  value={profile.name || ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter your full name"
                />
              ) : (
                <p className="text-gray-900">{profile.name || 'Not set'}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaEnvelope className="inline mr-2" /> Email Address
              </label>
              <p className="text-gray-900">{profile.email || 'Not set'}</p>
              <p className="text-xs text-gray-500">Email cannot be changed</p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaPhone className="inline mr-2" /> Phone Number
              </label>
              {editing ? (
                <input
                  type="tel"
                  name="phone"
                  value={profile.phone || ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Enter phone number"
                />
              ) : (
                <p className="text-gray-900">{profile.phone || 'Not set'}</p>
              )}
            </div>

            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaStethoscope className="inline mr-2" /> Specialization
              </label>
              {editing ? (
                <input
                  type="text"
                  name="specialization"
                  value={profile.specialization || ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., Cardiologist"
                />
              ) : (
                <p className="text-gray-900">{profile.specialization || 'Not set'}</p>
              )}
            </div>

            {/* Qualification */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaGraduationCap className="inline mr-2" /> Qualification
              </label>
              {editing ? (
                <input
                  type="text"
                  name="qualification"
                  value={profile.qualification || ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="e.g., MBBS, MD"
                />
              ) : (
                <p className="text-gray-900">{profile.qualification || 'Not set'}</p>
              )}
            </div>

            {/* Experience */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Experience (Years)
              </label>
              {editing ? (
                <input
                  type="number"
                  name="experience"
                  value={profile.experience || ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Years of experience"
                  min="0"
                />
              ) : (
                <p className="text-gray-900">{profile.experience ? `${profile.experience} years` : 'Not set'}</p>
              )}
            </div>

            {/* License Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaIdCard className="inline mr-2" /> License Number
              </label>
              {editing ? (
                <input
                  type="text"
                  name="licenseNumber"
                  value={profile.licenseNumber || ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Medical license number"
                />
              ) : (
                <p className="text-gray-900">{profile.licenseNumber || 'Not set'}</p>
              )}
            </div>

            {/* Consultation Fee */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <FaRupeeSign className="inline mr-2" /> Consultation Fee (Rs.)
              </label>
              {editing ? (
                <input
                  type="number"
                  name="consultationFee"
                  value={profile.consultationFee || ''}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  placeholder="Consultation fee"
                  min="0"
                />
              ) : (
                <p className="text-gray-900">{profile.consultationFee ? `Rs.${profile.consultationFee}` : 'Not set'}</p>
              )}
            </div>
          </div>

          {/* Change Password Section */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={() => setShowChangePassword(!showChangePassword)}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              {showChangePassword ? 'Cancel' : 'Change Password'}
            </button>

            {showChangePassword && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-800 mb-4">Change Password</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        name="currentPassword"
                        value={passwordData.currentPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                      >
                        {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        name="newPassword"
                        value={passwordData.newPassword}
                        onChange={handlePasswordChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                      >
                        {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                </div>
                <button
                  onClick={handleChangePassword}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Update Password
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;