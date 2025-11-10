import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params

        // Get events for a specific participant
        const participantEvents = await prisma.participant.findMany({
            where: { id },
            include: {
                event: {
                    include: {
                        _count: {
                            select: { participants: true }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        })

        const events = participantEvents.map(pe => pe.event ? ({
            id: pe.event.id,
            name: pe.event.name,
            date: pe.event.date,
            time: pe.event.time,
            location: pe.event.location,
            status: pe.event.status,
            type: pe.event.type,
            image: pe.event.image,
            attendees: pe.event._count.participants,
            eventParticipants: [{
                status: pe.status,
                joinedAt: pe.createdAt
            }]
        }) : null).filter(Boolean)

        return NextResponse.json({ success: true, events })
    } catch (error) {
        console.error('Error fetching participant events:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}
