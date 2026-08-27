import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axiosConfig'

export default function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/doctors')
      .then(res => setDoctors(res.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <div className="page-header">
        <span className="eyebrow">Directory</span>
        <h1>Doctors</h1>
        <p>Browse specialists and book directly from their profile.</p>
      </div>

      {loading ? (
        <p style={{ color: 'var(--ink-soft)' }}>Loading…</p>
      ) : doctors.length === 0 ? (
        <div className="panel">
          <div className="empty-state">
            <div className="glyph">—</div>
            No doctors on file yet. An admin can add doctor profiles.
          </div>
        </div>
      ) : (
        <div className="card-grid">
          {doctors.map(doc => (
            <div className="doctor-card" key={doc.id}>
              <p className="dept">{doc.department || 'General'}</p>
              <h3 className="name">Dr. {doc.user?.fullName}</h3>
              <p className="meta">{doc.specialization || 'Specialization not set'}</p>
              <p className="meta">{doc.experienceYears} yrs experience</p>
              {doc.consultationFee > 0 && <p className="meta">Consultation: ${doc.consultationFee}</p>}
              <button
                className="btn btn-primary"
                onClick={() => navigate('/appointments', { state: { doctorId: doc.id } })}
              >
                Book appointment
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
