import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link2, Globe, FileText } from 'lucide-react'
import api from '../utils/api'

const CreateLink = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    originalUrl: '',
    title: '',
    description: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.originalUrl) {
      setError('Original URL is required')
      return
    }

    try {
      setLoading(true)
      setError(null)
      
      const response = await api.post('/links', {
        originalUrl: formData.originalUrl,
        title: formData.title,
        description: formData.description
      })
      
      setSuccess('Link created successfully!')
      
      // Redirect to dashboard after 2 seconds
      setTimeout(() => {
        navigate('/')
      }, 2000)
      
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create link')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Tracking Link</h1>
        <p className="text-gray-600">
          Create a tracking link to monitor visitor locations and access patterns.
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="originalUrl" className="block text-sm font-medium text-gray-700 mb-2">
              Original URL *
            </label>
            <div className="relative">
              <Globe className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="url"
                id="originalUrl"
                name="originalUrl"
                value={formData.originalUrl}
                onChange={handleChange}
                placeholder="https://example.com"
                className="input-field pl-10"
                required
              />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              The destination URL that visitors will be redirected to
            </p>
          </div>

          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Title (Optional)
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Link title for easy identification"
                className="input-field pl-10"
              />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              A descriptive title to help you identify this link
            </p>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Additional details about this link..."
              rows={3}
              className="input-field"
            />
            <p className="mt-1 text-sm text-gray-500">
              Optional description for context or notes
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg">
              <div className="flex items-center">
                <Link2 className="w-5 h-5 mr-2" />
                {success}
              </div>
            </div>
          )}

          <div className="flex items-center space-x-4">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Creating...
                </div>
              ) : (
                'Create Tracking Link'
              )}
            </button>
            
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>

      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-900 mb-2">How it works:</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Share the generated tracking URL instead of your original URL</li>
          <li>• When someone visits, their location will be recorded</li>
          <li>• View detailed analytics including maps and visitor data</li>
          <li>• Get real-time updates as new visitors access your links</li>
        </ul>
      </div>
    </div>
  )
}

export default CreateLink
