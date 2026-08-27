import React, { useEffect, useState } from 'react'
import api from '../api/axiosConfig'

export default function Patients() {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [errored, setErrored] = useState(false)

  useEffect(() => {
    api.get('/patients')
      .then(res => setPatients(res.data))
      .catch(() => setErrored(true))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page">
      <div className="page-header">
        <span className="eyebrow">Records</span>
        <h1>Patients</h1>
        <p>Everyone registered in the system.</p>
      </div>

      <div className="panel">
        {loading ? (
          <div className="empty-state">Loading…</div>
        ) : errored ? (
          <div className="empty-state">
            <div className="glyph">—</div>
            You don't have access to view patient records.
          </div>
        ) : patients.length === 0 ? (
          <div className="empty-state">
            <div className="glyph">—</div>
            No patients registered yet.
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Blood group</th>
                <th>Gender</th>
                <th>Emergency contact</th>
              </tr>
            </thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id}>
                  <td>{p.user?.fullName}</td>
                  <td>{p.user?.email}</td>
                  <td>{p.bloodGroup || '—'}</td>
                  <td>{p.gender || '—'}</td>
                  <td>{p.emergencyContact || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
