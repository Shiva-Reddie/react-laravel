import { useEffect, useState } from 'react'

function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [form, setForm] = useState({ id: null, title: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/courses')
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok')
        }
        return response.json()
      })
      .then((data) => {
        setCourses(data)
        setLoading(false)
      })
      .catch(() => {
        setError('Failed to load courses')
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
      form.id == null ? '/api/courses' : `/api/courses/${form.id}`

    fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: form.title,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to save course')
        }
        return response.json()
      })
      .then(() => {
        setForm({ id: null, title: '' })
        return fetch('/api/courses')
      })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok')
        }
        return response.json()
      })
      .then((data) => {
        setCourses(data)
        setSaving(false)
      })
      .catch(() => {
        setError('Failed to save course')
        setSaving(false)
      })
  }

  const handleEdit = (course) => {
    setForm({
      id: course.id,
      title: course.title,
    })
  }

  const handleDelete = (id) => {
    setError(null)

    fetch(`/api/courses/${id}`, {
      method: 'DELETE',
    })
      .then((response) => {
        if (!response.ok && response.status !== 204) {
          throw new Error('Failed to delete course')
        }
        if (response.status === 204) {
          return null
        }
        return fetch('/api/courses')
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
          setCourses((current) =>
            current.filter((course) => course.id !== id),
          )
          return
        }

        setCourses(data)
      })
      .catch(() => {
        setError('Failed to delete course')
      })
  }

  return (
    <div className="entity-panel entity-panel--courses">
      <div className="entity-header">
        <h2 className="entity-title">Courses</h2>
        {loading && <span className="entity-badge">Loading…</span>}
      </div>

      {error && <div className="entity-error">{error}</div>}

      <form className="entity-form" onSubmit={handleSubmit}>
        <div className="entity-form-row">
          <label className="entity-label" htmlFor="course-title">
            Title
          </label>
          <input
            id="course-title"
            className="entity-input"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter course title"
          />
        </div>
        <div className="entity-actions">
          <button
            type="submit"
            disabled={saving}
            className="button button-primary"
          >
            {form.id == null ? 'Add course' : 'Update course'}
          </button>
          {form.id != null && (
            <button
              type="button"
              className="button button-ghost"
              onClick={() => setForm({ id: null, title: '' })}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <ul className="entity-list">
        {courses.map((course) => (
          <li key={course.id} className="entity-list-item">
            <div className="entity-list-main">
              <span className="entity-list-primary">{course.title}</span>
            </div>
            <div className="entity-list-actions">
              <button
                type="button"
                className="button button-ghost"
                onClick={() => handleEdit(course)}
              >
                Edit
              </button>
              <button
                type="button"
                className="button button-danger"
                onClick={() => handleDelete(course.id)}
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

export default Courses
