import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    // Get user session from cookie
    const userSessionCookie = request.cookies.get('user_session')?.value

    if (!userSessionCookie) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    let session
    try {
      session = JSON.parse(userSessionCookie)
    } catch (error) {
      return NextResponse.json(
        { success: false, error: "Invalid session" },
        { status: 401 }
      )
    }

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      )
    }

    const userId = session.id

    // Get user stats - for admin users, show different stats
    if (session.role === 'admin') {
      // For admin users, show system-wide stats
      const [totalEvents, upcomingEvents, completedEvents, notifications] = await Promise.all([
        // Total events in system
        prisma.event.count({
          where: { isArchived: false }
        }),

        // Upcoming events
        prisma.event.count({
          where: {
            isArchived: false,
            date: {
              gte: new Date().toISOString().split('T')[0]
            }
          }
        }),

        // Total participants
        prisma.participant.count({
          where: { isArchived: false }
        }),

        // Total messages
        prisma.message.count()
      ])

      return NextResponse.json({
        success: true,
        data: {
          totalEvents,
          upcomingEvents,
          completedEvents: completedEvents, // This is actually total participants for admin
          unreadNotifications: notifications
        }
      })
    }

    // For participant users, show their personal stats
    const [totalEvents, upcomingEvents, completedEvents, notifications] = await Promise.all([
      // Total events joined
      prisma.eventRegistration.count({
        where: { participantId: userId }
      }),

      // Upcoming events (events with date >= today)
      prisma.eventRegistration.count({
        where: {
          participantId: userId,
          event: {
            date: {
              gte: new Date().toISOString().split('T')[0] // Today's date in YYYY-MM-DD format
            }
          }
        }
      }),

      // Completed events (events with date < today)
      prisma.eventRegistration.count({
        where: {
          participantId: userId,
          event: {
            date: {
              lt: new Date().toISOString().split('T')[0]
            }
          }
        }
      }),

      // Unread messages (using Message table instead of Notification)
      prisma.message.count({
        where: {
          recipient: userId,
          read: false
        }
      })
    ])

    return NextResponse.json({
      success: true,
      data: {
        totalEvents,
        upcomingEvents,
        completedEvents,
        unreadNotifications: notifications
      }
    })

  } catch (error) {
    console.error("Dashboard stats error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
