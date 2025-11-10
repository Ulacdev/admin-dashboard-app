"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts"
import { Button } from "@/components/ui/button"
import { Breadcrumb } from "@/components/admin/breadcrumb"

interface Transaction {
  id: string
  action: string
  entity: string
  entityId: string
  details: string
  user: string
  timestamp: string
  changes: Record<string, unknown>
}

interface ReportData {
  transactions: Transaction[]
  stats: {
    totalTransactions: number
    createCount: number
    updateCount: number
    deleteCount: number
    archiveCount: number
    restoreCount: number
    loginCount: number
  }
  byAction: Record<string, Transaction[]>
  byEntity: Record<string, Transaction[]>
}

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"]

const actionColors: Record<string, string> = {
  CREATE: "#10b981",
  UPDATE: "#3b82f6",
  DELETE: "#ef4444",
  ARCHIVE: "#f59e0b",
  RESTORE: "#8b5cf6",
  LOGIN: "#06b6d4",
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<string>("all")
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch("/api/reports")
        const result = await response.json()
        if (result.success) {
          setReportData(result.data)
        }
      } catch (error) {
        console.error("Failed to fetch reports:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchReports()
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  if (loading) {
    return <div className="flex items-center justify-center h-full">Loading reports...</div>
  }

  if (!reportData) {
    return <div className="flex items-center justify-center h-full">Failed to load reports</div>
  }

  const chartData = [
    { name: "Create", value: reportData.stats.createCount },
    { name: "Update", value: reportData.stats.updateCount },
    { name: "Delete", value: reportData.stats.deleteCount },
    { name: "Archive", value: reportData.stats.archiveCount },
    { name: "Restore", value: reportData.stats.restoreCount },
    { name: "Login", value: reportData.stats.loginCount },
  ].filter((item) => item.value > 0)

  const filteredTransactions =
    filter === "all" ? reportData.transactions : reportData.transactions.filter((t) => t.action === filter)

  const handleExportCSV = () => {
    if (!reportData) return

    const headers = ["Action", "Entity", "Details", "User", "Timestamp"]
    const rows = filteredTransactions.map((t) => [
      t.action,
      t.entity,
      t.details,
      t.user,
      new Date(t.timestamp).toLocaleString(),
    ])

    const csvContent = [headers.join(","), ...rows.map((row) => row.map((cell) => `"${cell}"`).join(","))].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `reports-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-4xl mb-4 animate-bounce">📊</div>
            <h1 className="text-3xl font-black text-black mb-2">REPORTS & ANALYTICS!</h1>
            <p className="text-lg font-bold text-gray-700">VIEW ALL SYSTEM TRANSACTIONS AND ACTIVITIES!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform -rotate-1 text-center">
            <div className="text-2xl mb-2">📈</div>
            <div className="text-xl font-black text-black">{reportData.stats.totalTransactions}</div>
            <div className="text-sm font-bold text-gray-700">TOTAL TRANSACTIONS!</div>
            <div className="text-xs text-gray-600">All system activities</div>
          </div>
        </div>

        <div className="bg-green-100 border-4 border-black rounded-2xl p-4 transform -rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform rotate-1 text-center">
            <div className="text-2xl mb-2">➕</div>
            <div className="text-xl font-black text-black">{reportData.stats.createCount}</div>
            <div className="text-sm font-bold text-gray-700">EVENTS CREATED!</div>
            <div className="text-xs text-gray-600">New events added</div>
          </div>
        </div>

        <div className="bg-yellow-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform -rotate-1 text-center">
            <div className="text-2xl mb-2">📦</div>
            <div className="text-xl font-black text-black">{reportData.stats.archiveCount}</div>
            <div className="text-sm font-bold text-gray-700">EVENTS ARCHIVED!</div>
            <div className="text-xs text-gray-600">Moved to archive</div>
          </div>
        </div>

        <div className="bg-purple-100 border-4 border-black rounded-2xl p-4 transform -rotate-1 hover:rotate-0 transition-transform duration-300 shadow-lg">
          <div className="transform rotate-1 text-center">
            <div className="text-2xl mb-2">✏️</div>
            <div className="text-xl font-black text-black">{reportData.stats.updateCount}</div>
            <div className="text-sm font-bold text-gray-700">UPDATES MADE!</div>
            <div className="text-xs text-gray-600">Event modifications</div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-cyan-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform -rotate-1">
            <div className="text-center mb-6">
              <div className="text-3xl mb-2">📊</div>
              <h3 className="text-2xl font-black text-black">TRANSACTION DISTRIBUTION!</h3>
              <p className="text-lg font-bold text-gray-700">Breakdown of all system activities</p>
            </div>
            <div className="bg-white border-4 border-black rounded-2xl p-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="bg-pink-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform rotate-1">
            <div className="text-center mb-6">
              <div className="text-3xl mb-2">🥧</div>
              <h3 className="text-2xl font-black text-black">ACTIVITY BREAKDOWN!</h3>
              <p className="text-lg font-bold text-gray-700">Percentage of each transaction type</p>
            </div>
            <div className="bg-white border-4 border-black rounded-2xl p-4">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-orange-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="flex items-center justify-between mb-6">
            <div className="text-center">
              <div className="text-3xl mb-2">📋</div>
              <h3 className="text-2xl font-black text-black">ALL TRANSACTIONS!</h3>
              <p className="text-lg font-bold text-gray-700">Complete transaction history</p>
            </div>
            <button
              onClick={handleExportCSV}
              className="bg-orange-500 hover:bg-orange-600 border-4 border-black rounded-2xl px-4 py-2 font-black text-white text-sm uppercase transition-all duration-200 transform hover:scale-105 hover:-rotate-1 shadow-lg"
            >
              📥 EXPORT CSV!
            </button>
          </div>
          <div className="flex gap-2 mb-6 flex-wrap justify-center">
            <button
              onClick={() => setFilter("all")}
              className={`px-4 py-2 rounded-xl border-2 border-black font-black text-sm uppercase transition-all duration-200 transform hover:scale-105 ${
                filter === "all" ? "bg-black text-white" : "bg-white text-black hover:bg-gray-100"
              }`}
            >
              🎯 ALL
            </button>
            {Object.keys(reportData?.byAction || {}).map((action) => (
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
                {action === "ARCHIVE" && "📦"}
                {action === "RESTORE" && "🔄"}
                {action === "LOGIN" && "🔐"}
                {action}
              </button>
            ))}
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-4">
          {isMobile ? (
            <div className="space-y-3">
              {filteredTransactions.map((transaction) => (
                <div key={transaction.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-semibold text-sm">{transaction.action} — {transaction.entity}</h3>
                        <Badge style={{ backgroundColor: actionColors[transaction.action] || "#6b7280" }}>
                          {transaction.action}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{transaction.details}</p>
                      <div className="text-xs text-muted-foreground mt-2 grid grid-cols-2 gap-2">
                        <div>
                          <div className="text-muted-foreground text-[11px]">User</div>
                          <div className="font-medium text-sm">{transaction.user}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground text-[11px]">When</div>
                          <div className="font-medium text-sm">{new Date(transaction.timestamp).toLocaleString()}</div>
                        </div>
                      </div>
                    </div>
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
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b hover:bg-muted/50">
                      <td className="py-2 px-4">
                        <Badge style={{ backgroundColor: actionColors[transaction.action] || "#6b7280" }}>
                          {transaction.action}
                        </Badge>
                      </td>
                      <td className="py-2 px-4">{transaction.entity}</td>
                      <td className="py-2 px-4">{transaction.details}</td>
                      <td className="py-2 px-4 text-xs">{transaction.user}</td>
                      <td className="py-2 px-4 text-xs">{new Date(transaction.timestamp).toLocaleString()}</td>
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
