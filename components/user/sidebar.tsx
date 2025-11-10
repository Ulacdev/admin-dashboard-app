"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Calendar,
  User,
  Clock,
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/user/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "My Events",
    href: "/user/events",
    icon: Calendar,
  },

  {
    name: "Profile",
    href: "/user/profile",
    icon: User,
  },
]

export default function UserSidebar() {
  const pathname = usePathname()

  return (
    <aside className="bg-gradient-to-b from-blue-400 via-purple-400 to-pink-500 text-black border-r-4 border-black flex flex-col w-64 shadow-2xl"
      style={{
        backgroundImage: `
          radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(255,255,255,0.2) 0%, transparent 50%),
          radial-gradient(circle at 40% 40%, rgba(255,255,255,0.1) 0%, transparent 50%)
        `
      }}
    >
      {/* Comic Book Header */}
      <div className="p-6 border-b-4 border-black bg-white">
        <div className="text-center">
          <div className="text-4xl mb-2 animate-bounce">🎭</div>
          <h1 className="text-xl font-black text-black">EVENT MIS</h1>
          <p className="text-sm font-bold text-gray-700">PARTICIPANT PORTAL!</p>
        </div>
      </div>

      {/* Comic Book Navigation */}
      <nav className="flex-1 p-4 space-y-3 overflow-y-auto">
        {navigation.map((item, index) => {
          const isActive = pathname === item.href
          const colors = [
            'bg-blue-500 hover:bg-blue-600',
            'bg-purple-500 hover:bg-purple-600',
            'bg-pink-500 hover:bg-pink-600',
            'bg-indigo-500 hover:bg-indigo-600',
            'bg-cyan-500 hover:bg-cyan-600'
          ]
          const bgColor = colors[index % colors.length]

          return (
            <Link key={item.href} href={item.href}>
              <div className={`w-full p-3 rounded-xl border-2 border-black font-black text-white uppercase transition-all duration-200 transform hover:scale-105 hover:rotate-1 shadow-lg ${
                isActive
                  ? 'bg-black text-white border-white'
                  : `${bgColor} hover:shadow-xl`
              }`}>
                <div className="flex items-center gap-3">
                  <item.icon size={24} className="text-white" />
                  <span className="text-sm">{item.name}</span>
                </div>
              </div>
            </Link>
          )
        })}
      </nav>

      {/* Comic Book Footer */}
      <div className="p-4 border-t-4 border-black bg-black">
        <div className="text-center text-white font-black text-xs uppercase">
          🎭 PARTICIPANT PORTAL 🎭
        </div>
      </div>
    </aside>
  )
}
