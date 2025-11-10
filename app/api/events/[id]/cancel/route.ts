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

        // Check if registration exists
        const existingRegistration = await prisma.eventRegistration.findUnique({
            where: {
                participantId_eventId: {
                    participantId: participant.id,
                    eventId: eventId
                }
            }
        })

        if (!existingRegistration) {
            return NextResponse.json(
                { success: false, error: 'Registration not found' },
                { status: 404 }
            )
        }

        // Only allow cancellation if status is 'PendingApproval' or 'Registered'
        if (existingRegistration.status !== 'PendingApproval' && existingRegistration.status !== 'Registered') {
            return NextResponse.json(
                { success: false, error: 'Cannot cancel this registration' },
                { status: 400 }
            )
        }

        // Delete the registration
        await prisma.eventRegistration.delete({
            where: {
                participantId_eventId: {
                    participantId: participant.id,
                    eventId: eventId
                }
            }
        })

        // Add audit log
        await prisma.auditLog.create({
            data: {
                action: 'CANCEL_REGISTRATION',
                entity: 'EventRegistration',
                entityId: existingRegistration.id,
                details: JSON.stringify({
                    eventId: eventId,
                    eventName: event.name,
                    participantId: participant.id,
                    participantEmail: userData.email,
                    previousStatus: existingRegistration.status
                }),
                user: userData.email
            }
        })

        return NextResponse.json({
            success: true,
            message: 'Registration cancelled successfully'
        })

    } catch (error) {
        console.error('Cancel registration error:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}