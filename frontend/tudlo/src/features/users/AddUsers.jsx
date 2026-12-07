import { useState } from 'react'
import { Modal } from '@/components/ui/Modal.jsx'
import { usersService } from '@/services/usersService.js'

// Display labels for backend role codes
const roleLabels = {
  ADMIN: 'Admin',
  TEACHER: 'Teacher',
  STUDENT: 'Student',
}

// Modal form to create a new user account and pass it back via onCreated
export function AddUsers({ roles, onClose, onCreated }) {
  // Form fields (role defaults to the first assignable role)
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    password: '',
    userType: roles[0] ?? 'TEACHER',
  })

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Shared handler: updates whichever field matches the input's `name`
  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  // Send new user to backend, then notify parent to update the table
  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      const user = await usersService.create({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        password: form.password,
        userType: form.userType,
      })
      onCreated(user)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title="Add teacher"
      onClose={saving ? () => {} : onClose}
      footer={
        <>
          <button className="btn ghost" type="button" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn primary" type="submit" form="add-user-form" disabled={saving}>
            {saving ? 'Adding...' : 'Add teacher'}
          </button>
        </>
      }
    >
      <form id="add-user-form" className="form-grid add-user-form" onSubmit={handleSubmit}>
        <p className="modal-copy">The user ID number will be assigned automatically.</p>

        {error && <p className="users-form-error" role="alert">{error}</p>}

        <label>
          First name
          <input
            name="firstName"
            type="text"
            value={form.firstName}
            onChange={updateField}
            autoComplete="given-name"
            maxLength="150"
            required
          />
        </label>

        <label>
          Last name
          <input
            name="lastName"
            type="text"
            value={form.lastName}
            onChange={updateField}
            autoComplete="family-name"
            maxLength="150"
            required
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={updateField}
            autoComplete="new-password"
            minLength="8"
            maxLength="72"
            required
          />
          <small className="users-field-hint">Use at least 8 characters.</small>
        </label>
        <label>
          Role
          {roles.length === 1 ? (
            <input value={roleLabels[roles[0]] ?? roles[0]} readOnly />
          ) : (
            <select name="userType" value={form.userType} onChange={updateField} required>
              {roles.map((role) => (
                <option key={role} value={role}>{roleLabels[role] ?? role}</option>
              ))}
            </select>
          )}
        </label>
      </form>
    </Modal>
  )
}
