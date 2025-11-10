"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import UserSidebar from "@/components/user/sidebar"
import UserHeader from "@/components/user/header"

export default function UserLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const router = useRouter()
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    useEffect(() => {
        // Check for user_session or admin_session cookie
        const hasUserSession = document.cookie.includes("user_session=")
        const hasAdminSession = document.cookie.includes("admin_session=")
        if (!hasUserSession && !hasAdminSession) {
            router.push("/login")
            return
        }
        setIsAuthenticated(true)
    }, [router])

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
            </div>
        )
    }

    return (
        <div className="flex h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 relative overflow-hidden">
            {/* Comic Background Elements */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-10 left-10 w-32 h-32 border-8 border-black rounded-full bg-blue-400 transform rotate-12 animate-pulse"></div>
                <div className="absolute top-20 right-20 w-24 h-24 border-8 border-black rounded-full bg-purple-400 transform -rotate-12 animate-bounce"></div>
                <div className="absolute bottom-20 left-20 w-40 h-40 border-8 border-black rounded-full bg-pink-400 transform rotate-45"></div>
                <div className="absolute bottom-10 right-10 w-28 h-28 border-8 border-black rounded-full bg-indigo-400 transform -rotate-45"></div>
                {/* Comic dots pattern */}
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle, #000 2px, transparent 2px)',
                    backgroundSize: '30px 30px'
                }}></div>
            </div>

            <div className="relative z-10 flex w-full h-screen">
                <UserSidebar />
                <div className="flex-1 flex flex-col overflow-hidden bg-white/90 backdrop-blur-sm border-l-8 border-black">
                    <UserHeader />
                    <main className="flex-1 overflow-auto p-6 md:p-8 bg-gradient-to-br from-white to-gray-50">
                        {/* Comic book border around content */}
                        <div className="min-h-full border-8 border-black rounded-3xl bg-white shadow-2xl p-6 relative">
                            {/* ZAP! effect */}
                            <div className="absolute -top-6 -right-6 text-6xl font-black text-yellow-600 transform rotate-12 opacity-20 pointer-events-none">
                                ZAP!
                            </div>
                            {/* BOOM! effect */}
                            <div className="absolute -bottom-4 -left-4 text-5xl font-black text-green-600 transform -rotate-12 opacity-20 pointer-events-none">
                                BOOM!
                            </div>
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    )
}
