import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/axiosConfig'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ doctors: 0, appointments: 0, upcoming: 0 })

  useEffect(() => {
    const load = async () => {
      try {
        const doctorsRes = await api.get('/doctors')
        let appts = []
        if (user.role === 'ADMIN' || user.role === 'RECEPTIONIST') {
          const res = await api.get('/appointments')
          appts = res.data
        }
        const upcoming = appts.filter(a => a.status === 'SCHEDULED' || a.status === 'CONFIRMED')
        setStats({ doctors: doctorsRes.data.length, appointments: appts.length, upcoming: upcoming.length })
      } catch {
        // Non-privileged roles simply see fewer stats — safe to ignore
      }
    }
    load()
  }, [user.role])

  const greetingHour = new Date().getHours()
  const greeting = greetingHour < 12 ? 'Good morning' : greetingHour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="page">
      <div className="page-header">
        <span className="eyebrow">Overview</span>
        <h1>{greeting}, {user.fullName.split(' ')[0]}</h1>
        <p>Here's the current state of the system.</p>
      </div>

      <div className="vitals-strip">
        <div className="stat">
          <span className="label">Active doctors</span>
          <span className="value">{stats.doctors}</span>
        </div>
        {(user.role === 'ADMIN' || user.role === 'RECEPTIONIST') && (
          <>
            <div className="stat">
              <span className="label">Total appointments</span>
              <span className="value">{stats.appointments}</span>
            </div>
            <div className="stat">
              <span className="label">Upcoming</span>
              <span className="value">{stats.upcoming}</span>
            </div>
          </>
        )}
        <div className="stat">
          <span className="label">Signed in as</span>
          <span className="value" style={{ fontSize: 18 }}>{user.role}</span>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2>Quick actions</h2>
        </div>
        <div style={{ padding: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a className="btn btn-primary" href="/appointments">Book an appointment</a>
          <a className="btn btn-ghost" href="/doctors">Browse doctors</a>
          {(user.role === 'ADMIN' || user.role === 'RECEPTIONIST' || user.role === 'DOCTOR') && (
            <a className="btn btn-ghost" href="/patients">View patients</a>
          )}
        </div>
      </div>
    </div>
  )
}
