import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function DELETE(request: NextRequest, context: any) {
  try {
    const rawParams = context?.params
    const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams
    const id = params?.id

    if (!id) {
      return NextResponse.json({ success: false, error: 'Financial record ID is required' }, { status: 400 })
    }

    const record = await prisma.financialRecord.findUnique({ where: { id } })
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
        archivedBy: 'admin@eventmis.com'
      }
    })

    await prisma.auditLog.create({
      data: {
        action: "DELETE",
        entity: "FinancialRecord",
        entityId: id,
        details: JSON.stringify({ archivedId: archived.id, record }),
        user: "admin@eventmis.com"
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('DELETE /api/financial/[id] error:', error)
    return NextResponse.json({ success: false, error: 'Failed to delete financial record' }, { status: 500 })
  }
}