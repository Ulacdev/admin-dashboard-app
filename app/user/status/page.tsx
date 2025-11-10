"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
    CheckCircle,
    Clock,
    XCircle,
    User,
    Mail,
    Phone,
    Building,
    Calendar,
    RefreshCw
} from "lucide-react"

interface ProfileData {
    id: string
    fullName: string
    email: string
    contact: string
    institution: string
    status: string
    createdAt: string
}

export default function UserStatus() {
    const { data: session, status } = useSession()
    const [profile, setProfile] = useState<ProfileData | null>(null)
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)

    useEffect(() => {
        if (status === "loading") return

        if (!session || session.user.role !== "participant") {
            redirect("/login")
            return
        }

        fetchProfile()
    }, [session, status])

    const fetchProfile = async () => {
        try {
            const response = await fetch("/api/profile")
            const data = await response.json()

            if (response.ok) {
                setProfile(data.data)
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleRefresh = async () => {
        setRefreshing(true)
        await fetchProfile()
        setRefreshing(false)
    }

    const getStatusInfo = (status: string) => {
        switch (status) {
            case "Registered":
                return {
                    icon: CheckCircle,
                    color: "text-green-600",
                    bgColor: "bg-green-100",
                    title: "Account Approved",
                    description: "Your account has been approved and you have full access to all features.",
                    badge: <Badge variant="default" className="bg-green-100 text-green-800">Active</Badge>
                }
            case "PendingApproval":
                return {
                    icon: Clock,
                    color: "text-yellow-600",
                    bgColor: "bg-yellow-100",
                    title: "Pending Approval",
                    description: "Your registration is being reviewed by the administrator. Please wait for approval.",
                    badge: <Badge variant="secondary">Pending Approval</Badge>
                }
            case "Rejected":
                return {
                    icon: XCircle,
                    color: "text-red-600",
                    bgColor: "bg-red-100",
                    title: "Account Rejected",
                    description: "Your registration has been rejected. Please contact the administrator for more information.",
                    badge: <Badge variant="destructive">Rejected</Badge>
                }
            default:
                return {
                    icon: Clock,
                    color: "text-gray-600",
                    bgColor: "bg-gray-100",
                    title: "Unknown Status",
                    description: "Your account status is unknown. Please contact support.",
                    badge: <Badge variant="outline">{status}</Badge>
                }
        }
    }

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

    if (!profile) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Account Status</h1>
                    <p className="text-gray-600 mt-2">
                        Unable to load your account information.
                    </p>
                </div>
                <Alert>
                    <AlertDescription>
                        Failed to load profile data. Please try refreshing the page.
                    </AlertDescription>
                </Alert>
            </div>
        )
    }

    const statusInfo = getStatusInfo(profile.status)
    const StatusIcon = statusInfo.icon

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Account Status</h1>
                    <p className="text-muted-foreground mt-2">
                        Check your registration approval status and account details.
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

            {/* Status Overview */}
            <Card>
                <CardHeader>
                    <div className="flex items-center space-x-4">
                        <div className={`p-3 rounded-full ${statusInfo.bgColor}`}>
                            <StatusIcon className={`h-8 w-8 ${statusInfo.color}`} />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center space-x-3">
                                <CardTitle className="text-xl">{statusInfo.title}</CardTitle>
                                {statusInfo.badge}
                            </div>
                            <CardDescription className="mt-1">
                                {statusInfo.description}
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
            </Card>

            {/* Account Details */}
            <Card>
                <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>
                        Your registration details and account information
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <User className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="font-medium">{profile.fullName}</p>
                                    <p className="text-sm text-gray-600">Full Name</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <Mail className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="font-medium">{profile.email}</p>
                                    <p className="text-sm text-gray-600">Email Address</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <Phone className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="font-medium">{profile.contact || "Not provided"}</p>
                                    <p className="text-sm text-gray-600">Contact Number</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center space-x-3">
                                <Building className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="font-medium">{profile.institution || "Not provided"}</p>
                                    <p className="text-sm text-gray-600">Institution</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <Calendar className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="font-medium">
                                        {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "Unknown"}
                                    </p>
                                    <p className="text-sm text-gray-600">Registration Date</p>
                                </div>
                            </div>

                            <div className="flex items-center space-x-3">
                                <CheckCircle className="h-5 w-5 text-gray-400" />
                                <div>
                                    <p className="font-medium">{profile.status}</p>
                                    <p className="text-sm text-gray-600">Account Status</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Next Steps */}
            <Card>
                <CardHeader>
                    <CardTitle>Next Steps</CardTitle>
                    <CardDescription>
                        What you can do based on your current account status
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {profile.status === "Registered" && (
                        <div className="space-y-4">
                            <Alert>
                                <CheckCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Your account is active! You can now browse events, register for events, and access all participant features.
                                </AlertDescription>
                            </Alert>
                            <div className="flex space-x-4">
                                <Button variant="outline">
                                    Browse Events
                                </Button>
                                <Button variant="outline">
                                    Update Profile
                                </Button>
                            </div>
                        </div>
                    )}

                    {profile.status === "PendingApproval" && (
                        <div className="space-y-4">
                            <Alert>
                                <Clock className="h-4 w-4" />
                                <AlertDescription>
                                    Your registration is under review. You will receive a notification once your account is approved.
                                    In the meantime, you can update your profile information if needed.
                                </AlertDescription>
                            </Alert>
                            <div className="flex space-x-4">
                                <Button variant="outline">
                                    Update Profile
                                </Button>
                                <Button variant="outline">
                                    Contact Support
                                </Button>
                            </div>
                        </div>
                    )}

                    {profile.status === "Rejected" && (
                        <div className="space-y-4">
                            <Alert>
                                <XCircle className="h-4 w-4" />
                                <AlertDescription>
                                    Your registration was not approved. Please contact the administrator for more information about the rejection.
                                </AlertDescription>
                            </Alert>
                            <div className="flex space-x-4">
                                <Button variant="outline">
                                    Contact Administrator
                                </Button>
                                <Button variant="outline">
                                    Update Profile
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
