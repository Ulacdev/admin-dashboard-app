"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Breadcrumb } from "@/components/admin/breadcrumb"

interface AuditLog {
  id: string
  action: string
  entity: string
  entityId?: string
  details?: string
  user?: string
  timestamp: string
}

const ACTIONS = ["CREATE", "UPDATE", "DELETE", "RESTORE", "LOGIN"]

export default function AuditTrailPage() {
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>("all")
  const [search, setSearch] = useState("")
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    fetchLogs()
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const fetchLogs = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/reports")
      const json = await res.json()
      if (json.success && json.data?.transactions) setLogs(json.data.transactions)
    } catch (err) {
      //
    } finally {
      setLoading(false)
    }
  }

  const filteredLogs = logs.filter((log) => {
    const matchesAction = filter === "all" || log.action === filter
    const matchesSearch =
      !search ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.entity.toLowerCase().includes(search.toLowerCase()) ||
      (log.details?.toLowerCase().includes(search.toLowerCase()) ?? false) ||
      (log.user?.toLowerCase().includes(search.toLowerCase()) ?? false)
    return matchesAction && matchesSearch
  })

  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-4xl mb-4 animate-bounce">🔍</div>
            <h1 className="text-3xl font-black text-black mb-2">AUDIT TRAIL!</h1>
            <p className="text-lg font-bold text-gray-700">VIEW ALL SYSTEM AUDIT LOGS AND ACTIVITIES!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      <div className="bg-red-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">📝</div>
            <h3 className="text-2xl font-black text-black">AUDIT LOGS!</h3>
            <p className="text-lg font-bold text-gray-700">All system actions and changes</p>
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-4">
            <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
              <div className="flex-1">
                <input
                  placeholder="🔍 SEARCH LOGS..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border-4 border-black rounded-xl px-4 py-3 font-black text-lg uppercase bg-yellow-100 focus:bg-yellow-200 transition-colors"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={() => setFilter("all")}
                  className={`px-4 py-2 rounded-xl border-2 border-black font-black text-sm uppercase transition-all duration-200 transform hover:scale-105 ${
                    filter === "all" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
                  }`}
                >
                  🎯 ALL
                </button>
                {ACTIONS.map((action) => (
                  <button
                    key={action}
                    onClick={() => setFilter(action)}
                    className={`px-4 py-2 rounded-xl border-2 border-black font-black text-sm uppercase transition-all duration-200 transform hover:scale-105 ${
                      filter === action ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
                    }`}
                  >
                    {action === "CREATE" && "➕"}
                    {action === "UPDATE" && "✏️"}
                    {action === "DELETE" && "🗑️"}
                    {action === "RESTORE" && "🔄"}
                    {action === "LOGIN" && "🔐"}
                    {action}
                  </button>
                ))}
              </div>
            </div>
          {loading ? (
            <div className="text-center py-8">Loading audit logs...</div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No audit logs found</div>
          ) : isMobile ? (
            <div className="space-y-3">
              {filteredLogs.map((log) => (
                <div key={log.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-sm">{log.action}</span>
                    <span className="text-xs text-muted-foreground">{new Date(log.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="text-xs">
                    <div><span className="font-medium">Entity:</span> {log.entity}</div>
                    {log.details && <div><span className="font-medium">Details:</span> {log.details}</div>}
                    {log.user && <div><span className="font-medium">User:</span> {log.user}</div>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-4">Action</th>
                    <th className="text-left py-2 px-4">Entity</th>
                    <th className="text-left py-2 px-4">Details</th>
                    <th className="text-left py-2 px-4">User</th>
                    <th className="text-left py-2 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="border-b hover:bg-muted/50">
                      <td className="py-2 px-4 font-medium">{log.action}</td>
                      <td className="py-2 px-4">{log.entity}</td>
                      <td className="py-2 px-4">{log.details || "-"}</td>
                      <td className="py-2 px-4">{log.user || "-"}</td>
                      <td className="py-2 px-4">{new Date(log.timestamp).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  )
}
