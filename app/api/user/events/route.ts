import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
    try {
        // Get user session from cookie (support both user_session and admin_session)
        const userSessionCookie = request.cookies.get('user_session')?.value
        const adminSessionCookie = request.cookies.get('admin_session')?.value

        if (!userSessionCookie && !adminSessionCookie) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            )
        }

        let session
        try {
            const sessionCookie = userSessionCookie || adminSessionCookie
            session = JSON.parse(sessionCookie!)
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

        const participantId = session.id
        const { searchParams } = new URL(request.url)
        const filter = searchParams.get("filter") || "all" // all, status, completed

        let events

        if (filter === "all") {
            // For "all", show all upcoming events with registration status
            const today = new Date()
            today.setHours(0, 0, 0, 0) // Set to start of day

            events = await prisma.event.findMany({
                where: {
                    status: 'Upcoming', // Only show upcoming events
                    isArchived: false
                },
                include: {
                    registrations: {
                        where: {
                            participantId
                        }
                    }
                },
                orderBy: {
                    date: 'asc'
                }
            })

            events = events.map(event => ({
                ...event,
                registrationStatus: event.registrations.length > 0 ? event.registrations[0].status : 'not_registered',
                registrationDate: event.registrations.length > 0 ? event.registrations[0].createdAt : null
            }))
        } else if (filter === "status") {
            // For "status", show all registered events with their current status (excluding completed)
            const registrations = await prisma.eventRegistration.findMany({
                where: {
                    participantId,
                    status: {
                        not: 'Completed' // Exclude completed events from status tab
                    }
                },
                include: {
                    event: true
                },
                orderBy: {
                    createdAt: 'desc'
                }
            })

            events = registrations.map(registration => ({
                ...registration.event,
                registrationStatus: registration.status,
                registrationDate: registration.createdAt
            }))

            // If no registrations, show a placeholder with pending status for the user's account
            if (events.length === 0) {
                // Get participant info to show account status
                const participant = await prisma.participant.findUnique({
                    where: { id: participantId },
                    select: { status: true, source: true }
                })

                events = [{
                    id: 'account-status',
                    name: 'Account Status',
                    description: participant?.status === 'PendingApproval'
                        ? 'Your account is pending admin approval. You can log in but cannot register for events yet.'
                        : 'Your account is approved. You can now register for events.',
                    date: new Date().toISOString().split('T')[0],
                    time: '',
                    location: '',
                    capacity: 0,
                    registrationStatus: participant?.status === 'PendingApproval' ? 'pending_approval' : 'approved',
                    registrationDate: null,
                    status: 'Upcoming',
                    isArchived: false,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    image: '',
                    attendees: 0
                }]
            }
        } else if (filter === "completed") {
            // For "completed", show only events marked as completed
            const registrations = await prisma.eventRegistration.findMany({
                where: {
                    participantId,
                    status: 'Completed'
                },
                include: {
                    event: true
                },
                orderBy: {
                    createdAt: 'desc'
                }
            })

            events = registrations.map(registration => ({
                ...registration.event,
                registrationStatus: registration.status,
                registrationDate: registration.createdAt
            }))

            // Add functionality to mark events as completed
            // This would typically be done by admin, but for now we'll add a simple update
            // In a real app, this would be an admin action
        }

        return NextResponse.json({
            success: true,
            data: events
        })

    } catch (error) {
        console.error("User events error:", error)
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        )
    }
}
