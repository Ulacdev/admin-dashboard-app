"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Save, X, User, Upload, Camera } from "lucide-react"
import { Breadcrumb } from "@/components/admin/breadcrumb"

interface UserProfile {
    id: string
    name: string
    email: string
    phone?: string
    profilePicture?: string
    role: string
    status: string
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        profilePicture: "",
        newPassword: "",
        confirmPassword: "",
    })

    const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null)
    const [profilePicturePreview, setProfilePicturePreview] = useState<string>("")

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            const res = await fetch('/api/profile')
            const data = await res.json()
            if (data.success && data.user) {
                setProfile(data.user)
                setFormData({
                    name: data.user.name || "",
                    email: data.user.email || "",
                    phone: data.user.phone || "",
                    profilePicture: data.user.profilePicture || "",
                    newPassword: "",
                    confirmPassword: "",
                })
                setProfilePicturePreview(data.user.profilePicture || "")
            } else {
                setError("Failed to load profile")
            }
        } catch (err) {
            console.error('Failed to fetch profile:', err)
            setError("Failed to load profile")
        } finally {
            setLoading(false)
        }
    }

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        setError("")
        setSuccess("")
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setProfilePictureFile(file)
            const reader = new FileReader()
            reader.onload = (e) => {
                setProfilePicturePreview(e.target?.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const validateForm = () => {
        if (!formData.name.trim()) {
            setError("Full Name is required")
            return false
        }
        if (!formData.email.trim()) {
            setError("Email Address is required")
            return false
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError("Please enter a valid email address")
            return false
        }
        if (formData.newPassword && formData.newPassword.length < 6) {
            setError("New password must be at least 6 characters")
            return false
        }
        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            setError("Passwords do not match")
            return false
        }
        return true
    }

    const handleSave = async () => {
        if (!validateForm()) return

        setSaving(true)
        setError("")
        setSuccess("")

        try {
            const formDataToSend = new FormData()
            formDataToSend.append('name', formData.name)
            formDataToSend.append('email', formData.email)
            formDataToSend.append('phone', formData.phone)

            if (profilePictureFile) {
                formDataToSend.append('profilePicture', profilePictureFile)
            } else if (formData.profilePicture) {
                formDataToSend.append('profilePictureUrl', formData.profilePicture)
            }

            if (formData.newPassword) {
                formDataToSend.append('newPassword', formData.newPassword)
            }

            const res = await fetch('/api/profile', {
                method: 'PUT',
                body: formDataToSend,
            })

            const data = await res.json()

            if (data.success) {
                setSuccess("Profile updated successfully!")
                setProfile(data.user)
                setFormData(prev => ({
                    ...prev,
                    newPassword: "",
                    confirmPassword: "",
                }))
                setProfilePictureFile(null)

                // Update localStorage
                localStorage.setItem("userEmail", data.user.email)
                localStorage.setItem("userName", data.user.name)
                if (data.user.phone) {
                    localStorage.setItem("userPhone", data.user.phone)
                }
            } else {
                setError(data.error || "Failed to update profile")
            }
        } catch (err) {
            console.error('Failed to update profile:', err)
            setError("Failed to update profile")
        } finally {
            setSaving(false)
        }
    }

    const handleCancel = () => {
        if (profile) {
            setFormData({
                name: profile.name || "",
                email: profile.email || "",
                phone: profile.phone || "",
                profilePicture: profile.profilePicture || "",
                newPassword: "",
                confirmPassword: "",
            })
            setProfilePicturePreview(profile.profilePicture || "")
            setProfilePictureFile(null)
        }
        setError("")
        setSuccess("")
    }

    if (loading) {
        return (
            <div className="space-y-6 p-4 md:p-0">
                <Breadcrumb />
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6 p-4 md:p-0">
            <Breadcrumb />
            <div>
                <h1 className="text-2xl md:text-3xl font-bold">My Account</h1>
                <p className="text-muted-foreground mt-2 text-sm md:text-base">Manage your profile and account settings</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md text-sm">
                    {success}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Profile Picture Section */}
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Camera size={20} />
                            Profile Picture
                        </CardTitle>
                        <CardDescription>Upload or update your profile picture</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex flex-col items-center space-y-4">
                            <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                                {profilePicturePreview ? (
                                    <img
                                        src={profilePicturePreview}
                                        alt="Profile"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <User size={48} className="text-gray-400" />
                                )}
                            </div>

                            <div className="space-y-2 w-full">
                                <Label htmlFor="profilePicture">Upload New Picture</Label>
                                <Input
                                    id="profilePicture"
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="text-sm"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Supported formats: JPG, PNG, GIF. Max size: 5MB
                                </p>
                            </div>

                            <div className="space-y-2 w-full">
                                <Label htmlFor="profilePictureUrl">Or Enter Image URL</Label>
                                <Input
                                    id="profilePictureUrl"
                                    type="url"
                                    value={formData.profilePicture}
                                    onChange={(e) => handleInputChange("profilePicture", e.target.value)}
                                    placeholder="https://example.com/image.jpg"
                                    className="text-sm"
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Profile Information */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User size={20} />
                            Profile Information
                        </CardTitle>
                        <CardDescription>Update your personal information</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Full Name *</Label>
                                <Input
                                    id="name"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => handleInputChange("name", e.target.value)}
                                    placeholder="Enter your full name"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => handleInputChange("email", e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">Contact Number</Label>
                            <Input
                                id="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => handleInputChange("phone", e.target.value)}
                                placeholder="+1 (555) 123-4567"
                            />
                        </div>

                        {/* Password Change Section */}
                        <div className="border-t pt-6">
                            <h3 className="text-lg font-medium mb-4">Change Password</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="newPassword">New Password</Label>
                                    <Input
                                        id="newPassword"
                                        type="password"
                                        value={formData.newPassword}
                                        onChange={(e) => handleInputChange("newPassword", e.target.value)}
                                        placeholder="Leave blank to keep current"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Minimum 6 characters
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                                    <Input
                                        id="confirmPassword"
                                        type="password"
                                        value={formData.confirmPassword}
                                        onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                                        placeholder="Confirm new password"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t">
                            <Button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex-1 sm:flex-none gap-2"
                            >
                                <Save size={18} />
                                {saving ? "Saving..." : "Save Changes"}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={handleCancel}
                                className="flex-1 sm:flex-none gap-2 bg-transparent"
                            >
                                <X size={18} />
                                Cancel
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
