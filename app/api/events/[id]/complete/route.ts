import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { cookies } from "next/headers"

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: eventId } = await params

        // Get user from cookie (support both user_session and admin_session)
        const cookieStore = await cookies()
        const userSession = cookieStore.get('user_session')?.value
        const adminSession = cookieStore.get('admin_session')?.value

        if (!userSession && !adminSession) {
            return NextResponse.json(
                { success: false, error: 'Not authenticated' },
                { status: 401 }
            )
        }

        const sessionValue = userSession || adminSession
        const userData = JSON.parse(sessionValue!)

        // Check if event exists
        const event = await prisma.event.findUnique({
            where: { id: eventId }
        })

        if (!event) {
            return NextResponse.json(
                { success: false, error: 'Event not found' },
                { status: 404 }
            )
        }

        // Find the participant
        const participant = await prisma.participant.findUnique({
            where: { email: userData.email }
        })

        if (!participant) {
            return NextResponse.json(
                { success: false, error: 'Participant not found' },
                { status: 404 }
            )
        }

        // Check if user is registered for this event
        const registration = await prisma.eventRegistration.findUnique({
            where: {
                participantId_eventId: {
                    participantId: participant.id,
                    eventId: eventId
                }
            }
        })

        if (!registration) {
            return NextResponse.json(
                { success: false, error: 'Not registered for this event' },
                { status: 404 }
            )
        }

        // Only allow marking as complete if status is 'Attended'
        if (registration.status !== 'Attended') {
            return NextResponse.json(
                { success: false, error: 'Can only mark attended events as completed' },
                { status: 400 }
            )
        }

        // Update registration status to 'Completed'
        const updatedRegistration = await prisma.eventRegistration.update({
            where: {
                participantId_eventId: {
                    participantId: participant.id,
                    eventId: eventId
                }
            },
            data: {
                status: 'Completed'
            }
        })

        // Add audit log
        await prisma.auditLog.create({
            data: {
                action: 'MARK_EVENT_COMPLETE',
                entity: 'EventRegistration',
                entityId: updatedRegistration.id,
                details: JSON.stringify({
                    eventId: eventId,
                    eventName: event.name,
                    participantId: participant.id,
                    participantEmail: userData.email,
                    previousStatus: registration.status,
                    newStatus: 'Completed'
                }),
                user: userData.email
            }
        })

        return NextResponse.json({
            success: true,
            message: 'Event marked as completed',
            registration: {
                id: updatedRegistration.id,
                status: updatedRegistration.status,
                completedAt: updatedRegistration.updatedAt
            }
        })

    } catch (error) {
        console.error('Mark event complete error:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}