"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Calendar,
  Archive,
  ChevronLeft,
  FileText,
  Users,
  Briefcase,
  DollarSign,
  Settings,
  Activity,
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  isOpen: boolean
  isMobile: boolean
  onToggle: () => void
}

function LogoAndTitle() {
  const [logo, setLogo] = useState<string | null>(null)
  const [title, setTitle] = useState<string>('Event MIS')
  const [iconSize, setIconSize] = useState<number>(32)

  useEffect(() => {
    const tryLocal = () => {
      try {
        const raw = window.localStorage.getItem('app_settings')
        if (raw) {
          const parsed = JSON.parse(raw)
          setLogo(parsed.logoUrl || null)
          setTitle(parsed.systemTitle || 'Event MIS')
          // read cached icon size (client-side only)
          try {
            const s = window.localStorage.getItem('app_logo_icon_size')
            if (s) setIconSize(parseInt(s, 10) || 32)
          } catch (e) { }
          return true
        }
      } catch (e) { }
      return false
    }

    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings')
        if (res.ok) {
          const json = await res.json()
          if (json?.success && json.data) {
            setLogo(json.data.logoUrl || null)
            setTitle(json.data.systemTitle || 'Event MIS')
          }
        }
      } catch (e) { }
    }

    if (!tryLocal()) fetchSettings()

    const onStorage = (ev: StorageEvent) => {
      if (ev.key === 'app_settings' || ev.key === 'app_settings_updated') {
        try {
          const raw = window.localStorage.getItem('app_settings')
          if (raw) {
            const parsed = JSON.parse(raw)
            setLogo(parsed.logoUrl || null)
            setTitle(parsed.systemTitle || 'Event MIS')
          }
        } catch (err) { }
      }
      if (ev.key === 'app_logo_icon_size' || ev.key === 'app_logo_size_updated') {
        try {
          const s = window.localStorage.getItem('app_logo_icon_size')
          if (s) setIconSize(parseInt(s, 10) || 32)
        } catch (err) { }
      }
    }

    const onCustom = (e: any) => {
      const payload = e?.detail
      if (payload) {
        setLogo(payload.logoUrl || null)
        setTitle(payload.systemTitle || 'Event MIS')
      }
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('app_settings_updated', onCustom as EventListener)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('app_settings_updated', onCustom as EventListener)
    }
  }, [])

  return (
    <div className="flex items-center gap-3">
      {logo ? (
        <img src={logo} alt={title} style={{ width: iconSize, height: iconSize }} className="object-contain rounded border-2 border-black" />
      ) : (
        <div style={{ width: iconSize, height: iconSize }} className="rounded bg-blue-600 border-2 border-black" />
      )}
      <span className="text-xl font-black text-black">{title.toUpperCase()}</span>
    </div>
  )
}

export function Sidebar({ isOpen, isMobile, onToggle }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const menuItems = [
    { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/events", label: "Event Management", icon: Calendar },
    { href: "/admin/participants", label: "Participant Management", icon: Users },
    { href: "/admin/users", label: "User Management", icon: Briefcase },
    { href: "/admin/financial", label: "Financial Management", icon: DollarSign },
    { href: "/admin/reports", label: "Reports Management", icon: FileText },
    { href: "/admin/audit-trail", label: "Audit Trail", icon: Activity },
    { href: "/admin/archive", label: "Archive Management", icon: Archive },
    { href: "/admin/settings", label: "System Settings", icon: Settings },
  ]

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated")
    localStorage.removeItem("userEmail")
    router.push("/")
  }

  useEffect(() => {
    // nothing here yet
  }, [])

  return (
    <>
      <aside
        className={`bg-gradient-to-b from-yellow-400 via-orange-400 to-red-500 text-black border-r-4 border-black transition-all duration-300 flex flex-col shadow-2xl ${isOpen ? "w-64" : "w-0"
          } ${isMobile ? "fixed left-0 top-0 h-full z-40" : "relative"}`}
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(255,255,255,0.1) 0%, transparent 50%)
          `
        }}
      >
        {/* Comic Book Header */}
        <div className="p-6 border-b-4 border-black flex items-center justify-between bg-white">
          <div className="flex items-center gap-2">
            <div className="text-3xl animate-bounce">💥</div>
            <LogoAndTitle />
          </div>
          {isMobile && (
            <button onClick={onToggle} className="p-2 hover:bg-gray-200 border-2 border-black rounded-lg transition-transform hover:scale-110">
              <ChevronLeft size={20} className="text-black" />
            </button>
          )}
        </div>

        {/* Comic Book Navigation */}
        <nav className="flex-1 p-4 space-y-3 overflow-y-auto">
          {menuItems.map((item, index) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            const colors = [
              'bg-red-500 hover:bg-red-600',
              'bg-blue-500 hover:bg-blue-600',
              'bg-green-500 hover:bg-green-600',
              'bg-purple-500 hover:bg-purple-600',
              'bg-orange-500 hover:bg-orange-600',
              'bg-pink-500 hover:bg-pink-600',
              'bg-indigo-500 hover:bg-indigo-600',
              'bg-teal-500 hover:bg-teal-600',
              'bg-cyan-500 hover:bg-cyan-600'
            ]
            const bgColor = colors[index % colors.length]

            return (
              <Link key={item.href} href={item.href}>
                <div className={`w-full p-3 rounded-xl border-2 border-black font-black text-white uppercase transition-all duration-200 transform hover:scale-105 hover:-rotate-1 shadow-lg ${
                  isActive
                    ? 'bg-black text-white border-white'
                    : `${bgColor} hover:shadow-xl`
                }`}>
                  <div className="flex items-center gap-3">
                    <Icon size={24} className="text-white" />
                    <span className="text-sm">{item.label}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </nav>

        {/* Comic Book Footer */}
        <div className="p-4 border-t-4 border-black bg-black">
          <div className="text-center text-white font-black text-xs uppercase">
            🎪 EVENT MIS ADMIN 🎪
          </div>
        </div>
      </aside>

      {isMobile && isOpen && <div className="fixed inset-0 bg-black/50 z-30" onClick={onToggle} />}
    </>
  )
}
