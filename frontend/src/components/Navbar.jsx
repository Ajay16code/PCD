import { Link, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import '../styles/Navbar.css'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const location = useLocation()

  const isActive = (path) => location.pathname === path

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="logo">
            PCD 
        </Link>
        
        <button className="menu-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className={`nav-links ${isOpen ? 'active' : ''}`}>
          <Link 
            to="/" 
            className={`nav-link ${isActive('/') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Home
          </Link>
          <Link 
            to="/about" 
            className={`nav-link ${isActive('/about') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            About
          </Link>
          <Link 
            to="/predict" 
            className={`nav-link ${isActive('/predict') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Check Symptoms
          </Link>
          <Link 
            to="/insights" 
            className={`nav-link ${isActive('/insights') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Insights
          </Link>
          <Link 
            to="/report" 
            className={`nav-link ${isActive('/report') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Report
          </Link>
          <Link
            to="/doctor"
            className={`nav-link ${isActive('/doctor') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Doctor
          </Link>
          <Link 
            to="/help" 
            className={`nav-link ${isActive('/help') ? 'active' : ''}`}
            onClick={() => setIsOpen(false)}
          >
            Help
          </Link>
        </div>
      </div>
    </nav>
  )
}
