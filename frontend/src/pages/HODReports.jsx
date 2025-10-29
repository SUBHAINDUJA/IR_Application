import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import SemesterFilter from '../components/SemesterFilter';
import { Download, FileText, TrendingUp, Users, BarChart3 } from 'lucide-react';

const HODReports = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSemester, setSelectedSemester] = useState('All');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedDomain, setSelectedDomain] = useState('All');

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
    uniqueStudents: 0
  });

  // Domain breakdown
  const [domainStats, setDomainStats] = useState([]);

  useEffect(() => {
    if (!user || user.role !== 'hod') {
      navigate('/');
      return;
    }
    fetchReports();
  }, [selectedSemester, selectedAcademicYear, selectedStatus, selectedDomain]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedSemester !== 'All') params.append('semester', selectedSemester);
      if (selectedAcademicYear !== 'All') params.append('academicYear', selectedAcademicYear);
      if (selectedStatus !== 'All') params.append('status', selectedStatus);
      if (selectedDomain !== 'All') params.append('domain', selectedDomain);

      const url = `http://localhost:5000/api/reports/hod/reports?${params.toString()}`;
      console.log('🔍 Fetching reports from:', url);
      console.log('👤 User:', user);

      const response = await axios.get(url, { headers: { user: JSON.stringify(user) } });

      console.log('✅ API Response:', response.data);
      console.log('📊 Total records:', response.data.length);

      setReports(response.data);
      calculateStats(response.data);
      calculateDomainStats(response.data);
    } catch (error) {
      console.error('❌ Error fetching reports:', error);
      console.error('Error details:', error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const uniqueStudents = new Set(data.map(r => r.student_id)).size;
    setStats({
      total: data.length,
      approved: data.filter(r => r.status === 'Approved').length,
      pending: data.filter(r => r.status === 'Pending').length,
      rejected: data.filter(r => r.status === 'Rejected').length,
      uniqueStudents
    });
  };

  const calculateDomainStats = (data) => {
    const domainCounts = {};
    data.forEach(report => {
      const domain = report.domain || 'Unknown';
      domainCounts[domain] = (domainCounts[domain] || 0) + 1;
    });

    const sortedDomains = Object.entries(domainCounts)
      .map(([domain, count]) => ({ domain, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    setDomainStats(sortedDomains);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const getStatusBadge = (status) => {
    const styles = {
      Approved: 'bg-green-100 text-green-800 border-green-300',
      Rejected: 'bg-red-100 text-red-800 border-red-300',
      Pending: 'bg-yellow-100 text-yellow-800 border-yellow-300'
    };
    return styles[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const handleExportExcel = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedSemester !== 'All') params.append('semester', selectedSemester);
      if (selectedAcademicYear !== 'All') params.append('academicYear', selectedAcademicYear);
      if (selectedStatus !== 'All') params.append('status', selectedStatus);
      if (selectedDomain !== 'All') params.append('domain', selectedDomain);

      const response = await axios.get(
        `http://localhost:5000/api/reports/export/excel?${params.toString()}`,
        {
          headers: { user: JSON.stringify(user) },
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hod_reports_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export to Excel');
    }
  };

  const handleExportPDF = async () => {
    try {
      const params = new URLSearchParams();
      if (selectedSemester !== 'All') params.append('semester', selectedSemester);
      if (selectedAcademicYear !== 'All') params.append('academicYear', selectedAcademicYear);
      if (selectedStatus !== 'All') params.append('status', selectedStatus);
      if (selectedDomain !== 'All') params.append('domain', selectedDomain);

      const response = await axios.get(
        `http://localhost:5000/api/reports/export/pdf?${params.toString()}`,
        {
          headers: { user: JSON.stringify(user) },
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hod_reports_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      alert('Failed to export to PDF');
    }
  };

  const handleExportAnalytics = async () => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/reports/export/analytics`,
        {
          headers: { user: JSON.stringify(user) },
          responseType: 'blob'
        }
      );

      const blob = new Blob([response.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `hod_analytics_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting analytics:', error);
      alert('Failed to export analytics');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <nav className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-4 shadow-md">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">HOD Reports Dashboard - {user?.department}</h1>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/hod-dashboard')}
              className="px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-gray-100 font-semibold"
            >
              Back to Dashboard
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Total Reports</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <FileText className="w-12 h-12 text-blue-500 opacity-80" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Approved</p>
                <p className="text-3xl font-bold text-blue-600">{stats.approved}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-blue-500 opacity-80" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Users className="w-12 h-12 text-yellow-500 opacity-80" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Rejected</p>
                <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <FileText className="w-12 h-12 text-red-500 opacity-80" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">Unique Students</p>
                <p className="text-3xl font-bold text-blue-600">{stats.uniqueStudents}</p>
              </div>
              <Users className="w-12 h-12 text-blue-500 opacity-80" />
            </div>
          </div>
        </div>

        {/* Domain Breakdown */}
        {domainStats.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-6 h-6 text-gray-700" />
              <h3 className="text-lg font-bold text-gray-800">Top Domains</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {domainStats.map((stat, index) => (
                <div key={stat.domain} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                    index === 0 ? 'bg-yellow-500' : 
                    index === 1 ? 'bg-gray-400' : 
                    index === 2 ? 'bg-orange-400' : 'bg-blue-400'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{stat.domain}</p>
                    <p className="text-xs text-gray-600">{stat.count} reports</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Filters</h3>
          <div className="flex flex-wrap gap-4">
            <SemesterFilter
              selectedSemester={selectedSemester}
              selectedAcademicYear={selectedAcademicYear}
              onSemesterChange={setSelectedSemester}
              onAcademicYearChange={setSelectedAcademicYear}
            />
            
            <div className="flex flex-col">
              <label className="text-sm font-semibold text-gray-700 mb-1">Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white min-w-[150px]"
              >
                <option value="All">All Status</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-sm font-semibold text-gray-700 mb-1">Domain</label>
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white min-w-[150px]"
              >
                <option value="All">All Domains</option>
                {domainStats.map(stat => (
                  <option key={stat.domain} value={stat.domain}>{stat.domain}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-800">
              Department Reports ({reports.length})
            </h3>
            <div className="flex gap-2">
              <button
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold"
                onClick={handleExportExcel}
              >
                <Download className="w-4 h-4" />
                Export to Excel
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold"
                onClick={handleExportPDF}
              >
                <Download className="w-4 h-4" />
                Export to PDF
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold"
                onClick={handleExportAnalytics}
              >
                <TrendingUp className="w-4 h-4" />
                Export Analytics
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500">Loading reports...</div>
          ) : reports.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              No reports found for the selected filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Application Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Company/Event
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Domain
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Semester
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Academic Year
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date Range
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {reports.map((report, index) => (
                    <tr key={`${report.application_type}-${report.application_id}-${index}`} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          report.application_type === 'Internship' 
                            ? 'bg-blue-100 text-blue-800 border border-blue-200'
                            : report.application_type === 'Hackathon'
                            ? 'bg-purple-100 text-purple-800 border border-purple-200'
                            : 'bg-green-100 text-green-800 border border-green-200'
                        }`}>
                          {report.application_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {report.student_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {report.student_email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {report.company_name || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {report.domain || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {report.semester || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {report.academic_year || 'N/A'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getStatusBadge(report.status)}`}>
                          {report.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {report.start_date ? new Date(report.start_date).toLocaleDateString() : 'N/A'}
                        {report.end_date && ` - ${new Date(report.end_date).toLocaleDateString()}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HODReports;
