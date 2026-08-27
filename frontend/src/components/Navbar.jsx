import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="brand">
        <span className="brand-mark">M</span>
        Meridian
      </div>
      <div className="nav-links">
        <NavLink to="/dashboard">Dashboard</NavLink>
        <NavLink to="/doctors">Doctors</NavLink>
        <NavLink to="/appointments">Appointments</NavLink>
        {(user.role === 'ADMIN' || user.role === 'RECEPTIONIST' || user.role === 'DOCTOR') && (
          <NavLink to="/patients">Patients</NavLink>
        )}
      </div>
      <div className="nav-user">
        <span className="pill">{user.role}</span>
        <button className="btn btn-ghost" onClick={handleLogout}>Sign out</button>
      </div>
    </nav>
  )
}
