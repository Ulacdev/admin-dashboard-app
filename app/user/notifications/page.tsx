"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
    Bell,
    CheckCircle,
    Clock,
    AlertCircle,
    Info,
    RefreshCw,
    Trash2
} from "lucide-react"

interface Notification {
    id: string
    title: string
    message: string
    type: 'info' | 'success' | 'warning' | 'error'
    read: boolean
    createdAt: string
}

export default function UserNotifications() {
    const { data: session, status } = useSession()
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [activeTab, setActiveTab] = useState("all")

    useEffect(() => {
        if (status === "loading") return

        if (!session || session.user.role !== "participant") {
            redirect("/login")
            return
        }

        fetchNotifications()
    }, [session, status])

    const fetchNotifications = async () => {
        try {
            const response = await fetch("/api/notifications")
            const data = await response.json()

            if (response.ok) {
                setNotifications(data.data || [])
            }
        } catch (error) {
            console.error("Failed to fetch notifications:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleRefresh = async () => {
        setRefreshing(true)
        await fetchNotifications()
        setRefreshing(false)
    }

    const markAsRead = async (id: string) => {
        try {
            const response = await fetch(`/api/notifications/${id}/read`, {
                method: "PUT"
            })

            if (response.ok) {
                setNotifications(prev =>
                    prev.map(notif =>
                        notif.id === id ? { ...notif, read: true } : notif
                    )
                )
            }
        } catch (error) {
            console.error("Failed to mark notification as read:", error)
        }
    }

    const markAllAsRead = async () => {
        try {
            const response = await fetch("/api/notifications/mark-all-read", {
                method: "PUT"
            })

            if (response.ok) {
                setNotifications(prev =>
                    prev.map(notif => ({ ...notif, read: true }))
                )
            }
        } catch (error) {
            console.error("Failed to mark all notifications as read:", error)
        }
    }

    const deleteNotification = async (id: string) => {
        try {
            const response = await fetch(`/api/notifications/${id}`, {
                method: "DELETE"
            })

            if (response.ok) {
                setNotifications(prev => prev.filter(notif => notif.id !== id))
            }
        } catch (error) {
            console.error("Failed to delete notification:", error)
        }
    }

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="h-5 w-5 text-green-600" />
            case 'warning':
                return <AlertCircle className="h-5 w-5 text-yellow-600" />
            case 'error':
                return <AlertCircle className="h-5 w-5 text-red-600" />
            default:
                return <Info className="h-5 w-5 text-blue-600" />
        }
    }

    const getNotificationBadge = (type: string) => {
        switch (type) {
            case 'success':
                return <Badge variant="default" className="bg-green-100 text-green-800">Success</Badge>
            case 'warning':
                return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Warning</Badge>
            case 'error':
                return <Badge variant="destructive">Error</Badge>
            default:
                return <Badge variant="outline">Info</Badge>
        }
    }

    const filteredNotifications = notifications.filter(notif => {
        if (activeTab === "all") return true
        if (activeTab === "unread") return !notif.read
        if (activeTab === "read") return notif.read
        return true
    })

    const unreadCount = notifications.filter(n => !n.read).length

    if (status === "loading" || loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    if (!session || session.user.role !== "participant") {
        return null
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Notifications</h1>
                    <p className="text-muted-foreground mt-2">
                        Stay updated with event announcements and system messages.
                    </p>
                </div>
                <Button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    variant="outline"
                    size="sm"
                >
                    <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                    Refresh
                </Button>
            </div>

            {/* Notification Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Notifications</CardTitle>
                        <Bell className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{notifications.length}</div>
                        <p className="text-xs text-muted-foreground">
                            All notifications
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Unread</CardTitle>
                        <Clock className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{unreadCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Need attention
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Read</CardTitle>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{notifications.length - unreadCount}</div>
                        <p className="text-xs text-muted-foreground">
                            Already viewed
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Notifications List */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>Messages</CardTitle>
                            <CardDescription>
                                Your notifications and announcements
                            </CardDescription>
                        </div>
                        {unreadCount > 0 && (
                            <Button onClick={markAllAsRead} size="sm" variant="outline">
                                Mark All as Read
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList>
                            <TabsTrigger value="all">All ({notifications.length})</TabsTrigger>
                            <TabsTrigger value="unread">Unread ({unreadCount})</TabsTrigger>
                            <TabsTrigger value="read">Read ({notifications.length - unreadCount})</TabsTrigger>
                        </TabsList>

                        <TabsContent value={activeTab} className="space-y-4">
                            {filteredNotifications.length === 0 ? (
                                <div className="text-center py-12">
                                    <Bell className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                                    <p className="text-gray-600">
                                        {activeTab === "all"
                                            ? "You don't have any notifications yet."
                                            : `You don't have any ${activeTab} notifications.`}
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {filteredNotifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`p-4 border rounded-lg ${!notification.read ? 'bg-blue-50 border-blue-200' : 'bg-white'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between">
                                                <div className="flex items-start space-x-3 flex-1">
                                                    {getNotificationIcon(notification.type)}
                                                    <div className="flex-1">
                                                        <div className="flex items-center space-x-2 mb-1">
                                                            <h4 className="font-medium text-gray-900">
                                                                {notification.title}
                                                            </h4>
                                                            {getNotificationBadge(notification.type)}
                                                            {!notification.read && (
                                                                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                                            )}
                                                        </div>
                                                        <p className="text-gray-600 text-sm mb-2">
                                                            {notification.message}
                                                        </p>
                                                        <p className="text-xs text-gray-500">
                                                            {new Date(notification.createdAt).toLocaleString()}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center space-x-2">
                                                    {!notification.read && (
                                                        <Button
                                                            onClick={() => markAsRead(notification.id)}
                                                            size="sm"
                                                            variant="outline"
                                                        >
                                                            Mark as Read
                                                        </Button>
                                                    )}
                                                    <Button
                                                        onClick={() => deleteNotification(notification.id)}
                                                        size="sm"
                                                        variant="outline"
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    )
}
