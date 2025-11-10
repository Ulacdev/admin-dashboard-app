
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Handler for /api/users/[id]/archive
export async function POST(request: NextRequest, context: any) {
    try {
        const rawParams = context?.params
        const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams
        const id = params?.id

        // Find user to archive
        const user = await prisma.user.findUnique({
            where: { id },
        })

        if (!user) {
            return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
        }

        // Set isArchived to true instead of deleting
        await prisma.user.update({
            where: { id },
            data: { isArchived: true }
        })

        // Also create archive record for backup
        const archived = await prisma.archive.create({
            data: {
                type: 'user',
                name: user.name,
                email: user.email,
                details: JSON.stringify(user),
                archivedBy: 'admin'
            }
        })

        // Create audit log
        await prisma.auditLog.create({
            data: {
                action: 'ARCHIVE',
                entity: 'USER',
                entityId: archived.id,
                details: `User ${user.email} archived`,
                user: 'admin'
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to archive user:', error)
        const msg = error instanceof Error ? error.message : String(error)
        return NextResponse.json(
            { success: false, error: msg || 'Failed to archive user' },
            { status: 500 }
        )
    }
}
