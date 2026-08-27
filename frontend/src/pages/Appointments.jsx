import React, { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import api from '../api/axiosConfig'

export default function Appointments() {
  const { user } = useAuth()
  const location = useLocation()

  const [doctors, setDoctors] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(false)
  const [message, setMessage] = useState('')
  const [form, setForm] = useState({
    doctorId: location.state?.doctorId || '',
    date: '',
    time: '',
    reason: '',
  })

  const loadAppointments = async () => {
    const endpoint = user.role === 'PATIENT'
      ? `/appointments/patient/${user.id}`
      : user.role === 'DOCTOR'
        ? `/appointments/doctor/${user.id}`
        : '/appointments'
    try {
      const res = await api.get(endpoint)
      setAppointments(res.data)
    } catch {
      setAppointments([])
    }
  }

  useEffect(() => {
    Promise.all([api.get('/doctors'), loadAppointments()])
      .then(([docsRes]) => setDoctors(docsRes.data))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleBook = async (e) => {
    e.preventDefault()
    setMessage('')
    setBooking(true)
    try {
      const appointmentTime = `${form.date}T${form.time}:00`
      await api.post('/appointments', {
        doctorId: form.doctorId,
        appointmentTime,
        reason: form.reason,
      })
      setMessage('Appointment booked. A confirmation email is on its way.')
      setForm({ doctorId: '', date: '', time: '', reason: '' })
      loadAppointments()
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not book that appointment.')
    } finally {
      setBooking(false)
    }
  }

  const handleCancel = async (id) => {
    await api.put(`/appointments/${id}/cancel`)
    loadAppointments()
  }

  return (
    <div className="page">
      <div className="page-header">
        <span className="eyebrow">Scheduling</span>
        <h1>Appointments</h1>
        <p>Book a new visit or manage upcoming ones.</p>
      </div>

      {user.role === 'PATIENT' && (
        <div className="panel" style={{ marginBottom: 24 }}>
          <div className="panel-header"><h2>Book an appointment</h2></div>
          <form onSubmit={handleBook} style={{ padding: 22 }}>
            {message && <div className="error-banner" style={{
              background: message.startsWith('Appointment booked') ? 'var(--ok-soft)' : 'var(--danger-soft)',
              color: message.startsWith('Appointment booked') ? 'var(--ok)' : 'var(--danger)',
            }}>{message}</div>}
            <div className="form-grid">
              <div className="field">
                <label htmlFor="doctorId">Doctor</label>
                <select
                  id="doctorId" required
                  value={form.doctorId}
                  onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                >
                  <option value="">Select a doctor</option>
                  {doctors.map(d => (
                    <option key={d.id} value={d.id}>Dr. {d.user?.fullName} — {d.department}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="date">Date</label>
                <input id="date" type="date" required value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="time">Time</label>
                <input id="time" type="time" required value={form.time}
                  onChange={(e) => setForm({ ...form, time: e.target.value })} />
              </div>
              <div className="field full">
                <label htmlFor="reason">Reason for visit</label>
                <textarea id="reason" rows={3} value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="Briefly describe your symptoms or reason" />
              </div>
            </div>
            <button className="btn btn-accent" type="submit" disabled={booking}>
              {booking ? 'Booking…' : 'Confirm appointment'}
            </button>
          </form>
        </div>
      )}

      <div className="panel">
        <div className="panel-header"><h2>Your appointments</h2></div>
        {loading ? (
          <div className="empty-state">Loading…</div>
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <div className="glyph">—</div>
            No appointments yet.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>When</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {appointments.map(a => (
                <tr key={a.id}>
                  <td>{a.patient?.user?.fullName}</td>
                  <td>Dr. {a.doctor?.user?.fullName}</td>
                  <td>{new Date(a.appointmentTime).toLocaleString()}</td>
                  <td><span className={`status-badge status-${a.status}`}>{a.status}</span></td>
                  <td>
                    {(a.status === 'SCHEDULED' || a.status === 'CONFIRMED') && (
                      <button className="btn btn-danger" onClick={() => handleCancel(a.id)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
