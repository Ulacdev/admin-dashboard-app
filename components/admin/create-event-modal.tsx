"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"

interface Event {
  id: string
  name: string
  date: string
  time: string
  location: string
  attendees: number
  status: "Upcoming" | "Ongoing" | "Completed"
  image?: string | File
}

interface CreateEventModalProps {
  isOpen: boolean
  onClose: () => void
  // accept sync or async handlers; use `any` for flexibility so callers with different event shapes (createdAt etc.) are allowed
  onAdd: (event: any) => void | Promise<void>
  editingEvent?: Event | null
}

export function CreateEventModal({ isOpen, onClose, onAdd, editingEvent }: CreateEventModalProps) {
  const [formData, setFormData] = useState<Omit<Event, "id">>({
    name: editingEvent?.name || "",
    date: editingEvent?.date || "",
    time: editingEvent?.time || "09:00",
    location: editingEvent?.location || "",
    attendees: editingEvent?.attendees || 0,
    status: editingEvent?.status || "Upcoming",
    image: editingEvent?.image || "",
  })

  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768)
    }
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    if (editingEvent) {
      setFormData({
        name: editingEvent.name,
        date: editingEvent.date,
        time: editingEvent.time,
        location: editingEvent.location,
        attendees: editingEvent.attendees,
        status: editingEvent.status,
        image: editingEvent.image || "",
      })
    }
  }, [editingEvent])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.name && formData.date && formData.location) {
      const formDataToSend = new FormData()

      // Add all form fields
      formDataToSend.append('name', formData.name)
      formDataToSend.append('date', formData.date)
      formDataToSend.append('time', formData.time)
      formDataToSend.append('location', formData.location)
      formDataToSend.append('attendees', formData.attendees.toString())
      formDataToSend.append('status', formData.status)

      // Handle image upload
      if (formData.image instanceof File) {
        formDataToSend.append('image', formData.image)
      } else if (typeof formData.image === 'string' && formData.image) {
        formDataToSend.append('imageUrl', formData.image)
      }

      try {
        // If we're editing an existing event, call PUT /api/events
        if (editingEvent) {
          const editForm = new FormData()
          editForm.append('id', editingEvent.id)
          editForm.append('name', formData.name)
          editForm.append('date', formData.date)
          editForm.append('time', formData.time)
          editForm.append('location', formData.location)
          editForm.append('attendees', formData.attendees.toString())
          editForm.append('status', formData.status)

          // Always include image if it's a file, or if it's a string URL
          if (formData.image instanceof File) {
            editForm.append('image', formData.image)
          } else if (typeof formData.image === 'string' && formData.image) {
            editForm.append('imageUrl', formData.image)
          }

          const response = await fetch('/api/events', {
            method: 'PUT',
            body: editForm,
          })

          if (response.ok) {
            const result = await response.json()
            try {
              await onAdd(result.data)
            } catch (e) {
              console.error('onAdd handler failed:', e)
            }
            setFormData({ name: "", date: "", time: "09:00", location: "", attendees: 0, status: "Upcoming", image: "" })
            onClose()
          } else {
            console.error('Failed to update event:', response.status)
            alert('Failed to update event')
          }
        } else {
          // create new event (multipart/form-data) -- preserves file upload behavior
          const response = await fetch('/api/events', {
            method: 'POST',
            body: formDataToSend,
          })

          if (response.ok) {
            const result = await response.json()
            try {
              await onAdd(result.data)
            } catch (e) {
              console.error('onAdd handler failed:', e)
            }
            setFormData({ name: "", date: "", time: "09:00", location: "", attendees: 0, status: "Upcoming", image: "" })
            onClose()
          } else {
            console.error('Failed to create event:', response.status)
            alert('Failed to create event')
          }
        }
      } catch (error) {
        console.error('Error saving event:', error)
      }
    }
  }

  if (!isOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
      <div
        className={`fixed z-50 ${isMobile ? "inset-0 flex items-end" : "left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md mx-4"}`}
      >
        <Card className={`w-full ${isMobile ? "rounded-t-2xl" : ""} p-4 md:p-6`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold">{editingEvent ? "Edit Event" : "Create New Event"}</h2>
            <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto">
            <div>
              <label className="block text-sm font-medium mb-2">Event Name</label>
              <Input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter event name"
                required
                className="text-base"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Date</label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                  className="text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Time</label>
                <Input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                  className="text-base"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <Input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="Enter location"
                required
                className="text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Event Image</label>
              <Input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  setFormData({ ...formData, image: file || "" })
                }}
                className="text-base"
              />
              {editingEvent?.image && typeof editingEvent.image === 'string' && (
                <p className="text-xs text-gray-500 mt-1">Current image will be replaced if you select a new file</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Attendees</label>
                <Input
                  type="number"
                  value={formData.attendees}
                  onChange={(e) => setFormData({ ...formData, attendees: Number.parseInt(e.target.value) || 0 })}
                  placeholder="0"
                  min="0"
                  className="text-base"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-3 py-2 border rounded-md text-sm text-base"
                >
                  <option value="Upcoming">Upcoming</option>
                  <option value="Ongoing">Ongoing</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
                Cancel
              </Button>
              <Button type="submit" className="flex-1">
                {editingEvent ? "Update Event" : "Create Event"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </>
  )
}
