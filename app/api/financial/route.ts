import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  const data = await prisma.financialRecord.findMany({
    orderBy: { date: 'desc' }
  })
  return NextResponse.json({ success: true, data })
}

export async function POST(request: NextRequest) {
  const data = await request.json()
  // Only allow category, amount, date
  const created = await prisma.financialRecord.create({
    data: {
      category: data.category,
      amount: Number(data.amount),
      date: data.date ? new Date(data.date) : new Date()
    }
  })
  // Audit log for create
  await prisma.auditLog.create({
    data: {
      action: 'CREATE',
      entity: 'FinancialRecord',
      entityId: created.id,
      details: JSON.stringify(created),
      user: data.user || 'admin@eventmis.com'
    }
  })
  return NextResponse.json({ success: true, data: created }, { status: 201 })
}

export async function PUT(request: NextRequest) {
  const data = await request.json()
  if (!data.id) return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 })
  const updated = await prisma.financialRecord.update({
    where: { id: data.id },
    data: {
      category: data.category,
      amount: Number(data.amount),
      date: data.date ? new Date(data.date) : new Date()
    }
  })
  // Audit log for update
  await prisma.auditLog.create({
    data: {
      action: 'UPDATE',
      entity: 'FinancialRecord',
      entityId: updated.id,
      details: JSON.stringify(updated),
      user: data.user || 'admin@eventmis.com'
    }
  })
  return NextResponse.json({ success: true, data: updated })
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")
  if (!id) return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 })
  const record = await prisma.financialRecord.findUnique({ where: { id } })
  if (!record) return NextResponse.json({ success: false, error: 'Record not found' }, { status: 404 })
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
      details: JSON.stringify(record),
      user: "admin@eventmis.com"
    }
  })
  return NextResponse.json({ success: true })
}
