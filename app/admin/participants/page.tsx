"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ActionMenu } from '@/components/ui/action-menu';
import { ArchiveDialog } from '@/components/admin/archive-dialog';
import { Breadcrumb } from '@/components/admin/breadcrumb';
import { Plus, Save, Users, CheckCircle, UserCheck, UserX } from 'lucide-react'

interface Participant {
  id: string
  fullName: string
  email: string
  contact: string
  eventId: string | null
  event?: { id: string; name: string }
  status: "Approved" | "Rejected" | "Attended" | "Cancelled" | "Completed" | "PendingApproval"
  source: "admin" | "registered" | "pending"
  createdAt?: string
  eventRegistrations?: Array<{
    id: string
    eventId: string
    status: string
    createdAt: string
    event: {
      id: string
      name: string
      date: string
      time: string
      location: string
    }
  }>
}

// Define EventOption if not already defined
interface EventOption {
  id: string;
  name: string;
}

function ParticipantsPage() {
  const [participants, setParticipants] = useState<Participant[]>([])
  const [events, setEvents] = useState<EventOption[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const [archivingId, setArchivingId] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>("create")
  const [formData, setFormData] = useState<any>({ fullName: "", email: "", contact: "", eventId: "", status: "PendingApproval" })
  const [activeTab, setActiveTab] = useState("participants")
  const router = useRouter()

  function handleResize() {
    setIsMobile(window.innerWidth <= 768);
  }

  useEffect(() => {
    fetchParticipants()
    fetchEvents()
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])
  const fetchEvents = async () => {
    try {
      const res = await fetch("/api/events")
      const json = await res.json()
      setEvents(json.data || [])
    } catch (e) {
      setEvents([])
    }
  }
  const fetchParticipants = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/participants");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error || "Failed to fetch participants");
      }
      // Ensure data is properly formatted and filter out invalid entries
      const formattedData: Participant[] = (result.data || [])
        .filter((p: any) => p && p.fullName && p.email) // Filter out undefined or invalid participants
        .map((p: any) => ({
          ...p,
          status: p.status || "PendingApproval",
          source: p.source || "admin",
          createdAt: p.createdAt || new Date().toISOString(),
          eventRegistrations: p.registrations || [], // Map registrations to eventRegistrations
        }));
      setParticipants(formattedData);
    } catch (error) {
      console.error("Error fetching participants:", error);
      setParticipants([]);
    } finally {
      setIsLoading(false);
    }
  }
  const handleArchive = async () => {
    if (!archivingId) return
    try {
      const participant = participants.find((p) => p.id === archivingId)
      const payload = {
        type: 'participant',
        name: participant?.fullName || 'Unknown Participant',
        email: participant?.email || undefined,
        details: {
          id: participant?.id,
          contact: participant?.contact,
          eventId: participant?.eventId,
          status: participant?.status,
          createdAt: participant?.createdAt,
        },
        archivedBy: 'admin',
      }
      const response = await fetch(`/api/participants/${archivingId}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })
      const body = await (async () => {
        try { return await response.json() } catch { return null }
      })()
      if (!response.ok || !body?.success) {
        const errMsg = body?.error || body?.message || `Status ${response.status}`
        throw new Error(`Failed to archive participant: ${errMsg}`)
      }

      // Remove the participant from the UI immediately after successful archiving
      setParticipants(prevParticipants => prevParticipants.filter((p) => p.id !== archivingId))
      setIsArchiveOpen(false)
      setArchivingId(null)
      // Force re-fetch data from server and refresh router cache
      fetchParticipants()
      router.refresh()
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Participant archived', variant: 'success' } })) } catch (e) { }
    } catch (error) {
      console.error('Failed to archive participant:', error)
      alert((error as any)?.message || 'Failed to archive participant')
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: (error as any)?.message || 'Failed to archive participant', variant: 'error' } })) } catch (e) { }
    }
  }
  const viewParticipant = (participant: Participant) => {
    router.push(`/admin/participants/${participant.id}`)
  }
  const openCreateForm = () => {
    setFormMode("create")
    setFormData({ fullName: "", email: "", contact: "", eventId: events[0]?.id || "", status: "PendingApproval" })
    setIsFormOpen(true)
  }
  const openEditForm = (participant: Participant) => {
    setFormMode("edit")
    setFormData({
      id: participant.id,
      fullName: participant.fullName,
      email: participant.email,
      contact: participant.contact,
      eventId: participant.eventId || "",
      status: participant.status,
    })
    setIsFormOpen(true)
  }
  const handleFormChange = (field: string, value: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (formMode === "create") {
        const res = await fetch("/api/participants", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData }),
        })
        if (res.ok) {
          const result = await res.json()
          setParticipants([result.data, ...participants])
          setIsFormOpen(false)
        } else {
          const error = await res.json()
          console.error('Failed to create participant:', error)
          try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: error.error || 'Failed to create participant', variant: 'error' } })) } catch (e) { }
        }
      } else if (formMode === "edit" && formData.id) {
        const res = await fetch("/api/participants", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...formData }),
        })
        if (res.ok) {
          const result = await res.json()
          setParticipants(participants.map((p) => (p.id === formData.id ? result.data : p)))
          setIsFormOpen(false)
        } else {
          const error = await res.json()
          console.error('Failed to update participant:', error)
          try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: error.error || 'Failed to update participant', variant: 'error' } })) } catch (e) { }
        }
      }
    } catch (error) {
      console.error('Error saving participant:', error)
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Failed to save participant', variant: 'error' } })) } catch (e) { }
    }
  }

  const handleApproval = async (participantId: string, action: 'approve' | 'reject') => {
    try {
      const newStatus = action === 'approve' ? 'Approved' : 'Rejected'
      const res = await fetch("/api/participants", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: participantId, status: newStatus }),
      })
      if (res.ok) {
        const result = await res.json()
        setParticipants(participants.map((p) => (p.id === participantId ? result.data : p)))
        try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: `Participant ${action}d successfully`, variant: 'success' } })) } catch (e) { }
      } else {
        const error = await res.json()
        console.error(`Failed to ${action} participant:`, error)
        try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: error.error || `Failed to ${action} participant`, variant: 'error' } })) } catch (e) { }
      }
    } catch (error) {
      console.error(`Error ${action}ing participant:`, error)
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: `Failed to ${action} participant`, variant: 'error' } })) } catch (e) { }
    }
  }

  const handleEventApproval = async (registrationId: string, action: 'pending' | 'attended' | 'completed') => {
    try {
      let newStatus: string
      switch (action) {
        case 'pending':
          newStatus = 'PendingApproval'
          break
        case 'attended':
          newStatus = 'Attended'
          break
        case 'completed':
          newStatus = 'Completed'
          break
        default:
          newStatus = 'PendingApproval'
      }

      const res = await fetch(`/api/events/registration/${registrationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        // Refresh participants to show updated registration status
        fetchParticipants()
        try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: `Event registration status changed to ${action}`, variant: 'success' } })) } catch (e) { }
      } else {
        const error = await res.json()
        console.error(`Failed to change event registration status:`, error)
        try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: error.error || `Failed to change event registration status`, variant: 'error' } })) } catch (e) { }
      }
    } catch (error) {
      console.error(`Error changing event registration status:`, error)
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: `Failed to change event registration status`, variant: 'error' } })) } catch (e) { }
    }
  }
  const getStatusColor = (status: string) => {
    switch (status) {
      case "PendingApproval":
        return "bg-yellow-100 text-yellow-800"
      case "Approved":
        return "bg-blue-100 text-blue-800"
      case "Rejected":
        return "bg-red-100 text-red-800"
      case "Attended":
        return "bg-green-100 text-green-800"
      case "Cancelled":
        return "bg-red-100 text-red-800"
      case "Completed":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (isLoading) {
    return <div className="text-center py-12">Loading participants...</div>
  }
  const filteredParticipants = participants.filter((p) => {
    if (activeTab === "participants") return p.source === "admin" || (p.source === "registered" && p.status === "Approved")
    if (activeTab === "registered") return p.source === "registered" && (p.status === "PendingApproval" || p.status === "Rejected")
    if (activeTab === "events") return p.eventRegistrations && p.eventRegistrations.length > 0
    return true
  })

  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-4xl mb-4 animate-bounce">👥</div>
            <h1 className="text-3xl font-black text-black mb-2">PARTICIPANT MANAGEMENT!</h1>
            <p className="text-lg font-bold text-gray-700">MANAGE USER REGISTRATIONS AND APPROVALS!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="bg-yellow-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform -rotate-1">
            <h2 className="text-xl font-black text-black">PARTICIPANT DASHBOARD!</h2>
            <p className="text-sm font-bold text-gray-700">Manage all your participants</p>
          </div>
        </div>
        <button
          onClick={openCreateForm}
          className="bg-green-500 hover:bg-green-600 border-4 border-black rounded-2xl px-6 py-3 font-black text-white text-lg uppercase transition-all duration-200 transform hover:scale-105 hover:-rotate-1 shadow-lg"
        >
          ➕ ADD PARTICIPANT!
        </button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-2">
              <Users size={16} />
              <span className="hidden sm:inline">Total</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">{participants.length}</div>
            <p className="text-xs text-muted-foreground">All participants</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-2">
              <CheckCircle size={16} />
              <span className="hidden sm:inline">Approved</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">
              {participants.filter((p) => p?.status === "Approved").length}
            </div>
            <p className="text-xs text-muted-foreground">Approved</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-2">
              <Users size={16} />
              <span className="hidden sm:inline">Pending</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">
              {participants.filter((p) => p?.source === "registered" && p?.status === "PendingApproval").length}
            </div>
            <p className="text-xs text-muted-foreground">Account approvals</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs md:text-sm font-medium flex items-center gap-2">
              <Users size={16} />
              <span className="hidden sm:inline">Event Reg</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-xl md:text-2xl font-bold">
              {participants.reduce((total, p) => total + (p.eventRegistrations?.length || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">Total event registrations</p>
          </CardContent>
        </Card>
      </div>
      <div className="bg-cyan-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">📋</div>
            <h3 className="text-2xl font-black text-black">PARTICIPANT TABS!</h3>
            <p className="text-lg font-bold text-gray-700">Manage different participant categories</p>
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-gray-100 border-2 border-black rounded-xl p-1">
                <TabsTrigger value="participants" className="font-black text-sm">👥 PARTICIPANTS</TabsTrigger>
                <TabsTrigger value="registered" className="font-black text-sm">✅ APPROVAL</TabsTrigger>
                <TabsTrigger value="events" className="font-black text-sm">🎫 REGISTRATIONS</TabsTrigger>
              </TabsList>
              <TabsContent value={activeTab} className="mt-6">
                <div className="bg-yellow-50 border-4 border-black rounded-2xl p-6">
                  <div className="text-center mb-4">
                    <h4 className="text-xl font-black text-black">
                      {activeTab === "participants" && "1. ALL PARTICIPANTS!"}
                      {activeTab === "registered" && "2. ACCOUNT APPROVAL!"}
                      {activeTab === "events" && "3. EVENT REGISTRATIONS!"}
                    </h4>
                    <p className="text-sm font-bold text-gray-700">
                      {activeTab === "participants" && "Admin-added participants and approved registered participants"}
                      {activeTab === "registered" && "User registrations pending approval - only approved users can access the user dashboard"}
                      {activeTab === "events" && "All users who have registered for events - shows complete registration data with pending approval status"}
                    </p>
                  </div>
              {isMobile ? (
                <div className="space-y-4">
                  {filteredParticipants.filter((participant) => participant && participant.fullName && participant.email).map((participant) => (
                    <div key={participant.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">{participant.fullName}</h3>
                          <p className="text-xs text-muted-foreground mt-1">{participant.email}</p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${getStatusColor(participant.status)}`}>
                          {participant.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground">Contact</p>
                          <p className="font-medium">{participant.contact || "N/A"}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Date</p>
                          <p className="font-medium">{participant.createdAt ? new Date(participant.createdAt).toLocaleDateString() : "-"}</p>
                        </div>
                      </div>
                      <div className="flex justify-end pt-2 gap-2">
                        {activeTab === "registered" && (
                          <>
                            <Button
                              size="sm"
                              onClick={() => handleApproval(participant.id, 'approve')}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <UserCheck size={14} className="mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleApproval(participant.id, 'reject')}
                            >
                              <UserX size={14} className="mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        {activeTab === "events" && participant.eventRegistrations && (
                          <div className="flex flex-col gap-2">
                            {participant.eventRegistrations.map(registration => (
                              <div key={registration.id} className="text-xs border rounded p-3 bg-gray-50">
                                <div className="font-medium text-gray-800 text-sm">{registration.event.name}</div>
                                <div className="text-xs text-gray-700 mt-2 space-y-1">
                                  <div><strong>Name:</strong> {participant.fullName}</div>
                                  <div><strong>Email:</strong> {participant.email}</div>
                                  <div><strong>Contact:</strong> {participant.contact || 'N/A'}</div>
                                  <div><strong>Date:</strong> {new Date(registration.event.date).toLocaleDateString()}</div>
                                  <div><strong>Time:</strong> {registration.event.time}</div>
                                  <div><strong>Location:</strong> {registration.event.location}</div>
                                  <div><strong>Registered:</strong> {new Date(registration.createdAt).toLocaleDateString()}</div>
                                  <div><strong>Status:</strong> <span className={`px-2 py-1 rounded text-xs font-medium ${
                                    registration.status === 'PendingApproval' ? 'bg-yellow-100 text-yellow-800' :
                                    registration.status === 'Attended' ? 'bg-blue-100 text-blue-800' :
                                    registration.status === 'Completed' ? 'bg-green-100 text-green-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>{registration.status}</span></div>
                                </div>
                                <div className="flex gap-1 mt-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleEventApproval(registration.id, 'pending')}
                                    className="bg-yellow-600 hover:bg-yellow-700 h-7 px-3 text-xs"
                                    disabled={registration.status === 'PendingApproval'}
                                  >
                                    Pending
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => handleEventApproval(registration.id, 'attended')}
                                    className="bg-blue-600 hover:bg-blue-700 h-7 px-3 text-xs"
                                    disabled={registration.status === 'Attended'}
                                  >
                                    Attended
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => handleEventApproval(registration.id, 'completed')}
                                    className="bg-green-600 hover:bg-green-700 h-7 px-3 text-xs"
                                    disabled={registration.status === 'Completed'}
                                  >
                                    Completed
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        <ActionMenu
                          onView={() => viewParticipant(participant)}
                          onEdit={() => openEditForm(participant)}
                          onArchive={() => {
                            setArchivingId(participant.id);
                            setIsArchiveOpen(true);
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  {activeTab === "events" ? (
                    // Special table for event registrations - shows ALL registrations for approved users
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Participant Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Event Name</TableHead>
                          <TableHead>Event Date</TableHead>
                          <TableHead>Event Time</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Registration Status</TableHead>
                          <TableHead>Registered Date</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredParticipants.filter(participant => participant && participant.fullName && participant.email).map((participant) =>
                          participant.eventRegistrations?.map(registration => (
                            <TableRow key={`${participant.id}-${registration.id}`}>
                              <TableCell className="font-medium">{participant.fullName}</TableCell>
                              <TableCell>{participant.email}</TableCell>
                              <TableCell>{participant.contact || 'N/A'}</TableCell>
                              <TableCell className="font-medium text-blue-600">{registration.event.name}</TableCell>
                              <TableCell>{new Date(registration.event.date).toLocaleDateString()}</TableCell>
                              <TableCell>{registration.event.time}</TableCell>
                              <TableCell>{registration.event.location}</TableCell>
                              <TableCell>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  registration.status === 'Registered' ? 'bg-green-100 text-green-800' :
                                  registration.status === 'PendingApproval' ? 'bg-yellow-100 text-yellow-800' :
                                  registration.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {registration.status}
                                </span>
                              </TableCell>
                              <TableCell>{new Date(registration.createdAt).toLocaleDateString()}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Button
                                    size="sm"
                                    onClick={() => handleEventApproval(registration.id, 'pending')}
                                    className="bg-yellow-600 hover:bg-yellow-700 h-7 px-3 text-xs"
                                    disabled={registration.status === 'PendingApproval'}
                                  >
                                    Pending
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => handleEventApproval(registration.id, 'attended')}
                                    className="bg-blue-600 hover:bg-blue-700 h-7 px-3 text-xs"
                                    disabled={registration.status === 'Attended'}
                                  >
                                    Attended
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={() => handleEventApproval(registration.id, 'completed')}
                                    className="bg-green-600 hover:bg-green-700 h-7 px-3 text-xs"
                                    disabled={registration.status === 'Completed'}
                                  >
                                    Completed
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  ) : (
                    // Regular table for participants and account approvals
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Contact</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredParticipants.filter(participant => participant && participant.fullName && participant.email).map((participant) => (
                          <TableRow key={participant.id}>
                            <TableCell className="font-medium">{participant.fullName}</TableCell>
                            <TableCell>{participant.email}</TableCell>
                            <TableCell>{participant.contact}</TableCell>
                            <TableCell>{participant.createdAt ? new Date(participant.createdAt).toLocaleDateString() : "-"}</TableCell>
                            <TableCell>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(participant.status)}`}>
                                {participant.status}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                {activeTab === "registered" && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => handleApproval(participant.id, 'approve')}
                                      className="bg-green-600 hover:bg-green-700"
                                    >
                                      <UserCheck size={14} className="mr-1" />
                                      Approve
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="destructive"
                                      onClick={() => handleApproval(participant.id, 'reject')}
                                    >
                                      <UserX size={14} className="mr-1" />
                                      Reject
                                    </Button>
                                  </>
                                )}
                                <ActionMenu
                                  onView={() => viewParticipant(participant)}
                                  onEdit={() => openEditForm(participant)}
                                  onArchive={() => {
                                    setArchivingId(participant.id)
                                    setIsArchiveOpen(true)
                                  }}
                                />
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>
              )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
      <ArchiveDialog
        isOpen={isArchiveOpen}
        onClose={() => setIsArchiveOpen(false)}
        onConfirm={handleArchive}
        title="Archive Participant"
        description="Are you sure you want to archive this participant? You can restore it later from the Archive section."
      />
      {/* Create/Edit Participant Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-bold mb-2">{formMode === "create" ? "Add Participant" : "Edit Participant"}</h2>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Full Name</label>
              <input className="w-full border rounded px-3 py-2" value={formData.fullName || ""} onChange={e => handleFormChange("fullName", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Email</label>
              <input className="w-full border rounded px-3 py-2" type="email" value={formData.email || ""} onChange={e => handleFormChange("email", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Contact</label>
              <input className="w-full border rounded px-3 py-2" value={formData.contact || ""} onChange={e => handleFormChange("contact", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Event</label>
              <select
                className="w-full border rounded px-3 py-2"
                value={formData.eventId || ""}
                onChange={e => handleFormChange("eventId", e.target.value)}
                required
              >
                <option value="" disabled>Select event</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>{event.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Status</label>
              <select className="w-full border rounded px-3 py-2" value={formData.status || "PendingApproval"} onChange={e => handleFormChange("status", e.target.value)}>
                <option value="PendingApproval">Pending Approval</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Attended">Attended</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" className="gap-2 flex-1">
                <Save size={16} />
                {formMode === "create" ? "Add" : "Save"}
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

export default ParticipantsPage
