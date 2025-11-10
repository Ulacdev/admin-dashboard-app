"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Plus, Calendar, MapPin, Users, Clock, Edit2, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { CreateEventModal } from "@/components/admin/create-event-modal"
import { ArchiveDialog } from "@/components/admin/archive-dialog"
import { ActionMenu } from "@/components/ui/action-menu"
import { Breadcrumb } from "@/components/admin/breadcrumb"

interface Event {
  id: string
  name: string
  date: string
  time: string
  location: string
  attendees: number
  status: "Upcoming" | "Ongoing" | "Completed"
  image?: string | File
  createdAt: string
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [archivingEventId, setArchivingEventId] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchEvents()
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const handleResize = () => {
    setIsMobile(window.innerWidth < 768)
  }

  const fetchEvents = async () => {
    try {
      setIsLoading(true)
      setError(null)
      const response = await fetch("/api/events")
      if (!response.ok) throw new Error("Failed to fetch events")
      const result = await response.json()
      setEvents(result.data || result)
    } catch (error) {
      console.error("Failed to fetch events:", error)
      setError("Failed to load events")
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddEvent = async (eventData: Event) => {
    try {
      setError(null)
      // Since the modal now handles the API call, we just need to update the local state
      if (editingEvent) {
        setEvents(events.map((e) => (e.id === eventData.id ? eventData : e)))
      } else {
        setEvents([eventData, ...events])
      }
      setIsModalOpen(false)
      setEditingEvent(null)
    } catch (error) {
      console.error("Failed to save event:", error)
      setError("Failed to save event")
    }
  }

  const handleArchiveEvent = async () => {
    if (!archivingEventId) return
    try {
      setError(null)
      const event = events.find((e) => e.id === archivingEventId)
      const payload = {
        type: 'event',
        name: event?.name || 'Untitled Event',
        email: undefined,
        details: {
          id: event?.id,
          date: event?.date,
          time: event?.time,
          location: event?.location,
          attendees: event?.attendees,
          status: event?.status,
          createdAt: event?.createdAt,
        },
        archivedBy: 'admin',
      }

      const response = await fetch(`/api/events/${archivingEventId}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      const body = await (async () => { try { return await response.json() } catch { return null } })()
      if (!response.ok || !body?.success) {
        const errMsg = body?.error || body?.message || `Status ${response.status}`
        throw new Error(`Failed to archive event: ${errMsg}`)
      }

      setEvents(events.filter((e) => e.id !== archivingEventId))
      setIsArchiveOpen(false)
      setArchivingEventId(null)
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Event archived', variant: 'success' } })) } catch (e) { }
    } catch (error) {
      console.error("Failed to archive event:", error)
      const msg = error instanceof Error ? error.message : String(error)
      setError(msg)
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: msg || 'Failed to archive event', variant: 'error' } })) } catch (e) { }
    }
  }

  const openEditModal = (event: Event) => {
    setEditingEvent(event)
    setIsModalOpen(true)
  }

  const viewEvent = (event: Event) => {
    // Implement view functionality
    // This could navigate to a detailed view
    router.push(`/admin/events/${event.id}`)
  }

  const openArchiveDialog = (eventId: string) => {
    setArchivingEventId(eventId)
    setIsArchiveOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingEvent(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Upcoming":
        return "bg-blue-100 text-blue-800"
      case "Ongoing":
        return "bg-green-100 text-green-800"
      case "Completed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (isLoading) {
    return <div className="text-center py-12">Loading events...</div>
  }

  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-4xl mb-4 animate-bounce">🎪</div>
            <h1 className="text-3xl font-black text-black mb-2">EVENTS MANAGEMENT!</h1>
            <p className="text-lg font-bold text-gray-700">CREATE AND MANAGE ALL YOUR EVENTS!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      {error && (
        <div className="bg-red-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform -rotate-1">
            <div className="text-lg font-black text-red-700">{error}</div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="bg-yellow-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform -rotate-1">
            <h2 className="text-xl font-black text-black">EVENT DASHBOARD!</h2>
            <p className="text-sm font-bold text-gray-700">Manage all your amazing events</p>
          </div>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-green-500 hover:bg-green-600 border-4 border-black rounded-2xl px-6 py-3 font-black text-white text-lg uppercase transition-all duration-200 transform hover:scale-105 hover:-rotate-1 shadow-lg"
        >
          ➕ CREATE EVENT!
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-red-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform -rotate-1 text-center">
            <div className="text-2xl mb-2">📅</div>
            <div className="text-xl font-black text-black">{events.length}</div>
            <div className="text-sm font-bold text-gray-700">TOTAL EVENTS!</div>
            <div className="text-xs text-gray-600">All time</div>
          </div>
        </div>

        <div className="bg-blue-100 border-4 border-black rounded-2xl p-4 transform -rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform rotate-1 text-center">
            <div className="text-2xl mb-2">⏰</div>
            <div className="text-xl font-black text-black">{events.filter((e) => e.status === "Upcoming").length}</div>
            <div className="text-sm font-bold text-gray-700">UPCOMING!</div>
            <div className="text-xs text-gray-600">Next 30 days</div>
          </div>
        </div>

        <div className="bg-green-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform -rotate-1 text-center">
            <div className="text-2xl mb-2">👥</div>
            <div className="text-xl font-black text-black">
              {(events.reduce((sum, e) => sum + e.attendees, 0) / 1000).toFixed(1)}k
            </div>
            <div className="text-sm font-bold text-gray-700">ATTENDEES!</div>
            <div className="text-xs text-gray-600">Total</div>
          </div>
        </div>

        <div className="bg-purple-100 border-4 border-black rounded-2xl p-4 transform -rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform rotate-1 text-center">
            <div className="text-2xl mb-2">📍</div>
            <div className="text-xl font-black text-black">{new Set(events.map((e) => e.location)).size}</div>
            <div className="text-sm font-bold text-gray-700">LOCATIONS!</div>
            <div className="text-xs text-gray-600">Venues</div>
          </div>
        </div>
      </div>

      <div className="bg-cyan-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">🎪</div>
            <h3 className="text-2xl font-black text-black">ALL EVENTS!</h3>
            <p className="text-lg font-bold text-gray-700">Manage and track all your events</p>
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-4">
          {isMobile ? (
            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{event.name}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{event.location}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${getStatusColor(event.status)}`}
                    >
                      {event.status}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Date & Time</p>
                      <p className="font-medium">
                        {event.date} {event.time}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Attendees</p>
                      <p className="font-medium">{event.attendees}</p>
                    </div>
                  </div>
                  <div className="flex justify-end pt-2">
                    <ActionMenu
                      onView={() => viewEvent(event)}
                      onEdit={() => openEditModal(event)}
                      onArchive={() => openArchiveDialog(event.id)}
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
                    <TableHead>Event Name</TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Attendees</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{event.name}</TableCell>
                      <TableCell>
                        {event.image && typeof event.image === 'string' ? (
                          <img
                            src={event.image.startsWith('http') ? event.image : `/${event.image}`}
                            alt={event.name}
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-500">
                            No Image
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>{event.date}</div>
                          <div className="text-xs text-muted-foreground">{event.time}</div>
                        </div>
                      </TableCell>
                      <TableCell>{event.location}</TableCell>
                      <TableCell>{event.attendees.toLocaleString()}</TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                          {event.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <ActionMenu
                          onView={() => viewEvent(event)}
                          onEdit={() => openEditModal(event)}
                          onArchive={() => openArchiveDialog(event.id)}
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

      <CreateEventModal isOpen={isModalOpen} onClose={closeModal} onAdd={handleAddEvent} editingEvent={editingEvent} />
      <ArchiveDialog
        isOpen={isArchiveOpen}
        onClose={() => setIsArchiveOpen(false)}
        onConfirm={handleArchiveEvent}
        title="Archive Event"
        description="Are you sure you want to archive this event? You can restore it later from the Archive section."
      />
    </div>
  )
}
