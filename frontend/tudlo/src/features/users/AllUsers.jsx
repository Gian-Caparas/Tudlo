import { useEffect, useMemo, useState } from 'react'
import { PageHeader } from '@/components/shared/PageHeader.jsx'
import { Avatar } from '@/components/ui/Avatar.jsx'
import { Badge } from '@/components/ui/Badge.jsx'
import { Icon } from '@/components/ui/Icon.jsx'
import { useAuth } from '@/hooks/useAuth.js'
import { assignableRoles, canManage } from '@/utils/permissions.js'
import { usersService } from '@/services/usersService.js'
import { AddUsers } from './AddUsers.jsx'
import { EditUser } from './EditUser.jsx'

// Display labels for backend role codes
const roleLabels = {
  ADMIN: 'Admin',
  TEACHER: 'Teacher',
  STUDENT: 'Student',
}

// Join first and last name cleanly
function getFullName(user) {
  return [user.firstName, user.lastName].filter(Boolean).join(' ')
}

// Admin User Management view: fetches users, filters them, and opens Add/Edit modals
export function AllUsers() {
  const { role: actorRole } = useAuth()

  // Data state
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  // UI state (search, filter, modals, status message)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [showAddUser, setShowAddUser] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [notice, setNotice] = useState('')

  // Roles this admin can create (students are added via class-list import instead)
  const availableRoles = assignableRoles(actorRole).filter((role) => role !== 'STUDENT')

  // Fetch all users on load and whenever Retry is clicked
  useEffect(() => {
    let active = true
    setLoading(true)
    setLoadError('')

    usersService.getAll()
      .then((result) => { if (active) setUsers(result) })
      .catch((err) => { if (active) setLoadError(err.message) })
      .finally(() => { if (active) setLoading(false) })

    // Ignore response if component unmounts before fetch finishes
    return () => { active = false }
  }, [retryCount])

  // Filter users by search query (name or ID) and selected role
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    return users.filter((user) => {
      const fullName = getFullName(user).toLowerCase()
      const matchesSearch = !query
        || fullName.includes(query)
        || user.userIdNumber?.toLowerCase().includes(query)
      const matchesRole = roleFilter === 'ALL' || user.userType === roleFilter
      return matchesSearch && matchesRole
    })
  }, [users, search, roleFilter])

  // Summary counts per role
  const teacherCount = users.filter((u) => u.userType === 'TEACHER').length
  const studentCount = users.filter((u) => u.userType === 'STUDENT').length
  const adminCount = users.filter((u) => u.userType === 'ADMIN').length

  // Add newly created user to the list and close the Add modal
  function handleCreated(user) {
    setUsers((current) => [...current, user])
    setShowAddUser(false)
    setNotice(`${getFullName(user)} was added with user ID ${user.userIdNumber}.`)
  }

  // Replace edited user in the list and close the Edit modal
  function handleUpdated(user) {
    setUsers((current) => current.map((existing) => (existing.id === user.id ? user : existing)))
    setEditingUser(null)
    setNotice(`${getFullName(user)}'s details were updated.`)
  }

  return (
    <div className="users-page">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="User Management"
        description="View accounts and manage user access."
        action={availableRoles.length > 0 && (
          <button className="btn primary" type="button" onClick={() => setShowAddUser(true)}>
            <Icon name="plus" size={15} />
            Add teacher
          </button>
        )}
      />
      <section className="metric-strip users-metrics" aria-label="User summary">
        <div><strong>{users.length}</strong><span>Total users</span></div>
        <div><strong>{adminCount}</strong><span>Admins</span></div>
        <div><strong>{teacherCount}</strong><span>Teachers</span></div>
        <div><strong>{studentCount}</strong><span>Students</span></div>
      </section>
      {notice && <p className="users-message" role="status">{notice}</p>}

      <section className="card users-card" aria-label="All users">
        <div className="toolbar">
          <label className="search">
            <Icon name="search" size={15} />
            <input
              type="search"
              placeholder="Search name or user ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search users by name or user ID number"
            />
          </label>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            aria-label="Filter users by role"
          >
            <option value="ALL">All roles</option>
            {Object.entries(roleLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}s</option>
            ))}
          </select>
        </div>
        {loadError && (
          <div className="users-message users-error" role="alert">
            <span>{loadError}</span>
            <button
              type="button"
              className="btn secondary"
              onClick={() => setRetryCount((c) => c + 1)}
            >
              Retry
            </button>
          </div>
        )}
        <div className="table-wrap users-table-wrap">
          <table className="users-table">
            <thead>
              <tr>
                <th scope="col">Full name</th>
                <th scope="col">User ID number</th>
                <th scope="col">Role</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="users-empty" colSpan="4">Loading users...</td></tr>
              ) : filteredUsers.length === 0 && !loadError ? (
                <tr>
                  <td className="users-empty" colSpan="4">
                    {users.length === 0 ? 'No users found.' : 'No users match your search.'}
                  </td>
                </tr>
              ) : filteredUsers.map((user) => {
                const fullName = getFullName(user)
                return (
                  <tr key={user.id}>
                    <td>
                      <div className="person">
                        <Avatar name={fullName || '?'} size="sm" />
                        <strong>{fullName}</strong>
                      </div>
                    </td>
                    <td className="muted">{user.userIdNumber}</td>
                    <td>
                      <Badge tone={user.userType?.toLowerCase() ?? 'neutral'}>
                        {roleLabels[user.userType] ?? user.userType}
                      </Badge>
                    </td>
                    <td>
                      {canManage(actorRole, user.userType) && (
                        <button
                          className="btn ghost users-edit-button"
                          type="button"
                          onClick={() => setEditingUser(user)}
                          aria-label={`Edit ${fullName}`}
                        >
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
      {showAddUser && (
        <AddUsers
          roles={availableRoles}
          onClose={() => setShowAddUser(false)}
          onCreated={handleCreated}
        />
      )}
      {editingUser && (
        <EditUser
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  )
}
