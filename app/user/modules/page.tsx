"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Users, CheckCircle, Clock } from "lucide-react"

interface ModuleStats {
    totalModules: number
    enrolledModules: number
    completedModules: number
    inProgressModules: number
}

export default function UserModules() {
    const [stats, setStats] = useState<ModuleStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        // Fetch user data and module stats
        fetchUserData()
        fetchModuleStats()
    }, [])

    const fetchUserData = async () => {
        try {
            const response = await fetch("/api/profile")
            if (response.ok) {
                const data = await response.json()
                if (data.success && data.user) {
                    setUser(data.user)
                }
            }
        } catch (error) {
            console.error("Failed to fetch user data:", error)
        }
    }

    const fetchModuleStats = async () => {
        try {
            // For now, using mock data since module API might not exist
            // In a real implementation, this would fetch from /api/user/modules
            setStats({
                totalModules: 12,
                enrolledModules: 8,
                completedModules: 5,
                inProgressModules: 3
            })
        } catch (error) {
            console.error("Failed to fetch module stats:", error)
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
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">
                    My Modules
                </h1>
                <p className="text-gray-600 mt-2">
                    Track your learning progress and enrolled courses.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Modules</CardTitle>
                        <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.totalModules || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Available courses
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Enrolled</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.enrolledModules || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Active enrollments
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Completed</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.completedModules || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Finished courses
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">In Progress</CardTitle>
                        <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{stats?.inProgressModules || 0}</div>
                        <p className="text-xs text-muted-foreground">
                            Ongoing learning
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                    <CardDescription>
                        Manage your learning modules
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                        <div>
                            <h3 className="font-medium">Browse Modules</h3>
                            <p className="text-sm text-gray-600">Explore available courses</p>
                        </div>
                        <Badge variant="secondary">Browse</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                        <div>
                            <h3 className="font-medium">My Enrollments</h3>
                            <p className="text-sm text-gray-600">View enrolled courses</p>
                        </div>
                        <Badge variant="secondary">View</Badge>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer">
                        <div>
                            <h3 className="font-medium">Certificates</h3>
                            <p className="text-sm text-gray-600">Download completed certificates</p>
                        </div>
                        <Badge variant="secondary">Download</Badge>
                    </div>
                </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
                <CardHeader>
                    <CardTitle>Recent Module Activity</CardTitle>
                    <CardDescription>
                        Your latest learning activities
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex items-center space-x-4">
                            <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                            <div className="flex-1">
                                <p className="text-sm font-medium">Welcome to the Learning Platform!</p>
                                <p className="text-xs text-gray-600">Module system activated</p>
                            </div>
                        </div>

                        {stats?.enrolledModules === 0 && (
                            <div className="flex items-center space-x-4">
                                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">Ready to start learning</p>
                                    <p className="text-xs text-gray-600">Browse available modules to get started</p>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
