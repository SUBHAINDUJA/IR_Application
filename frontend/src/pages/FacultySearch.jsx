import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, User, BookOpen, Award, MapPin, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const FacultySearch = () => {
  const navigate = useNavigate();
  const [faculties, setFaculties] = useState([]);
  const [filteredFaculties, setFilteredFaculties] = useState([]);
  const [searchFilters, setSearchFilters] = useState({
    domain: '',
    department: '',
    phdStatus: ''
  });
  const [departments, setDepartments] = useState([]);
  const [availableDomains, setAvailableDomains] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchFaculties();
  }, []);

  const fetchFaculties = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/faculty/list/all');
      setFaculties(response.data);
      setFilteredFaculties(response.data);
      
      // Extract unique departments and domains for filter options
      const uniqueDepts = [...new Set(response.data.map(f => f.department).filter(Boolean))];
      const uniqueDomains = [...new Set(
        response.data
          .flatMap(f => f.domains_known ? f.domains_known.split(',').map(d => d.trim()) : [])
          .filter(Boolean)
      )];
      
      setDepartments(uniqueDepts);
      setAvailableDomains(uniqueDomains);
    } catch (error) {
      console.error('Error fetching faculties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (filterType, value) => {
    const newFilters = { ...searchFilters, [filterType]: value };
    setSearchFilters(newFilters);
    // Don't apply filters automatically - wait for search button click
  };

  const applyFilters = (filters) => {
    let filtered = faculties;

    if (filters.department) {
      filtered = filtered.filter(f => 
        f.department && f.department.toLowerCase().includes(filters.department.toLowerCase())
      );
    }

    if (filters.domain) {
      filtered = filtered.filter(f => 
        f.domains_known && f.domains_known.toLowerCase().includes(filters.domain.toLowerCase())
      );
    }

    if (filters.phdStatus) {
      filtered = filtered.filter(f => f.phd_status === filters.phdStatus);
    }

    setFilteredFaculties(filtered);
  };

  const handleSearch = () => {
    applyFilters(searchFilters);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const clearFilters = () => {
    setSearchFilters({
      domain: '',
      department: '',
      phdStatus: ''
    });
    setFilteredFaculties(faculties); // Immediately show all results
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow-lg rounded-lg mb-8">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-4 rounded-t-lg">
            <div className="flex items-center">
              <button
                onClick={() => navigate(-1)}
                className="mr-4 p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center">
                  <Search className="mr-3" size={28} />
                  Domain Expert Search & Directory
                </h1>
                <p className="text-blue-100 mt-1">Find faculty members by domain expertise and department</p>
              </div>
            </div>
          </div>

          {/* Search Filters */}
          <div className="p-6 border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Department Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin size={16} className="inline mr-1" />
                  Department
                </label>
                <select
                  value={searchFilters.department}
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Departments</option>
                  {departments.map((dept, index) => (
                    <option key={index} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>

              {/* Domain Search Input with Suggestions */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <BookOpen size={16} className="inline mr-1" />
                  Search Domain
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchFilters.domain}
                    onChange={(e) => handleFilterChange('domain', e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type domain to search (e.g., Machine Learning)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    list="domains-list"
                  />
                  <datalist id="domains-list">
                    {availableDomains.map((domain, index) => (
                      <option key={index} value={domain} />
                    ))}
                  </datalist>
                </div>
                {availableDomains.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-500 mb-1">Available domains:</p>
                    <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto">
                      {availableDomains.slice(0, 10).map((domain, index) => (
                        <button
                          key={index}
                          onClick={() => handleFilterChange('domain', domain)}
                          className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          {domain}
                        </button>
                      ))}
                      {availableDomains.length > 10 && (
                        <span className="text-xs text-gray-400">+{availableDomains.length - 10} more...</span>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* PhD Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Award size={16} className="inline mr-1" />
                  PhD Status
                </label>
                <select
                  value={searchFilters.phdStatus}
                  onChange={(e) => handleFilterChange('phdStatus', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All PhD Status</option>
                  <option value="Completed">Completed</option>
                  <option value="Pursuing">Pursuing</option>
                  <option value="None">None</option>
                </select>
              </div>
            </div>

            {/* Search and Clear Buttons */}
            <div className="mt-6 flex justify-center gap-4">
              <button
                onClick={handleSearch}
                className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center"
              >
                <Search size={16} className="mr-2" />
                Search
              </button>
              <button
                onClick={clearFilters}
                className="px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Results Count */}
          <div className="px-6 py-3 bg-gray-50">
            <p className="text-sm text-gray-600">
              Showing {filteredFaculties.length} of {faculties.length} faculty members
            </p>
          </div>
        </div>

        {/* Faculty Cards */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-flex items-center px-4 py-2 font-semibold leading-6 text-sm shadow rounded-md text-blue-500 bg-white">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Loading faculty data...
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFaculties.map((faculty, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden"
              >
                <div className="p-6">
                  {/* Faculty Header */}
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-gray-900">{faculty.name}</h3>
                      <p className="text-sm text-gray-600">{faculty.designation}</p>
                    </div>
                  </div>

                  {/* Faculty Details */}
                  <div className="space-y-3">
                    <div>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        <MapPin size={12} className="mr-1" />
                        {faculty.department}
                      </span>
                    </div>

                    {faculty.domains_known && (
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Domains:</p>
                        <div className="flex flex-wrap gap-1">
                          {faculty.domains_known.split(',').map((domain, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800"
                            >
                              {domain.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {faculty.phd_status && faculty.phd_status !== 'None' && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">PhD Status:</p>
                        <div className="flex items-center mt-1">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            faculty.phd_status === 'Completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            <Award size={12} className="mr-1" />
                            {faculty.phd_status}
                          </span>
                          {faculty.phd_completion_year && (
                            <span className="ml-2 text-xs text-gray-500">({faculty.phd_completion_year})</span>
                          )}
                        </div>
                        {faculty.phd_domain && (
                          <p className="text-xs text-gray-600 mt-1">Domain: {faculty.phd_domain}</p>
                        )}
                      </div>
                    )}

                    {faculty.trl_enabled && faculty.trl_level && (
                      <div>
                        <p className="text-sm font-medium text-gray-700">Project TRL Level:</p>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          {faculty.trl_level}
                        </span>
                      </div>
                    )}

                    {faculty.email && (
                      <div>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Email:</span> {faculty.email}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No Results */}
        {!loading && filteredFaculties.length === 0 && (
          <div className="text-center py-12">
            <div className="mx-auto h-24 w-24 text-gray-400">
              <User size={96} />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No faculty found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search filters to find faculty members.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultySearch;
