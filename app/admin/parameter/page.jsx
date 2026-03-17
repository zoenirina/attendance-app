'use client';
import React, { useState } from 'react';
import { ArrowLeft, Facebook, Chrome, Github, Lock } from 'lucide-react';
import SoftBackground from '@/components/SoftBackground';

export default function AccountSettings() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [profileData, setProfileData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    username: 'johndoe',
    bio: 'Developer passionate about creating amazing user experiences.',
    phone: '+261 34 12 345 67',
    location: 'Antananarivo, Madagascar',
    website: 'https://johndoe.dev'
  });

  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = () => {
    // Logique de sauvegarde
    alert('Profile updated successfully!');
  };

  return (
  <SoftBackground>
      {/* Back Button */}
      {/* <div className="relative z-10"> */}
      <button className="flex items-center gap-2 px-4 py-2 mb-8 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition">
        <ArrowLeft size={18} />
        <span>Back</span>
      </button>

      {/* Main Container */}
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Account settings</h1>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 bg-white rounded-lg shadow-sm p-4">
            <nav className="space-y-1">
              <button 
                onClick={() => setActiveTab('general')}
                className={`w-full text-left px-4 py-3 ${
                  activeTab === 'general'
                    ? 'text-teal-600 bg-teal-50 border-l-4 border-teal-600 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                General
              </button>
              <button 
                onClick={() => setActiveTab('profile')}
                className={`w-full text-left px-4 py-3 ${
                  activeTab === 'profile'
                    ? 'text-teal-600 bg-teal-50 border-l-4 border-teal-600 font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                Profile
              </button>
              <button className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50">
                Notifications
              </button>
              <button className="w-full text-left px-4 py-3 text-gray-700 hover:bg-gray-50 mt-4">
                Workspace settings
              </button>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1 space-y-6">
            {/* General Section */}
            {activeTab === 'general' && (
              <>
                <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-semibold text-gray-800 mb-6">General</h2>

              {/* Email */}
              <div className="flex justify-between items-start py-4 border-b border-gray-200">
                <div className="flex-1">
                  <p className="text-gray-600 mb-1">Email</p>
                  <p className="text-gray-800 mb-2">kiyaj74142@canvect.com</p>
                  <button className="text-teal-600 hover:text-teal-700 font-medium">
                    Change email
                  </button>
                </div>
              </div>

              {/* Password */}
              <div className="flex justify-between items-start py-4 border-b border-gray-200">
                <div className="flex-1">
                  <p className="text-gray-600 mb-2">Password</p>
                  <button className="text-teal-600 hover:text-teal-700 font-medium">
                    Change password
                  </button>
                </div>
              </div>

              {/* Profession */}
              <div className="flex justify-between items-start py-4 border-b border-gray-200">
                <div className="flex-1">
                  <p className="text-gray-600 mb-1">Profession</p>
                  <p className="text-gray-800 mb-2">Developer</p>
                  <button className="text-teal-600 hover:text-teal-700 font-medium">
                    Update profession
                  </button>
                </div>
              </div>

              {/* Linked Accounts */}
              <div className="py-4 border-b border-gray-200">
                <p className="text-gray-600 mb-4">Linked accounts</p>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Facebook size={20} className="text-blue-600" />
                    </div>
                    <span className="text-gray-600">Facebook</span>
                    <button className="text-teal-600 hover:text-teal-700 font-medium ml-auto">
                      Link
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <Chrome size={20} className="text-gray-600" />
                    </div>
                    <span className="text-gray-600">Google</span>
                    <button className="text-teal-600 hover:text-teal-700 font-medium ml-auto">
                      Link
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center">
                      <Github size={20} className="text-white" />
                    </div>
                    <span className="text-gray-600">Github</span>
                    <button className="text-teal-600 hover:text-teal-700 font-medium ml-auto">
                      Link
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <Lock size={20} className="text-gray-600" />
                    </div>
                    <span className="text-gray-600">SSO Enterprise Login</span>
                    <button className="text-teal-600 hover:text-teal-700 font-medium ml-auto">
                      Link
                    </button>
                  </div>
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div className="py-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="text-gray-800 font-medium mb-1">
                      Two-factor authentication (2FA)
                    </p>
                    <p className="text-gray-500 text-sm">
                      Add an extra layer of security to your account by requiring access to your phone when you log in
                    </p>
                  </div>
                  <button
                    onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                    className={`relative w-12 h-6 rounded-full transition ${
                      twoFactorEnabled ? 'bg-teal-600' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition transform ${
                        twoFactorEnabled ? 'translate-x-6' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Delete Account Section */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    Delete Account
                  </h2>
                  <p className="text-gray-500 text-sm">
                    Permanently delete your LottieFiles account. You won't be able to undo this.
                  </p>
                </div>
                <button className="px-4 py-2 text-red-600 border border-red-600 rounded-lg hover:bg-red-50 transition font-medium">
                  Delete account
                </button>
              </div>
            </div>
          </>
        )}

        {/* Profile Section */}
        {activeTab === 'profile' && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Profile</h2>

            {/* Profile Picture */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <label className="block text-gray-700 font-medium mb-3">Profile Picture</label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-teal-600 rounded-full flex items-center justify-center text-white text-2xl font-semibold">
                  JD
                </div>
                <div className="flex gap-3">
                  <button className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition">
                    Upload new picture
                  </button>
                  <button className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                    Remove
                  </button>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              {/* First Name & Last Name */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={profileData.firstName}
                    onChange={(e) => handleProfileChange('firstName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 font-medium mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={profileData.lastName}
                    onChange={(e) => handleProfileChange('lastName', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Username */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={profileData.username}
                  onChange={(e) => handleProfileChange('username', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Bio
                </label>
                <textarea
                  value={profileData.bio}
                  onChange={(e) => handleProfileChange('bio', e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent resize-none"
                  placeholder="Tell us about yourself..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  {profileData.bio.length}/200 characters
                </p>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profileData.phone}
                  onChange={(e) => handleProfileChange('phone', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Location
                </label>
                <input
                  type="text"
                  value={profileData.location}
                  onChange={(e) => handleProfileChange('location', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  placeholder="City, Country"
                />
              </div>

              {/* Website */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Website
                </label>
                <input
                  type="url"
                  value={profileData.website}
                  onChange={(e) => handleProfileChange('website', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                  placeholder="https://example.com"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
              <button className="px-6 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                Cancel
              </button>
              <button 
                onClick={handleSaveProfile}
                className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        )}
      </div>
        </div>
      </div>
      {/* </div> */}
   </SoftBackground>
  );
}