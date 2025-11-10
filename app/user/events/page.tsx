"use client"

import { useEffect, useState } from "react"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar, MapPin, Users, Clock, AlertCircle, CheckCircle, XCircle } from "lucide-react"

interface Event {
  id: string
  name: string
  description: string
  date: string
  time: string
  location: string
  capacity: number
  registrationStatus: string
  registrationDate: string
}

export default function UserEvents() {
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("all")
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check for user_session or admin_session cookie
    const hasUserSession = document.cookie.includes("user_session=")
    const hasAdminSession = document.cookie.includes("admin_session=")
    if (!hasUserSession && !hasAdminSession) {
      redirect("/login")
      return
    }

    setIsAuthenticated(true)
    fetchEvents()
  }, [])

  const fetchEvents = async (filter = "all") => {
    try {
      const response = await fetch(`/api/user/events?filter=${filter}`)
      const data = await response.json()

      if (response.ok) {
        setEvents(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch events:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    fetchEvents(value)
  }

  const handleRegister = async (eventId: string) => {
    try {
      const response = await fetch(`/api/events/${eventId}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (response.ok) {
        // Refresh events to show updated registration status
        fetchEvents(activeTab)
        alert('Successfully registered for the event! Your registration is now pending approval.')
      } else {
        const error = await response.json()
        if (response.status === 403 && error.error.includes('pending approval')) {
          alert('Your account is pending approval. Please wait for admin approval before joining events.')
        } else {
          alert(error.error || 'Failed to register for event')
        }
      }
    } catch (error) {
      console.error('Registration error:', error)
      alert('Failed to register for event')
    }
  }

  const handleCancelRegistration = async (eventId: string) => {
    if (!confirm('Are you sure you want to cancel your registration for this event?')) {
      return
    }

    try {
      const response = await fetch(`/api/events/${eventId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (response.ok) {
        // Refresh events to show updated registration status
        fetchEvents(activeTab)
        alert('Registration cancelled successfully!')
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to cancel registration')
      }
    } catch (error) {
      console.error('Cancel registration error:', error)
      alert('Failed to cancel registration')
    }
  }

  const handleMarkComplete = async (eventId: string) => {
    try {
      const response = await fetch(`/api/events/${eventId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (response.ok) {
        // Refresh events to show updated status
        fetchEvents(activeTab)
        alert('Event marked as completed!')
      } else {
        const error = await response.json()
        alert(error.error || 'Failed to mark event as completed')
      }
    } catch (error) {
      console.error('Mark complete error:', error)
      alert('Failed to mark event as completed')
    }
  }

  const handleViewDetails = (event: Event) => {
    const statusText = event.registrationStatus === 'registered' ? 'Registered' :
                      event.registrationStatus === 'completed' ? 'Completed' :
                      event.registrationStatus === 'not_registered' ? 'Not Registered' :
                      event.registrationStatus === 'pending_approval' ? 'Pending Approval' :
                      event.registrationStatus === 'rejected' ? 'Rejected' :
                      event.registrationStatus

    alert(`Event Details:\n\nName: ${event.name}\nDescription: ${event.description}\nDate: ${formatDate(event.date)}\nTime: ${event.time}\nLocation: ${event.location}\nCapacity: ${event.capacity}\nRegistration Status: ${statusText}`)
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "registered":
        return "Registered"
      case "completed":
        return "Completed"
      case "not_registered":
        return "Not Registered"
      case "pending_approval":
        return "Pending Approval"
      case "rejected":
        return "Rejected"
      default:
        return status
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "registered":
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Registered</Badge>
      case "completed":
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800"><CheckCircle className="w-3 h-3 mr-1" />Completed</Badge>
      case "not_registered":
        return <Badge variant="outline" className="bg-gray-100 text-gray-800"><XCircle className="w-3 h-3 mr-1" />Not Registered</Badge>
      case "pending_approval":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800"><AlertCircle className="w-3 h-3 mr-1" />Pending Approval</Badge>
      case "rejected":
        return <Badge variant="destructive" className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Rejected</Badge>
      default:
        return <Badge variant="outline">Unknown</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading || !isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-5xl mb-4 animate-bounce">🎪</div>
            <h1 className="text-4xl font-black text-black mb-2">MY EVENTS!</h1>
            <p className="text-xl font-bold text-gray-700">VIEW AND MANAGE YOUR REGISTRATIONS!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      {/* Comic Book Tabs */}
      <div className="bg-yellow-100 border-6 border-black rounded-3xl p-6 shadow-2xl">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <div className="flex justify-center mb-6">
            <div className="bg-white border-4 border-black rounded-2xl p-2 flex space-x-2">
              <button
                className={`px-6 py-3 font-black text-lg uppercase rounded-xl transition-all duration-200 ${
                  activeTab === 'all'
                    ? 'bg-red-500 text-white border-2 border-black shadow-lg transform scale-105'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                onClick={() => handleTabChange('all')}
              >
                📅 ALL EVENTS!
              </button>
              <button
                className={`px-6 py-3 font-black text-lg uppercase rounded-xl transition-all duration-200 ${
                  activeTab === 'status'
                    ? 'bg-blue-500 text-white border-2 border-black shadow-lg transform scale-105'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                onClick={() => handleTabChange('status')}
              >
                📊 STATUS!
              </button>
              <button
                className={`px-6 py-3 font-black text-lg uppercase rounded-xl transition-all duration-200 ${
                  activeTab === 'completed'
                    ? 'bg-green-500 text-white border-2 border-black shadow-lg transform scale-105'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
                onClick={() => handleTabChange('completed')}
              >
                ✅ COMPLETED!
              </button>
            </div>
          </div>

        <TabsContent value={activeTab} className="space-y-4">
          {activeTab === "status" ? (
            // Status tab - shows event registration status table
            <div className="bg-blue-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
              <div className="transform -rotate-1">
                <div className="text-center mb-6">
                  <div className="text-3xl mb-2">📊</div>
                  <h3 className="text-2xl font-black text-black">EVENT REGISTRATION STATUS!</h3>
                  <p className="text-lg font-bold text-gray-700">Your event registration details and status</p>
                </div>
                <div className="bg-white border-4 border-black rounded-2xl p-4">
                  {events.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-4xl mb-4">📅</div>
                      <h3 className="text-xl font-black text-gray-700 mb-2">NO EVENT REGISTRATIONS FOUND!</h3>
                      <p className="text-lg font-bold text-gray-600">You haven't registered for any events yet.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-gray-100 border-2 border-black">
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">EVENT NAME!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">DATE!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">LOCATION!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">STATUS!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">REGISTERED!</th>
                            <th className="p-4 text-left font-black text-lg">ACTIONS!</th>
                          </tr>
                        </thead>
                        <tbody>
                          {events.map((event, index) => (
                            <tr key={event.id} className={`border-2 border-black ${index % 2 === 0 ? 'bg-yellow-50' : 'bg-white'}`}>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">{event.name}</td>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">{formatDate(event.date)}</td>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">{event.location}</td>
                              <td className="p-4 border-r-2 border-black">
                                <span className="bg-blue-200 border-2 border-black px-3 py-1 rounded-full font-black text-sm uppercase">
                                  {getStatusText(event.registrationStatus)}
                                </span>
                              </td>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">
                                {event.registrationStatus !== 'not_registered'
                                  ? formatDate(event.registrationDate)
                                  : '—'}
                              </td>
                              <td className="p-4">
                                <div className="flex gap-2">
                                  <button
                                    className="bg-green-500 hover:bg-green-600 border-2 border-black px-4 py-2 rounded-lg font-black text-white text-sm uppercase transition-transform hover:scale-105"
                                    onClick={() => handleViewDetails(event)}
                                  >
                                    👁️ VIEW!
                                  </button>
                                  {(event.registrationStatus === 'registered' || event.registrationStatus === 'pending_approval') && (
                                    <button
                                      className="bg-red-500 hover:bg-red-600 border-2 border-black px-4 py-2 rounded-lg font-black text-white text-sm uppercase transition-transform hover:scale-105"
                                      onClick={() => handleCancelRegistration(event.id)}
                                    >
                                      ❌ CANCEL!
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === "completed" ? (
            // Comic Book Completed Events Table
            <div className="bg-green-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-300">
              <div className="transform rotate-1">
                <div className="text-center mb-6">
                  <div className="text-3xl mb-2">✅</div>
                  <h3 className="text-2xl font-black text-black">COMPLETED EVENTS!</h3>
                  <p className="text-lg font-bold text-gray-700">Events you've completed</p>
                </div>
                <div className="bg-white border-4 border-black rounded-2xl p-4">
                  {events.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-4xl mb-4">🏆</div>
                      <h3 className="text-xl font-black text-gray-700 mb-2">NO COMPLETED EVENTS!</h3>
                      <p className="text-lg font-bold text-gray-600">You don't have any completed events.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="bg-gray-100 border-2 border-black">
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">EVENT NAME!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">DATE!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">LOCATION!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">STATUS!</th>
                            <th className="p-4 text-left font-black text-lg border-r-2 border-black">REGISTERED!</th>
                            <th className="p-4 text-left font-black text-lg">ACTIONS!</th>
                          </tr>
                        </thead>
                        <tbody>
                          {events.map((event, index) => (
                            <tr key={event.id} className={`border-2 border-black ${index % 2 === 0 ? 'bg-green-50' : 'bg-white'}`}>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">{event.name}</td>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">{formatDate(event.date)}</td>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">{event.location}</td>
                              <td className="p-4 border-r-2 border-black">
                                <span className="bg-green-200 border-2 border-black px-3 py-1 rounded-full font-black text-sm uppercase">
                                  {getStatusText(event.registrationStatus)}
                                </span>
                              </td>
                              <td className="p-4 font-bold text-lg border-r-2 border-black">
                                {event.registrationStatus !== 'not_registered'
                                  ? formatDate(event.registrationDate)
                                  : '—'}
                              </td>
                              <td className="p-4">
                                <div className="flex gap-2">
                                  <button
                                    className="bg-blue-500 hover:bg-blue-600 border-2 border-black px-4 py-2 rounded-lg font-black text-white text-sm uppercase transition-transform hover:scale-105"
                                    onClick={() => handleViewDetails(event)}
                                  >
                                    👁️ VIEW!
                                  </button>
                                  {(event.registrationStatus === 'registered' || event.registrationStatus === 'pending_approval') && (
                                    <button
                                      className="bg-red-500 hover:bg-red-600 border-2 border-black px-4 py-2 rounded-lg font-black text-white text-sm uppercase transition-transform hover:scale-105"
                                      onClick={() => handleCancelRegistration(event.id)}
                                    >
                                      ❌ CANCEL!
                                    </button>
                                  )}
                                  {event.registrationStatus === 'Attended' && (
                                    <button
                                      className="bg-purple-500 hover:bg-purple-600 border-2 border-black px-4 py-2 rounded-lg font-black text-white text-sm uppercase transition-transform hover:scale-105"
                                      onClick={() => handleMarkComplete(event.id)}
                                    >
                                      ✅ COMPLETE!
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            // Comic Book All Events Card View
            events.length === 0 ? (
              <div className="bg-red-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
                <div className="transform -rotate-1 text-center">
                  <div className="text-4xl mb-4">📅</div>
                  <h3 className="text-2xl font-black text-black mb-2">NO EVENTS FOUND!</h3>
                  <p className="text-lg font-bold text-gray-700">
                    {activeTab === "all"
                      ? "You haven't registered for any events yet."
                      : `You don't have any ${activeTab} events.`}
                  </p>
                  <button className="mt-6 bg-blue-500 hover:bg-blue-600 border-4 border-black rounded-2xl px-8 py-4 font-black text-white text-xl uppercase transition-transform hover:scale-105">
                    🎪 BROWSE EVENTS!
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {events.map((event) => (
                  <div key={event.id} className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:rotate-1 transition-transform duration-300">
                    <div className="text-center mb-4">
                      <div className="text-3xl mb-2">🎪</div>
                      <h3 className="text-xl font-black text-black mb-2">{event.name?.toUpperCase() || 'EVENT'}</h3>
                      <p className="text-sm font-bold text-gray-700 mb-4">{event.description}</p>
                      <div className="bg-blue-200 border-2 border-black px-3 py-1 rounded-full font-black text-sm uppercase inline-block">
                        {getStatusText(event.registrationStatus)}
                      </div>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center justify-center text-sm font-bold text-gray-700 bg-yellow-100 border-2 border-black rounded-xl p-3">
                        <span className="text-2xl mr-3">📅</span>
                        <span>{formatDate(event.date)} at {event.time}</span>
                      </div>

                      <div className="flex items-center justify-center text-sm font-bold text-gray-700 bg-green-100 border-2 border-black rounded-xl p-3">
                        <span className="text-2xl mr-3">📍</span>
                        <span>{event.location}</span>
                      </div>

                      <div className="flex items-center justify-center text-sm font-bold text-gray-700 bg-purple-100 border-2 border-black rounded-xl p-3">
                        <span className="text-2xl mr-3">👥</span>
                        <span>Capacity: {event.capacity}</span>
                      </div>

                      {event.registrationStatus !== 'not_registered' && (
                        <div className="flex items-center justify-center text-sm font-bold text-gray-700 bg-orange-100 border-2 border-black rounded-xl p-3">
                          <span className="text-2xl mr-3">⏰</span>
                          <span>Registered: {formatDate(event.registrationDate)}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <button
                        className="flex-1 bg-green-500 hover:bg-green-600 border-2 border-black px-4 py-3 rounded-xl font-black text-white text-sm uppercase transition-transform hover:scale-105"
                        onClick={() => handleViewDetails(event)}
                      >
                        👁️ VIEW!
                      </button>
                      {event.registrationStatus === 'not_registered' && (
                        <button
                          className="flex-1 bg-blue-500 hover:bg-blue-600 border-2 border-black px-4 py-3 rounded-xl font-black text-white text-sm uppercase transition-transform hover:scale-105"
                          onClick={() => handleRegister(event.id)}
                        >
                          🎫 REGISTER!
                        </button>
                      )}
                      {(event.registrationStatus === 'registered' || event.registrationStatus === 'pending_approval') && (
                        <button
                          className="flex-1 bg-red-500 hover:bg-red-600 border-2 border-black px-4 py-3 rounded-xl font-black text-white text-sm uppercase transition-transform hover:scale-105"
                          onClick={() => handleCancelRegistration(event.id)}
                        >
                          ❌ CANCEL!
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
