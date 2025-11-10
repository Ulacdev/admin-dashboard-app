"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Sidebar } from "@/components/admin/sidebar"
import { Header } from "@/components/admin/header"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    // Check authentication
    const auth = document.cookie.includes("admin_session=") || document.cookie.includes("user_session=")
    if (!auth) {
      router.push("/")
      return
    }
    setIsAuthenticated(true)

    // Handle responsive behavior with JavaScript
    const handleResize = () => {
      const width = window.innerWidth
      setIsMobile(width < 768)
      if (width < 768) {
        setIsSidebarOpen(false)
      } else {
        setIsSidebarOpen(true)
      }
    }

    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [router])

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500 relative overflow-hidden">
      {/* Comic Background Elements */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 border-8 border-black rounded-full bg-yellow-400 transform rotate-12 animate-pulse"></div>
        <div className="absolute top-20 right-20 w-24 h-24 border-8 border-black rounded-full bg-orange-400 transform -rotate-12 animate-bounce"></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 border-8 border-black rounded-full bg-red-400 transform rotate-45"></div>
        <div className="absolute bottom-10 right-10 w-28 h-28 border-8 border-black rounded-full bg-pink-400 transform -rotate-45"></div>
        {/* Comic dots pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle, #000 2px, transparent 2px)',
          backgroundSize: '30px 30px'
        }}></div>
      </div>

      <div className="relative z-10 flex w-full h-screen">
        <Sidebar isOpen={isSidebarOpen} isMobile={isMobile} onToggle={() => setIsSidebarOpen(!isSidebarOpen)} />

        {/* Main content area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white/90 backdrop-blur-sm border-l-8 border-black">
          <Header isSidebarOpen={isSidebarOpen} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
          <main className="flex-1 overflow-auto p-6 md:p-8 bg-gradient-to-br from-white to-gray-50">
            {/* Comic book border around content */}
            <div className="min-h-full border-8 border-black rounded-3xl bg-white shadow-2xl p-6 relative">
              {/* POW! effect */}
              <div className="absolute -top-6 -right-6 text-6xl font-black text-red-600 transform rotate-12 opacity-20 pointer-events-none">
                POW!
              </div>
              {/* BAM! effect */}
              <div className="absolute -bottom-4 -left-4 text-5xl font-black text-blue-600 transform -rotate-12 opacity-20 pointer-events-none">
                BAM!
              </div>
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
