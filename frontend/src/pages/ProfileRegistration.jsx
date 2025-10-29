import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const ProfileRegistration = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    phd_status: 'None',
    phd_completion_year: '',
    phd_domain: '',
    phd_project_title: '',
    domains_known: [],
    trl_enabled: false,
    trl_level: ''
  });
  const [domainInput, setDomainInput] = useState('');
  const [availableDomains, setAvailableDomains] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(userData);
    
    // Fetch existing profile data
    fetchProfileData(userData.id);
    
    // Fetch available domains from all users
    fetchAvailableDomains();
  }, [navigate]);

  const fetchAvailableDomains = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/faculty/list/all');
      const allDomains = response.data
        .flatMap(f => f.domains_known ? f.domains_known.split(',').map(d => d.trim()) : [])
        .filter(Boolean);
      const uniqueDomains = [...new Set(allDomains)].sort();
      setAvailableDomains(uniqueDomains);
    } catch (error) {
      console.error('Error fetching available domains:', error);
    }
  };

  const fetchProfileData = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:5000/api/faculty/profile/${userId}`);
      if (response.data) {
        const data = response.data;
        setFormData({
          phd_status: data.phd_status || 'None',
          phd_completion_year: data.phd_completion_year || '',
          phd_domain: data.phd_domain || '',
          phd_project_title: data.phd_project_title || '',
          domains_known: data.domains_known ? data.domains_known.split(',').map(d => d.trim()) : [],
          trl_enabled: data.trl_enabled || false,
          trl_level: data.trl_level || ''
        });
        if (data.domains_known) {
          setDomainInput(data.domains_known);
        }
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleDomainInputChange = (e) => {
    const value = e.target.value;
    setDomainInput(value);
    
    // Split by comma and create tags
    const domains = value.split(',').map(domain => domain.trim()).filter(domain => domain !== '');
    setFormData(prev => ({
      ...prev,
      domains_known: domains
    }));
  };

  const removeDomain = (indexToRemove) => {
    const newDomains = formData.domains_known.filter((_, index) => index !== indexToRemove);
    setFormData(prev => ({
      ...prev,
      domains_known: newDomains
    }));
    setDomainInput(newDomains.join(', '));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const profileData = {
        ...formData,
        domains_known: formData.domains_known.join(', '),
        profile_completed: true
      };

      const response = await axios.put(`http://localhost:5000/api/faculty/profile/${user.id}`, profileData);
      
      if (response.status === 200) {
        Swal.fire({
          title: 'Success!',
          text: 'Profile updated successfully!',
          icon: 'success',
          confirmButtonText: 'OK'
        }).then(() => {
          navigate('/faculty');
        });
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      Swal.fire({
        title: 'Error!',
        text: 'Failed to update profile. Please try again.',
        icon: 'error',
        confirmButtonText: 'OK'
      });
    } finally {
      setLoading(false);
    }
  };

  const trlOptions = [
    'Level 1 (Beginner)',
    'Level 2',
    'Level 3',
    'Level 4',
    'Level 5',
    'Level 6',
    'Level 7',
    'Level 8',
    'Level 9 (Expert)'
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-xl rounded-lg overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/faculty')}
                className="mr-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white">Faculty Profile Registration</h1>
                <p className="text-blue-100 mt-1">Complete your professional profile</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-8">
            {/* PhD Status Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">PhD Information</h2>
              
              {/* PhD Status */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PhD Status <span className="text-red-500">*</span>
                </label>
                <select
                  name="phd_status"
                  value={formData.phd_status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="None">None</option>
                  <option value="Pursuing">Pursuing</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              {/* Conditional PhD Fields */}
              {formData.phd_status !== 'None' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* PhD Domain */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      PhD Domain <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="phd_domain"
                      value={formData.phd_domain}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., Machine Learning, Computer Networks"
                      required={formData.phd_status !== 'None'}
                    />
                  </div>

                  {/* Completion Year (only for completed) */}
                  {formData.phd_status === 'Completed' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Completion Year <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        name="phd_completion_year"
                        value={formData.phd_completion_year}
                        onChange={handleInputChange}
                        min="1950"
                        max={new Date().getFullYear()}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="2023"
                        required={formData.phd_status === 'Completed'}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* PhD Project Title */}
              {formData.phd_status !== 'None' && (
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    PhD Project Title <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="phd_project_title"
                    value={formData.phd_project_title}
                    onChange={handleInputChange}
                    rows="3"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your PhD project title"
                    required={formData.phd_status !== 'None'}
                  />
                </div>
              )}
            </div>

            {/* Domains Known Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Areas of Expertise</h2>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Domains Known <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={domainInput}
                    onChange={handleDomainInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter domains separated by commas (e.g., Machine Learning, IoT, Web Development)"
                    list="available-domains"
                    required
                  />
                  <datalist id="available-domains">
                    {availableDomains.map((domain, index) => (
                      <option key={index} value={domain} />
                    ))}
                  </datalist>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Separate multiple domains with commas. They will appear as tags below.
                </p>
                
                {/* Available Domains Quick Select */}
                {availableDomains.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">Quick select from existing domains:</p>
                    <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto bg-gray-50 p-3 rounded-md">
                      {availableDomains.map((domain, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            const currentDomains = domainInput ? domainInput.split(',').map(d => d.trim()) : [];
                            if (!currentDomains.includes(domain)) {
                              const newInput = currentDomains.length > 0 ? `${domainInput}, ${domain}` : domain;
                              setDomainInput(newInput);
                              handleDomainInputChange({ target: { value: newInput } });
                            }
                          }}
                          className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          + {domain}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Domain Tags */}
                {formData.domains_known.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {formData.domains_known.map((domain, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                      >
                        {domain}
                        <button
                          type="button"
                          onClick={() => removeDomain(index)}
                          className="ml-2 inline-flex items-center justify-center w-4 h-4 text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* TRL Section */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Project Technology Readiness Level (TRL)</h2>
              
              <div className="space-y-4">
                {/* TRL Checkbox */}
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="trl_enabled"
                    checked={formData.trl_enabled}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm font-medium text-gray-700">
                    I have Project Technology Readiness Level (TRL) expertise
                  </label>
                </div>

                {/* TRL Level Dropdown */}
                {formData.trl_enabled && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Project TRL Level <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="trl_level"
                      value={formData.trl_level}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required={formData.trl_enabled}
                    >
                      <option value="">Select TRL Level</option>
                      {trlOptions.map((option, index) => (
                        <option key={index} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/faculty')}
                className="mr-4 px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileRegistration;
