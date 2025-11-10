"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Calendar, Users, CheckCircle, Clock, TrendingUp, Award, MapPin } from "lucide-react"

interface DashboardStats {
    totalEvents: number
    upcomingEvents: number
    completedEvents: number
    unreadNotifications: number
}

export default function UserDashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        // Since middleware protects this route, we can assume user is authenticated
        // Fetch user data from API instead of reading cookie directly
        fetchUserData()
        fetchDashboardStats()
    }, [])

    const fetchUserData = async () => {
        try {
            const response = await fetch("/api/profile")
            if (response.ok) {
                const data = await response.json()
                if (data.success && data.data) {
                    setUser(data.data)
                }
            }
        } catch (error) {
            console.error("Failed to fetch user data:", error)
        }
    }

    const fetchDashboardStats = async () => {
        try {
            const response = await fetch("/api/user/dashboard")
            const data = await response.json()

            if (response.ok && data.success) {
                setStats(data.data)
            } else {
                console.error("Failed to fetch dashboard stats:", data.error)
                setStats({
                    totalEvents: 0,
                    upcomingEvents: 0,
                    completedEvents: 0,
                    unreadNotifications: 0
                })
            }
        } catch (error) {
            console.error("Failed to fetch dashboard stats:", error)
            setStats({
                totalEvents: 0,
                upcomingEvents: 0,
                completedEvents: 0,
                unreadNotifications: 0
            })
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (!user) {
        return null
    }

    return (
        <div className="space-y-8">
            {/* Comic Book Welcome Header */}
            <div className="text-center relative">
                <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
                    <div className="transform -rotate-1 text-center">
                        <div className="text-5xl mb-4 animate-bounce">🎭</div>
                        <h1 className="text-4xl font-black text-black mb-2">
                            WELCOME BACK, {user?.name?.toUpperCase() || 'USER'}!
                        </h1>
                        <p className="text-xl font-bold text-gray-700">HERE'S YOUR EVENT DASHBOARD!</p>
                    </div>
                </div>
                {/* Speech bubble tail */}
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
                <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
            </div>

            {/* Comic Book Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-cyan-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:rotate-1 transition-transform duration-300">
                    <div className="text-center">
                        <div className="text-4xl mb-4">📅</div>
                        <div className="text-3xl font-black text-black mb-2">{stats?.totalEvents || 0}</div>
                        <div className="text-lg font-bold text-gray-700 uppercase">TOTAL EVENTS!</div>
                        <div className="text-sm font-medium text-gray-600 mt-2">Events you've registered for</div>
                    </div>
                </div>

                <div className="bg-orange-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:-rotate-1 transition-transform duration-300">
                    <div className="text-center">
                        <div className="text-4xl mb-4">⏰</div>
                        <div className="text-3xl font-black text-black mb-2">{stats?.upcomingEvents || 0}</div>
                        <div className="text-lg font-bold text-gray-700 uppercase">UPCOMING EVENTS!</div>
                        <div className="text-sm font-medium text-gray-600 mt-2">Events happening soon</div>
                    </div>
                </div>

                <div className="bg-green-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:rotate-1 transition-transform duration-300">
                    <div className="text-center">
                        <div className="text-4xl mb-4">✅</div>
                        <div className="text-3xl font-black text-black mb-2">{stats?.completedEvents || 0}</div>
                        <div className="text-lg font-bold text-gray-700 uppercase">COMPLETED EVENTS!</div>
                        <div className="text-sm font-medium text-gray-600 mt-2">Events you've attended</div>
                    </div>
                </div>

                <div className="bg-pink-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:-rotate-1 transition-transform duration-300">
                    <div className="text-center">
                        <div className="text-4xl mb-4">🔔</div>
                        <div className="text-3xl font-black text-black mb-2">{stats?.unreadNotifications || 0}</div>
                        <div className="text-lg font-bold text-gray-700 uppercase">NOTIFICATIONS!</div>
                        <div className="text-sm font-medium text-gray-600 mt-2">Unread notifications</div>
                    </div>
                </div>
            </div>

            {/* Comic Book Quick Actions and Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-indigo-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
                    <div className="transform -rotate-1">
                        <div className="text-center mb-6">
                            <div className="text-3xl mb-2">⚡</div>
                            <h3 className="text-2xl font-black text-black">QUICK ACTIONS!</h3>
                            <p className="text-lg font-bold text-gray-700">Common tasks you might want to perform</p>
                        </div>
                        <div className="space-y-4">
                            <div className="bg-white border-4 border-black rounded-2xl p-4 hover:scale-105 transition-transform cursor-pointer">
                                <a href="/user/events" className="block">
                                    <div className="flex items-center space-x-3">
                                        <div className="text-3xl">📅</div>
                                        <div className="text-left">
                                            <div className="text-lg font-black text-black">BROWSE EVENTS!</div>
                                            <div className="text-sm font-bold text-gray-700">Find and register for new events</div>
                                        </div>
                                    </div>
                                </a>
                            </div>

                            <div className="bg-white border-4 border-black rounded-2xl p-4 hover:scale-105 transition-transform cursor-pointer">
                                <a href="/user/events" className="block">
                                    <div className="flex items-center space-x-3">
                                        <div className="text-3xl">✅</div>
                                        <div className="text-left">
                                            <div className="text-lg font-black text-black">MY EVENTS!</div>
                                            <div className="text-sm font-bold text-gray-700">View your registered events</div>
                                        </div>
                                    </div>
                                </a>
                            </div>

                            <div className="bg-white border-4 border-black rounded-2xl p-4 hover:scale-105 transition-transform cursor-pointer">
                                <a href="/user/profile" className="block">
                                    <div className="flex items-center space-x-3">
                                        <div className="text-3xl">👤</div>
                                        <div className="text-left">
                                            <div className="text-lg font-black text-black">PROFILE SETTINGS!</div>
                                            <div className="text-sm font-bold text-gray-700">Update your information</div>
                                        </div>
                                    </div>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 bg-purple-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-300">
                    <div className="transform rotate-1">
                        <div className="text-center mb-6">
                            <div className="text-3xl mb-2">📈</div>
                            <h3 className="text-2xl font-black text-black">EVENT PARTICIPATION OVERVIEW!</h3>
                            <p className="text-lg font-bold text-gray-700">Your engagement with events and achievements</p>
                        </div>

                        {/* Progress Overview */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-blue-100 border-4 border-black rounded-2xl p-6 text-center transform hover:rotate-2 transition-transform">
                                <div className="text-4xl mb-3">🏆</div>
                                <div className="text-3xl font-black text-black mb-2">{stats?.totalEvents || 0}</div>
                                <div className="text-lg font-bold text-gray-700 uppercase">Total Registrations</div>
                            </div>

                            <div className="bg-green-100 border-4 border-black rounded-2xl p-6 text-center transform hover:-rotate-2 transition-transform">
                                <div className="text-4xl mb-3">🎯</div>
                                <div className="text-3xl font-black text-black mb-2">{stats?.completedEvents || 0}</div>
                                <div className="text-lg font-bold text-gray-700 uppercase">Events Completed</div>
                            </div>

                            <div className="bg-orange-100 border-4 border-black rounded-2xl p-6 text-center transform hover:rotate-2 transition-transform">
                                <div className="text-4xl mb-3">🚀</div>
                                <div className="text-3xl font-black text-black mb-2">{stats?.upcomingEvents || 0}</div>
                                <div className="text-lg font-bold text-gray-700 uppercase">Upcoming Events</div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white border-4 border-black rounded-2xl p-6">
                            <div className="text-center mb-4">
                                <div className="text-2xl mb-2">📍</div>
                                <h4 className="text-xl font-black text-black uppercase">Recent Activity!</h4>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center space-x-4 p-4 bg-cyan-100 border-2 border-black rounded-xl">
                                    <div className="text-2xl">🔵</div>
                                    <div className="flex-1">
                                        <p className="text-lg font-black text-black">Welcome to Event MIS!</p>
                                        <p className="text-sm font-bold text-gray-700">Account created successfully</p>
                                    </div>
                                </div>

                                {stats?.totalEvents === 0 && (
                                    <div className="flex items-center space-x-4 p-4 bg-green-100 border-2 border-black rounded-xl">
                                        <div className="text-2xl">🟢</div>
                                        <div className="flex-1">
                                            <p className="text-lg font-black text-black">Ready to explore events!</p>
                                            <p className="text-sm font-bold text-gray-700">Browse available events to get started</p>
                                        </div>
                                    </div>
                                )}

                                {stats && stats.totalEvents > 0 && (
                                    <div className="flex items-center space-x-4 p-4 bg-purple-100 border-2 border-black rounded-xl">
                                        <div className="text-2xl">🟣</div>
                                        <div className="flex-1">
                                            <p className="text-lg font-black text-black">Active participant!</p>
                                            <p className="text-sm font-bold text-gray-700">Keep up the great work!</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
