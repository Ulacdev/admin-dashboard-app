import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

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

        // Check if event exists and is upcoming
        const event = await prisma.event.findUnique({
            where: { id: eventId }
        })

        if (!event) {
            return NextResponse.json(
                { success: false, error: 'Event not found' },
                { status: 404 }
            )
        }

        if (event.status !== 'Upcoming') {
            return NextResponse.json(
                { success: false, error: 'Can only join upcoming events' },
                { status: 400 }
            )
        }

        // Check if participant already exists with this email
        let participant = await prisma.participant.findUnique({
            where: { email: userData.email }
        })

        if (!participant) {
            // Create new participant if doesn't exist
            participant = await prisma.participant.create({
                data: {
                    fullName: userData.name,
                    email: userData.email,
                    password: 'defaultpassword', // Default password for participants
                    contact: userData.phone,
                    status: 'PendingApproval',
                    source: 'registered'
                }
            })
        }

        // Check if participant is approved before allowing event registration
        if (participant.status !== 'Approved') {
            return NextResponse.json(
                { success: false, error: 'Account not approved for event registration.' },
                { status: 403 }
            )
        }

        // Check if already registered for this event
        const existingRegistration = await prisma.eventRegistration.findUnique({
            where: {
                participantId_eventId: {
                    participantId: participant.id,
                    eventId: eventId
                }
            }
        })

        if (existingRegistration) {
            return NextResponse.json(
                { success: false, error: 'Already registered for this event' },
                { status: 409 }
            )
        }

        // Create event registration with pending status for admin approval
        const registration = await prisma.eventRegistration.create({
            data: {
                participantId: participant.id,
                eventId: eventId,
                status: 'PendingApproval' // Status starts as pending for admin approval
            }
        })

        // Add audit log
        await prisma.auditLog.create({
            data: {
                action: 'JOIN_EVENT',
                entity: 'EventRegistration',
                entityId: registration.id,
                details: JSON.stringify({
                    eventId: eventId,
                    eventName: event.name,
                    participantId: participant.id,
                    participantEmail: userData.email
                }),
                user: userData.email
            }
        })

        return NextResponse.json({
            success: true,
            message: 'Successfully joined event',
            registration: {
                id: registration.id,
                status: registration.status,
                joinedAt: registration.createdAt
            }
        })

    } catch (error) {
        console.error('Join event error:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}
