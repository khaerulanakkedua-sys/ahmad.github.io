import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Eye, MapPin, Calendar, Trash2, BarChart3, Link2 } from 'lucide-react'
import api from '../utils/api'

const Dashboard = () => {
  const [links, setLinks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchLinks()
  }, [])

  const fetchLinks = async () => {
    try {
      setLoading(true)
      const response = await api.get('/links')
      setLinks(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch links')
      console.error('Error fetching links:', err)
    } finally {
      setLoading(false)
    }
  }

  const deleteLink = async (linkId) => {
    if (!window.confirm('Are you sure you want to delete this link?')) {
      return
    }

    try {
      await api.delete(`/links/${linkId}`)
      setLinks(links.filter(link => link.id !== linkId))
    } catch (err) {
      alert('Failed to delete link')
      console.error('Error deleting link:', err)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    // You could add a toast notification here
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
          onClick={fetchLinks}
          className="mt-4 btn-primary"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <Link to="/create" className="btn-primary">
          Create New Link
        </Link>
      </div>

      {links.length === 0 ? (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <Link2 className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No tracking links yet</h3>
          <p className="text-gray-500 mb-6">Create your first tracking link to start monitoring visitor locations.</p>
          <Link to="/create" className="btn-primary">
            Create Your First Link
          </Link>
        </div>
      ) : (
        <div className="grid gap-6">
          {links.map((link) => (
            <div key={link.id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h3 className="text-lg font-medium text-gray-900">
                      {link.title || 'Untitled Link'}
                    </h3>
                    {link.description && (
                      <span className="text-sm text-gray-500">• {link.description}</span>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-700">Original URL:</span>
                      <a 
                        href={link.original_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 text-sm truncate max-w-md"
                      >
                        {link.original_url}
                      </a>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-700">Tracking URL:</span>
                      <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {link.trackingUrl}
                      </code>
                      <button
                        onClick={() => copyToClipboard(link.trackingUrl)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Copy to clipboard"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6 mt-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Eye className="w-4 h-4" />
                      <span>{link.visit_count || 0} visits</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>Location tracking</span>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>Created {new Date(link.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <Link
                    to={`/analytics/${link.id}`}
                    className="btn-secondary flex items-center space-x-1"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span>Analytics</span>
                  </Link>
                  
                  <button
                    onClick={() => deleteLink(link.id)}
                    className="text-red-600 hover:text-red-800 p-2"
                    title="Delete link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard
