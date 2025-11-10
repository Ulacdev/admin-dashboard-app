import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Handler for /api/participants/[id]/archive
export async function POST(request: NextRequest, context: any) {
    try {
        const rawParams = context?.params
        const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams
        const id = params?.id
        // Find participant to archive
        const participant = id ? await prisma.participant.findUnique({ where: { id }, include: { Event: true } }) : null

        if (!participant) {
            return NextResponse.json({ success: false, error: 'Participant not found' }, { status: 404 })
        }

        // Delete from main table completely
        await prisma.participant.delete({
            where: { id }
        })

        // Also create archive record for backup
        const archived = await prisma.archive.create({
            data: {
                type: 'participant',
                name: participant.fullName,
                email: participant.email,
                details: JSON.stringify(participant),
                archivedBy: 'admin'
            }
        })

        // Create audit log
        await prisma.auditLog.create({
            data: {
                action: 'ARCHIVE',
                entity: 'PARTICIPANT',
                entityId: archived.id,
                details: `Participant ${participant.email} archived from event ${participant.Event?.name || 'Unknown'}`,
                user: 'admin'
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to archive participant:', error)
        const msg = error instanceof Error ? error.message : String(error)
        return NextResponse.json(
            { success: false, error: msg || 'Failed to archive participant' },
            { status: 500 }
        )
    }
}
