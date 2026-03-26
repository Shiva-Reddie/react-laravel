import { useEffect, useState } from 'react'

function StudentList() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ id: null, name: '', email: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/students')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok')
        }
        return response.json()
      })
      .then((data) => {
        setStudents(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load students')
        setLoading(false)
      })
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSaving(true)
    setError(null)

    const method = form.id == null ? 'POST' : 'PUT'
    const url =
      form.id == null ? '/api/students' : `/api/students/${form.id}`

    fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: form.name,
        email: form.email,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to save student')
        }
        return response.json()
      })
      .then(() => {
        setForm({ id: null, name: '', email: '' })
        return fetch('/api/students')
      })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok')
        }
        return response.json()
      })
      .then((data) => {
        setStudents(data)
        setSaving(false)
      })
      .catch(() => {
        setError('Failed to save student')
        setSaving(false)
      })
  }

  const handleEdit = (student) => {
    setForm({
      id: student.id,
      name: student.name,
      email: student.email,
    })
  }

  const handleDelete = (id) => {
    setError(null)

    fetch(`/api/students/${id}`, {
      method: 'DELETE',
    })
      .then((response) => {
        if (!response.ok && response.status !== 204) {
          throw new Error('Failed to delete student')
        }
        if (response.status === 204) {
          return null
        }
        return fetch('/api/students')
      })
      .then((dataResponse) => {
        if (!dataResponse) {
          return null
        }
        if (!dataResponse.ok) {
          throw new Error('Network response was not ok')
        }
        return dataResponse.json()
      })
      .then((data) => {
        if (!data) {
          setStudents((current) =>
            current.filter((student) => student.id !== id),
          )
          return
        }

        setStudents(data)
      })
      .catch(() => {
        setError('Failed to delete student')
      })
  }

  return (
    <div className="entity-panel entity-panel--students">
      <div className="entity-header">
        <h2 className="entity-title">Students</h2>
        {loading && <span className="entity-badge">Loading…</span>}
      </div>

      {error && <div className="entity-error">{error}</div>}

      <form className="entity-form" onSubmit={handleSubmit}>
        <div className="entity-form-row">
          <label className="entity-label" htmlFor="student-name">
            Name
          </label>
          <input
            id="student-name"
            className="entity-input"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Enter student name"
          />
        </div>
        <div className="entity-form-row">
          <label className="entity-label" htmlFor="student-email">
            Email
          </label>
          <input
            id="student-email"
            className="entity-input"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="name@example.com"
          />
        </div>
        <div className="entity-actions">
          <button
            type="submit"
            disabled={saving}
            className="button button-primary"
          >
            {form.id == null ? 'Add student' : 'Update student'}
          </button>
          {form.id != null && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() =>
                setForm({ id: null, name: '', email: '' })
              }
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <ul className="entity-list">
        {students.map((student) => (
          <li key={student.id} className="entity-list-item">
            <div className="entity-list-main">
              <span className="entity-list-primary">{student.name}</span>
              <span className="entity-list-secondary">
                {student.email}
              </span>
            </div>
            <div className="entity-list-actions">
              <button
                type="button"
                className="button button-ghost"
                onClick={() => handleEdit(student)}
              >
                Edit
              </button>
              <button
                type="button"
                className="button button-danger"
                onClick={() => handleDelete(student.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default StudentList

