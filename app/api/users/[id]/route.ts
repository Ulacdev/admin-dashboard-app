import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function DELETE(request: NextRequest, context: any) {
  try {
    const rawParams = context?.params
    const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams
    const id = params?.id

    if (!id) {
      return NextResponse.json({ success: false, error: 'User ID is required' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })
    }

    // Delete from main table completely
    await prisma.user.delete({
      where: { id }
    })

    // Also create archive record for backup
    const archived = await prisma.archive.create({
      data: {
        type: 'user',
        name: existing.name,
        email: existing.email,
        details: JSON.stringify(existing),
        archivedBy: 'admin'
      }
    })

    await prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'User',
        entityId: id,
        details: JSON.stringify({ archivedId: archived.id, user: existing }),
        user: 'admin@eventmis.com'
      }
    })

    return NextResponse.json({ success: true, data: archived })
  } catch (error: any) {
    console.error('DELETE /api/users/[id] error:', error)
    const msg = error?.code === 'P2025' ? 'User not found' : 'Failed to delete user'
    return NextResponse.json({ success: false, error: msg }, { status: 500 })
  }
}