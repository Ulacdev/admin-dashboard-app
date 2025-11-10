"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Calendar, Users, TrendingUp, CheckCircle } from "lucide-react"
import { useRouter } from "next/navigation"

import { useEffect, useState } from "react"

// Chart data will be fetched from API

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"]

export default function DashboardPage() {
  const router = useRouter()

  const [metrics, setMetrics] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const res = await fetch("/api/dashboard")
        const json = await res.json()
        setMetrics(json.data)
      } catch (err) {
        setMetrics(null)
      } finally {
        setLoading(false)
      }
    }
    fetchMetrics()
  }, [])

  return (
    <div className="space-y-8">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1">
            <div className="text-6xl mb-4 animate-bounce">📊</div>
            <h1 className="text-5xl font-black text-black mb-2">ADMIN DASHBOARD!</h1>
            <p className="text-xl font-bold text-gray-700">EVENT MANAGEMENT OVERVIEW!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      {/* Comic Book Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-yellow-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:rotate-1 transition-transform duration-300">
          <div className="text-center">
            <div className="text-5xl mb-4">📅</div>
            <div className="text-4xl font-black text-black mb-2">{loading ? "..." : metrics?.totalEvents ?? 0}</div>
            <div className="text-lg font-bold text-gray-700 uppercase">TOTAL EVENTS!</div>
            <div className="text-sm font-medium text-gray-600 mt-2">Events in system</div>
          </div>
        </div>

        <div className="bg-blue-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:-rotate-1 transition-transform duration-300">
          <div className="text-center">
            <div className="text-5xl mb-4">👥</div>
            <div className="text-4xl font-black text-black mb-2">{loading ? "..." : metrics?.totalAttendees ?? 0}</div>
            <div className="text-lg font-bold text-gray-700 uppercase">TOTAL ATTENDEES!</div>
            <div className="text-sm font-medium text-gray-600 mt-2">Across all events</div>
          </div>
        </div>

        <div className="bg-green-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:rotate-1 transition-transform duration-300">
          <div className="text-center">
            <div className="text-5xl mb-4">✅</div>
            <div className="text-4xl font-black text-black mb-2">{loading ? "..." : metrics?.completed ?? 0}</div>
            <div className="text-lg font-bold text-gray-700 uppercase">COMPLETED!</div>
            <div className="text-sm font-medium text-gray-600 mt-2">Completed events</div>
          </div>
        </div>

        <div className="bg-purple-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform hover:-rotate-1 transition-transform duration-300">
          <div className="text-center">
            <div className="text-5xl mb-4">📈</div>
            <div className="text-4xl font-black text-black mb-2">{loading ? "..." : metrics?.totalParticipants ?? 0}</div>
            <div className="text-lg font-bold text-gray-700 uppercase">PARTICIPANTS!</div>
            <div className="text-sm font-medium text-gray-600 mt-2">Registered participants</div>
          </div>
        </div>
      </div>

      {/* Comic Book Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-red-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform -rotate-1">
            <div className="text-center mb-6">
              <div className="text-3xl mb-2">📈</div>
              <h3 className="text-2xl font-black text-black">EVENTS & ATTENDANCE TREND!</h3>
              <p className="text-lg font-bold text-gray-700">Monthly overview</p>
            </div>
            <div className="bg-white border-4 border-black rounded-2xl p-4">
              {loading ? (
                <div className="text-center py-12">
                  <div className="text-4xl animate-spin mb-4">🌀</div>
                  <div className="text-xl font-black text-gray-700">LOADING CHART DATA...</div>
                </div>
              ) : metrics?.eventTrendData && metrics.eventTrendData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={metrics.eventTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="events" stroke="#3b82f6" name="Events" strokeWidth={3} />
                    <Line type="monotone" dataKey="attendees" stroke="#10b981" name="Attendees" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📊</div>
                  <div className="text-lg font-black text-gray-600">NO CHART DATA AVAILABLE</div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-pink-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform rotate-1">
            <div className="text-center mb-6">
              <div className="text-3xl mb-2">🥧</div>
              <h3 className="text-2xl font-black text-black">EVENT TYPES DISTRIBUTION!</h3>
              <p className="text-lg font-bold text-gray-700">Breakdown by category</p>
            </div>
            <div className="bg-white border-4 border-black rounded-2xl p-4">
              {loading ? (
                <div className="text-center py-12">
                  <div className="text-4xl animate-spin mb-4">🌀</div>
                  <div className="text-xl font-black text-gray-700">LOADING CHART DATA...</div>
                </div>
              ) : metrics?.eventTypeData && metrics.eventTypeData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={metrics.eventTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {metrics.eventTypeData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">🥧</div>
                  <div className="text-lg font-black text-gray-600">NO CHART DATA AVAILABLE</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Comic Book Bar Chart */}
      <div className="bg-indigo-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">📊</div>
            <h3 className="text-2xl font-black text-black">MONTHLY EVENT ACTIVITY!</h3>
            <p className="text-lg font-bold text-gray-700">Events created per month</p>
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="text-4xl animate-spin mb-4">🌀</div>
                <div className="text-xl font-black text-gray-700">LOADING CHART DATA...</div>
              </div>
            ) : metrics?.monthlyActivity && metrics.monthlyActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={metrics.monthlyActivity}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="events" fill="#3b82f6" name="Events Created" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">📊</div>
                <div className="text-lg font-black text-gray-600">NO CHART DATA AVAILABLE</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
