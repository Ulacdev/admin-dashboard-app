
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Handler for /api/events/[id]/archive
export async function POST(request: NextRequest, context: any) {
    try {
        const rawParams = context?.params
        const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams
        const id = params?.id

        // Find event to archive
        const event = id ? await prisma.event.findUnique({ where: { id } }) : null

        if (!event) {
            return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 })
        }

        // Delete from main table completely
        await prisma.event.delete({
            where: { id }
        })

        // Also create archive record for backup
        const archived = await prisma.archive.create({
            data: {
                type: 'event',
                name: event.name,
                email: '',
                details: JSON.stringify(event),
                archivedBy: 'admin'
            }
        })

        // Create audit log
        await prisma.auditLog.create({
            data: {
                action: 'ARCHIVE',
                entity: 'EVENT',
                entityId: archived.id,
                details: `Event ${event.name} archived`,
                user: 'admin'
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to archive event:', error)
        const msg = error instanceof Error ? error.message : String(error)
        return NextResponse.json(
            { success: false, error: msg || 'Failed to archive event' },
            { status: 500 }
        )
    }
}
