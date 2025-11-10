import { NextResponse, NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"

function isAdmin(request: NextRequest) {
    const secret = process.env.ADMIN_SECRET
    if (!secret) return true
    const header = request.headers.get('x-admin-secret')
    return header === secret
}

export async function GET(request: NextRequest) {
    if (!isAdmin(request)) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    try {
        const totalEvents = await prisma.event.count()
        const totalAttendeesAgg = await prisma.event.aggregate({ _sum: { attendees: true } })
        const totalAttendees = totalAttendeesAgg._sum.attendees ?? 0
        const upcoming = await prisma.event.count({ where: { status: 'Upcoming' } })
        const completed = await prisma.event.count({ where: { status: 'Completed' } })
        const totalParticipants = await prisma.participant.count()

        // Get chart data
        const events = await prisma.event.findMany({
            select: { createdAt: true, attendees: true, type: true }
        })

        // Events & Attendance Trend (monthly)
        const monthlyData = events.reduce((acc: any, event) => {
            const month = new Date(event.createdAt).toISOString().slice(0, 7) // YYYY-MM
            if (!acc[month]) acc[month] = { events: 0, attendees: 0 }
            acc[month].events += 1
            acc[month].attendees += event.attendees || 0
            return acc
        }, {})

        const eventTrendData = Object.entries(monthlyData).map(([month, data]: [string, any]) => ({
            month,
            events: data.events,
            attendees: data.attendees
        })).sort((a, b) => a.month.localeCompare(b.month))

        // Event Types Distribution
        const typeData = events.reduce((acc: any, event) => {
            const type = event.type || 'event'
            acc[type] = (acc[type] || 0) + 1
            return acc
        }, {})

        const eventTypeData = Object.entries(typeData).map(([type, count]) => ({
            name: type.charAt(0).toUpperCase() + type.slice(1),
            value: count
        }))

        // Monthly Event Activity (events created per month)
        const monthlyActivity = Object.entries(monthlyData)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([month, data]: [string, any]) => ({
                month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                events: data.events
            }))

        const metrics = {
            totalEvents,
            totalAttendees,
            upcoming,
            completed,
            totalParticipants,
            eventTrendData,
            eventTypeData,
            monthlyActivity,
            timestamp: new Date().toISOString()
        }
        return NextResponse.json({ success: true, data: metrics })
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to generate dashboard metrics' }, { status: 500 })
    }
}
