"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Plus, Users, Shield, Edit2, Trash2 } from "lucide-react"
import { ArchiveDialog } from "@/components/admin/archive-dialog"
import { ActionMenu } from "@/components/ui/action-menu"
import { Breadcrumb } from "@/components/admin/breadcrumb"
import { useRouter } from "next/navigation"

interface User {
  id: string
  name: string
  email: string
  role: "admin" | "participant"
  status: "Active" | "Inactive"
  createdAt: string
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const [archivingId, setArchivingId] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [formData, setFormData] = useState<any>({ name: '', email: '', role: 'Staff', status: 'Active' })
  const router = useRouter()

  useEffect(() => {
    fetchUsers()
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const handleResize = () => {
    setIsMobile(window.innerWidth < 768)
  }

  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/users")
      const result = await response.json()
      setUsers((result.data || []).filter((user: any) => user != null))
    } catch (error) {
      console.error("Failed to fetch users:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleArchive = async () => {
    if (!archivingId) return
    try {
      const user = users.find((u) => u != null && u.id === archivingId)
      const payload = {
        type: 'user',
        name: user?.name || 'Unknown User',
        email: user?.email || undefined,
        details: {
          id: user?.id,
          role: user?.role || 'participant',
          status: user?.status,
          createdAt: user?.createdAt,
        },
        archivedBy: 'admin',
      }

      const response = await fetch(`/api/users/${archivingId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      })

      const body = await (async () => {
        try { return await response.json() } catch { return null }
      })()

      if (!response.ok || !body?.success) {
        const errMsg = body?.error || body?.message || `Status ${response.status}`
        throw new Error(`Failed to archive user: ${errMsg}`)
      }

      setUsers(users.filter((u) => u.id !== archivingId))
      setIsArchiveOpen(false)
      setArchivingId(null)
      // Force re-fetch data from server
      fetchUsers()
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'User archived', variant: 'success' } })) } catch (e) { }
    } catch (error) {
      console.error('Failed to archive user:', error)
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: (error as any)?.message || 'Failed to archive user', variant: 'error' } })) } catch (e) { }
    }
  }

  const viewUser = (user: User) => {
    // For now, show an alert with user details since the detail page doesn't exist yet
    alert(`User Details:\n\nName: ${user.name}\nEmail: ${user.email}\nRole: ${user.role}\nStatus: ${user.status}\nCreated: ${new Date(user.createdAt).toLocaleDateString()}`)
  }

  const openCreateForm = () => {
    setFormMode('create')
    setFormData({ name: '', email: '', role: 'participant', status: 'Active' })
    setIsFormOpen(true)
  }

  const openEditForm = (user: User) => {
    setFormMode('edit')
    setFormData({ id: user.id, name: user.name, email: user.email, role: user.role || 'participant', status: user.status })
    setIsFormOpen(true)
  }

  const handleFormChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name || !formData.email) {
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Please fill in all fields', variant: 'error' } })) } catch (e) { }
      return
    }
    try {
      if (formMode === 'create') {
        const res = await fetch('/api/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData }),
        })
        const result = await res.json()
        setUsers([result.data, ...users])
      } else if (formMode === 'edit' && formData.id) {
        const res = await fetch('/api/users', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData }),
        })
        const result = await res.json()
        setUsers(users.map((u) => (u.id === formData.id ? result.data : u)))
      }
      setIsFormOpen(false)
    } catch (error) {
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Failed to save user', variant: 'error' } })) } catch (e) { }
    }
  }

  const getRoleColor = (role: string) => {
    if (role === "admin") return "bg-purple-100 text-purple-800"
    if (role === "participant") return "bg-green-100 text-green-800"
    return "bg-gray-100 text-gray-800"
  }

  const getStatusColor = (status: string) => {
    return status === "Active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
  }

  if (isLoading) {
    return <div className="text-center py-12">Loading users...</div>
  }

  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-4xl mb-4 animate-bounce">👤</div>
            <h1 className="text-3xl font-black text-black mb-2">USER MANAGEMENT!</h1>
            <p className="text-lg font-bold text-gray-700">MANAGE ADMIN AND STAFF ACCOUNTS!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="bg-purple-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform -rotate-1">
            <h2 className="text-xl font-black text-black">USER DASHBOARD!</h2>
            <p className="text-sm font-bold text-gray-700">Manage all system users</p>
          </div>
        </div>
        <button
          onClick={openCreateForm}
          className="bg-purple-500 hover:bg-purple-600 border-4 border-black rounded-2xl px-6 py-3 font-black text-white text-lg uppercase transition-all duration-200 transform hover:scale-105 hover:-rotate-1 shadow-lg"
        >
          ➕ ADD USER!
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-blue-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform -rotate-1 text-center">
            <div className="text-2xl mb-2">👥</div>
            <div className="text-xl font-black text-black">{users.filter(user => user != null).length}</div>
            <div className="text-sm font-bold text-gray-700">TOTAL USERS!</div>
            <div className="text-xs text-gray-600">All accounts</div>
          </div>
        </div>

        <div className="bg-purple-100 border-4 border-black rounded-2xl p-4 transform -rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform rotate-1 text-center">
            <div className="text-2xl mb-2">👑</div>
            <div className="text-xl font-black text-black">{users.filter((u) => u != null && u.role === "admin").length}</div>
            <div className="text-sm font-bold text-gray-700">ADMINS!</div>
            <div className="text-xs text-gray-600">Administrators</div>
          </div>
        </div>

        <div className="bg-green-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform -rotate-1 text-center">
            <div className="text-2xl mb-2">🎭</div>
            <div className="text-xl font-black text-black">{users.filter((u) => u != null && u.role === "participant").length}</div>
            <div className="text-sm font-bold text-gray-700">PARTICIPANTS!</div>
            <div className="text-xs text-gray-600">Event participants</div>
          </div>
        </div>
      </div>

      <div className="bg-indigo-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">📋</div>
            <h3 className="text-2xl font-black text-black">ALL USERS!</h3>
            <p className="text-lg font-bold text-gray-700">Manage system users and permissions</p>
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-4">
          {isMobile ? (
            <div className="space-y-4">
              {users.filter(user => user != null).map((user) => (
                <div key={user.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{user.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{user.email}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${getRoleColor(user.role)}`}
                    >
                      {user.role}
                    </span>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className={`px-2 py-1 rounded ${getStatusColor(user.status)}`}>{user.status}</span>
                  </div>
                  <div className="flex justify-end pt-2">
                    <ActionMenu
                      onView={() => viewUser(user)}
                      onEdit={() => openEditForm(user)}
                      onArchive={() => {
                        setArchivingId(user.id)
                        setIsArchiveOpen(true)
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(user => user != null).map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                          {user.role}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`}>
                          {user.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <ActionMenu
                          onView={() => viewUser(user)}
                          onEdit={() => openEditForm(user)}
                          onArchive={() => {
                            setArchivingId(user.id)
                            setIsArchiveOpen(true)
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          </div>
        </div>
      </div>

      <ArchiveDialog
        isOpen={isArchiveOpen}
        onClose={() => setIsArchiveOpen(false)}
        onConfirm={handleArchive}
        title="Archive User"
        description="Are you sure you want to archive this user? You can restore it later from the Archive section."
      />
      {/* Create/Edit User Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-bold mb-2">{formMode === 'create' ? 'Add User' : 'Edit User'}</h2>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Name</label>
              <input className="w-full border rounded px-3 py-2" value={formData.name || ''} onChange={e => handleFormChange('name', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Email</label>
              <input className="w-full border rounded px-3 py-2" type="email" value={formData.email || ''} onChange={e => handleFormChange('email', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Role</label>
              <select className="w-full border rounded px-3 py-2" value={formData.role || 'participant'} onChange={e => handleFormChange('role', e.target.value)}>
                <option value="admin">Admin</option>
                <option value="participant">Participant</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Status</label>
              <select className="w-full border rounded px-3 py-2" value={formData.status || 'Active'} onChange={e => handleFormChange('status', e.target.value)}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" className="gap-2 flex-1">
                {formMode === 'create' ? 'Add' : 'Save'}
              </Button>
              <Button type="button" variant="outline" className="flex-1" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
