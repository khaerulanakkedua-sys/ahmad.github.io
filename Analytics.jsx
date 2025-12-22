import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, MapPin, Users, Globe, Calendar, Clock, Download } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import api from '../utils/api'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']

const Analytics = () => {
  const { id } = useParams()
  const [analytics, setAnalytics] = useState(null)
  const [visits, setVisits] = useState([])
  const [link, setLink] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (id) {
      fetchData()
    }
  }, [id])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [analyticsResponse, visitsResponse, linkResponse] = await Promise.all([
        api.get(`/links/${id}/analytics`),
        api.get(`/links/${id}/visits?limit=50`),
        api.get(`/links/${id}`)
      ])
      
      setAnalytics(analyticsResponse.data)
      setVisits(visitsResponse.data)
      setLink(linkResponse.data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch analytics data')
      console.error('Error fetching analytics:', err)
    } finally {
      setLoading(false)
    }
  }

  const exportData = () => {
    const csvContent = [
      ['Timestamp', 'IP Address', 'Country', 'City', 'Latitude', 'Longitude', 'User Agent', 'Referrer'],
      ...visits.map(visit => [
        visit.timestamp,
        visit.ip_address,
        visit.country || 'Unknown',
        visit.city || 'Unknown',
        visit.latitude || 'Unknown',
        visit.longitude || 'Unknown',
        visit.user_agent || 'Unknown',
        visit.referrer || 'Unknown'
      ])
    ].map(row => row.join(',')).join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `link-analytics-${link?.title || 'export'}-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
        <button 
          onClick={fetchData}
          className="mt-4 btn-primary"
        >
          Try Again
        </button>
      </div>
    )
  }

  const locationData = analytics?.locations?.reduce((acc, location) => {
    const key = `${location.country || 'Unknown'}${location.city ? `, ${location.city}` : ''}`
    acc[key] = (acc[key] || 0) + location.visits
    return acc
  }, {}) || {}

  const chartData = Object.entries(locationData).map(([location, visits]) => ({
    location,
    visits
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/" className="text-gray-600 hover:text-gray-900">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {link?.title || 'Link Analytics'}
            </h1>
            <p className="text-gray-600">{link?.original_url}</p>
          </div>
        </div>
        
        <button
          onClick={exportData}
          className="btn-secondary flex items-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Visits</p>
              <p className="text-2xl font-bold text-gray-900">{analytics?.totalVisits || 0}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Unique Visitors</p>
              <p className="text-2xl font-bold text-gray-900">{analytics?.uniqueVisitors || 0}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <MapPin className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Countries</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(analytics?.locations?.map(l => l.country) || []).size}
              </p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Last Visit</p>
              <p className="text-sm font-bold text-gray-900">
                {analytics?.lastVisit ? new Date(analytics.lastVisit).toLocaleDateString() : 'Never'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('visits')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'visits'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Recent Visits
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Location Chart */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Visitor Locations</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="location" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="visits" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <div className="text-center">
                  <MapPin className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No location data available yet</p>
                </div>
              </div>
            )}
          </div>

          {/* Location Breakdown */}
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Location Breakdown</h3>
            <div className="space-y-3">
              {analytics?.locations?.slice(0, 10).map((location, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-900">
                      {location.city && location.country ? `${location.city}, ${location.country}` : (location.country || 'Unknown')}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-600">{location.visits} visits</span>
                </div>
              )) || (
                <p className="text-gray-500 text-sm">No location data available</p>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'visits' && (
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Visits</h3>
            <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Device Info</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Battery/WiFi</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">IP Address</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Referrer</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {visits.map((visit) => (
                  <tr key={visit.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(visit.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-gray-400 mr-2" />
                        <div>
                          <div>{visit.city && visit.country ? `${visit.city}, ${visit.country}` : (visit.country || 'Unknown')}</div>
                          {visit.latitude && visit.longitude && (
                            <div className="text-xs text-gray-500">
                              {visit.latitude.toFixed(4)}, {visit.longitude.toFixed(4)}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="space-y-1">
                        <div>{visit.screen_resolution || 'Unknown'}</div>
                        <div className="text-xs">{visit.timezone || 'Unknown TZ'}</div>
                        <div className="text-xs">{visit.language || 'Unknown Lang'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="space-y-1">
                        {visit.battery_level !== null && (
                          <div className="flex items-center">
                            <span className="w-2 h-2 rounded-full mr-2" 
                                  style={{backgroundColor: visit.battery_level > 50 ? '#10B981' : visit.battery_level > 20 ? '#F59E0B' : '#EF4444'}}></span>
                            {visit.battery_level}% {visit.charging_status ? '⚡' : ''}
                          </div>
                        )}
                        {visit.wifi_ssid && (
                          <div className="text-xs">
                            📶 {visit.wifi_ssid} ({visit.wifi_signal_strength}%)
                          </div>
                        )}
                        {visit.network_type && (
                          <div className="text-xs">{visit.network_type}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                      {visit.ip_address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 max-w-xs truncate">
                      {visit.referrer || 'Direct'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {visits.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No visits recorded yet
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default Analytics
