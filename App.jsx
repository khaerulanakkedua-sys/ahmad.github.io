import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import CreateLink from './components/CreateLink'
import Analytics from './components/Analytics'
import LinkDetails from './components/LinkDetails'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/create" element={<CreateLink />} />
            <Route path="/link/:id" element={<LinkDetails />} />
            <Route path="/analytics/:id" element={<Analytics />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
