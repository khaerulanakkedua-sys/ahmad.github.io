import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Copy, MapPin, Eye, Calendar } from 'lucide-react'
import api from '../utils/api'

const LinkDetails = () => {
  const { id } = useParams()
  const [link, setLink] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (id) {
      fetchLink()
    }
  }, [id])

  const fetchLink = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/links/${id}`)
      setLink(response.data)
      setError(null)
    } catch (err) {
      setError('Failed to fetch link details')
      console.error('Error fetching link:', err)
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    // You could add a toast notification here
  }

  const openLink = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer')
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
          onClick={fetchLink}
          className="mt-4 btn-primary"
        >
          Try Again
        </button>
      </div>
    )
  }

  if (!link) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Link not found</p>
        <Link to="/" className="mt-4 btn-primary">
          Back to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Link to="/" className="text-gray-600 hover:text-gray-900">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {link.title || 'Link Details'}
          </h1>
          {link.description && (
            <p className="text-gray-600 mt-1">{link.description}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Link Information */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Link Information</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Original URL</label>
              <div className="flex items-center space-x-2">
                <a 
                  href={link.original_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800 text-sm break-all flex-1"
                >
                  {link.original_url}
                </a>
                <button
                  onClick={() => openLink(link.original_url)}
                  className="text-gray-400 hover:text-gray-600"
                  title="Open link"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tracking URL</label>
              <div className="flex items-center space-x-2">
                <code className="text-sm bg-gray-100 px-3 py-2 rounded flex-1 break-all">
                  {link.trackingUrl}
                </code>
                <button
                  onClick={() => copyToClipboard(link.trackingUrl)}
                  className="text-blue-600 hover:text-blue-800"
                  title="Copy to clipboard"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openLink(link.trackingUrl)}
                  className="text-gray-400 hover:text-gray-600"
                  title="Test tracking link"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Created:</span>
                  <div className="flex items-center mt-1">
                    <Calendar className="w-4 h-4 text-gray-400 mr-1" />
                    <span className="text-gray-900">
                      {new Date(link.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                
                <div>
                  <span className="text-gray-500">Status:</span>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      link.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {link.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
          
          <div className="space-y-3">
            <Link
              to={`/analytics/${link.id}`}
              className="w-full btn-primary flex items-center justify-center space-x-2"
            >
              <Eye className="w-4 h-4" />
              <span>View Analytics</span>
            </Link>
            
            <button
              onClick={() => copyToClipboard(link.trackingUrl)}
              className="w-full btn-secondary flex items-center justify-center space-x-2"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Tracking URL</span>
            </button>
            
            <button
              onClick={() => openLink(link.trackingUrl)}
              className="w-full btn-secondary flex items-center justify-center space-x-2"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Test Tracking Link</span>
            </button>
          </div>

          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Share Your Tracking Link</h4>
            <p className="text-sm text-blue-800 mb-3">
              Use this tracking URL instead of your original link to monitor visitor locations.
            </p>
            <div className="flex items-center space-x-2">
              <code className="text-xs bg-blue-100 px-2 py-1 rounded flex-1 break-all">
                {link.trackingUrl}
              </code>
              <button
                onClick={() => copyToClipboard(link.trackingUrl)}
                className="text-blue-600 hover:text-blue-800"
                title="Copy to clipboard"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Usage Instructions */}
      <div className="card">
        <h3 className="text-lg font-medium text-gray-900 mb-4">How to Use</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <span className="text-blue-600 font-bold">1</span>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Copy the URL</h4>
            <p className="text-sm text-gray-600">
              Copy the tracking URL and use it instead of your original link
            </p>
          </div>
          
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <span className="text-blue-600 font-bold">2</span>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Share It</h4>
            <p className="text-sm text-gray-600">
              Share the tracking link via email, social media, or any other platform
            </p>
          </div>
          
          <div className="text-center">
            <div className="mx-auto w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-3">
              <span className="text-blue-600 font-bold">3</span>
            </div>
            <h4 className="font-medium text-gray-900 mb-2">Monitor Results</h4>
            <p className="text-sm text-gray-600">
              Check analytics to see visitor locations and access patterns
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LinkDetails
