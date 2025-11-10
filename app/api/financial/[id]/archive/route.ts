import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// Handler for /api/financial/[id]/archive
export async function POST(request: NextRequest, context: any) {
    try {
        const rawParams = context?.params
        const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams
        const id = params?.id
        // Find record to archive
        const record = id ? await prisma.financialRecord.findUnique({ where: { id } }) : null

        if (!record) {
            return NextResponse.json({ success: false, error: 'Financial record not found' }, { status: 404 })
        }

        // Delete from main table completely
        await prisma.financialRecord.delete({
            where: { id }
        })

        // Also create archive record for backup
        const archived = await prisma.archive.create({
            data: {
                type: 'financial',
                name: record.category,
                email: '',
                details: JSON.stringify(record),
                archivedBy: 'admin'
            }
        })

        // Create audit log
        await prisma.auditLog.create({
            data: {
                action: 'ARCHIVE',
                entity: 'FINANCIAL_RECORD',
                entityId: archived.id,
                details: `Financial record ${record.category} - ${record.amount} archived`,
                user: 'admin'
            }
        })

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to archive financial record:', error)
        return NextResponse.json(
            { success: false, error: 'Failed to archive financial record' },
            { status: 500 }
        )
    }
}
