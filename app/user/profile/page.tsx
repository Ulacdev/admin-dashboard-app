"use client"

import { useEffect, useState } from "react"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { User, Mail, Phone, Building, Calendar } from "lucide-react"

interface ProfileData {
    id: string
    fullName: string
    email: string
    contact: string
    institution: string
    status: string
    createdAt: string
}

export default function UserProfile() {
    const [profile, setProfile] = useState<ProfileData | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState("")
    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const [formData, setFormData] = useState({
        fullName: "",
        contact: "",
        institution: "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    })

    useEffect(() => {
        // Check for user_session cookie
        const auth = document.cookie.includes("user_session=")
        if (!auth) {
            redirect("/login")
            return
        }

        // Parse session to check role
        const userSessionCookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('user_session='))
            ?.split('=')[1]

        if (userSessionCookie) {
            try {
                const session = JSON.parse(decodeURIComponent(userSessionCookie))
                // Allow both participant and admin roles for profile access
                setIsAuthenticated(true)
                fetchProfile()
            } catch (error) {
                redirect("/login")
            }
        } else {
            redirect("/login")
        }
    }, [])

    const fetchProfile = async () => {
        try {
            const response = await fetch("/api/profile")
            const data = await response.json()

            if (response.ok) {
                setProfile(data.data)
                setFormData({
                    fullName: data.data.fullName,
                    contact: data.data.contact || "",
                    institution: data.data.institution || "",
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: ""
                })
            }
        } catch (error) {
            console.error("Failed to fetch profile:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setMessage("")

        // Validate password confirmation
        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            setMessage("New passwords do not match")
            setSaving(false)
            return
        }

        try {
            const response = await fetch("/api/profile", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    contact: formData.contact,
                    institution: formData.institution,
                    currentPassword: formData.currentPassword || undefined,
                    newPassword: formData.newPassword || undefined
                })
            })

            const data = await response.json()

            if (response.ok) {
                setMessage("Profile updated successfully!")
                setProfile(data.data)
                // Clear password fields
                setFormData(prev => ({
                    ...prev,
                    currentPassword: "",
                    newPassword: "",
                    confirmPassword: ""
                }))
            } else {
                setMessage(data.error || "Failed to update profile")
            }
        } catch (error) {
            console.error("Failed to update profile:", error)
            setMessage("An error occurred while updating your profile")
        } finally {
            setSaving(false)
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "Registered":
                return <Badge variant="default">Active</Badge>
            case "PendingApproval":
                return <Badge variant="secondary">Pending Approval</Badge>
            case "Rejected":
                return <Badge variant="destructive">Rejected</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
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
                        <div className="text-4xl mb-4 animate-bounce">👤</div>
                        <h1 className="text-3xl font-black text-black mb-2">PROFILE SETTINGS!</h1>
                        <p className="text-lg font-bold text-gray-700">MANAGE YOUR ACCOUNT INFORMATION!</p>
                    </div>
                </div>
                {/* Speech bubble tail */}
                <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
                <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
            </div>

            {message && (
                <div className="bg-yellow-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300">
                    <div className="transform -rotate-1">
                        <div className="text-lg font-black text-black">{message}</div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Profile Overview */}
                <div className="bg-blue-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
                    <div className="transform -rotate-1">
                        <div className="text-center mb-6">
                            <div className="text-3xl mb-2">📋</div>
                            <h3 className="text-2xl font-black text-black">PROFILE OVERVIEW!</h3>
                            <p className="text-lg font-bold text-gray-700">Your account information</p>
                        </div>
                        <div className="bg-white border-4 border-black rounded-2xl p-4 space-y-4">
                        <div className="flex items-center space-x-3">
                            <User className="h-5 w-5 text-gray-400" />
                            <div>
                                <p className="font-medium">{profile?.fullName}</p>
                                <p className="text-sm text-gray-600">Full Name</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <Mail className="h-5 w-5 text-gray-400" />
                            <div>
                                <p className="font-medium">{profile?.email}</p>
                                <p className="text-sm text-gray-600">Email Address</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <Phone className="h-5 w-5 text-gray-400" />
                            <div>
                                <p className="font-medium">{profile?.contact || "Not provided"}</p>
                                <p className="text-sm text-gray-600">Contact Number</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <Building className="h-5 w-5 text-gray-400" />
                            <div>
                                <p className="font-medium">{profile?.institution || "Not provided"}</p>
                                <p className="text-sm text-gray-600">Institution</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <Calendar className="h-5 w-5 text-gray-400" />
                            <div>
                                <p className="font-medium">
                                    {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : "Unknown"}
                                </p>
                                <p className="text-sm text-gray-600">Member Since</p>
                            </div>
                        </div>

                        <div className="pt-2">
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">Status:</span>
                                {profile?.status && getStatusBadge(profile.status)}
                            </div>
                        </div>

                        <div className="pt-2">
                            <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-600">Account Status:</span>
                                <Badge variant="outline">Active</Badge>
                            </div>
                        </div>
                        </div>
                    </div>
                </div>

                {/* Edit Profile Form */}
                <div className="lg:col-span-2">
                    <div className="bg-purple-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-300">
                        <div className="transform rotate-1">
                            <div className="text-center mb-6">
                                <div className="text-3xl mb-2">✏️</div>
                                <h3 className="text-2xl font-black text-black">EDIT PROFILE!</h3>
                                <p className="text-lg font-bold text-gray-700">Update your personal information</p>
                            </div>
                            <div className="bg-white border-4 border-black rounded-2xl p-6">
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="fullName">Full Name *</Label>
                                        <Input
                                            id="fullName"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="contact">Contact Number</Label>
                                        <Input
                                            id="contact"
                                            name="contact"
                                            value={formData.contact}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="institution">Institution</Label>
                                    <Input
                                        id="institution"
                                        name="institution"
                                        value={formData.institution}
                                        onChange={handleInputChange}
                                    />
                                </div>

                                <div className="border-t pt-4">
                                    <h3 className="text-lg font-medium mb-4">Change Password</h3>
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <Label htmlFor="currentPassword">Current Password</Label>
                                            <Input
                                                id="currentPassword"
                                                name="currentPassword"
                                                type="password"
                                                value={formData.currentPassword}
                                                onChange={handleInputChange}
                                            />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="newPassword">New Password</Label>
                                                <Input
                                                    id="newPassword"
                                                    name="newPassword"
                                                    type="password"
                                                    value={formData.newPassword}
                                                    onChange={handleInputChange}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                                <Input
                                                    id="confirmPassword"
                                                    name="confirmPassword"
                                                    type="password"
                                                    value={formData.confirmPassword}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-end">
                                    <Button type="submit" disabled={saving}>
                                        {saving ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
