import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from 'bcryptjs'

// Get all archived entities (all types)
export async function GET() {
  const archived = await prisma.archive.findMany({ orderBy: { archivedAt: 'desc' } })
  return NextResponse.json({ success: true, data: archived, count: archived.length, timestamp: new Date().toISOString() })
}

// Archive endpoint for participants and other entities
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { type, name, email, details, archivedBy } = body
    if (!type || !name) return NextResponse.json({ success: false, error: 'Type and name are required' }, { status: 400 })

    const created = await prisma.archive.create({
      data: {
        type,
        name,
        email,
        details,
        archivedBy: archivedBy || 'system',
      }
    })

    // Create audit log
    try {
      await prisma.auditLog.create({
        data: {
          action: 'ARCHIVE',
          entity: type?.toUpperCase() || 'ARCHIVED',
          entityId: created.id,
          details: JSON.stringify({ name, email, details }),
          user: archivedBy || 'system',
        }
      })
    } catch (e) {
      console.error('Failed to create audit log for archive:', e)
    }

    // Note: We don't delete from main tables here - that's handled by the individual route handlers
    // This archive endpoint only creates the archive record

    return NextResponse.json({ success: true, data: created, message: 'Archived successfully' }, { status: 201 })
  } catch (error) {
    console.error('Archive error:', error)
    return NextResponse.json({ success: false, error: 'Failed to archive' }, { status: 500 })
  }
}

// Restore from archive
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ success: false, error: 'Archive ID is required' }, { status: 400 })

    const archived = await prisma.archive.findUnique({ where: { id } })
    if (!archived) return NextResponse.json({ success: false, error: 'Archived item not found' }, { status: 404 })

    // Restore to the correct table based on type
    let restored = null
    const details = archived.details as any || {}

    // Helper: parse ISO date strings to Date objects where appropriate
    const parseDate = (v: any) => {
      if (!v) return undefined
      const d = new Date(v)
      return isNaN(d.getTime()) ? undefined : d
    }

    try {
      if (archived.type === 'event') {
        const data = {
          name: details.name ?? archived.name,
          date: details.date ?? '',
          time: details.time ?? '',
          location: details.location ?? '',
          attendees: Number(details.attendees ?? 0),
          status: details.status ?? '',
          type: details.type ?? 'event',
          createdAt: parseDate(details.createdAt) ?? new Date(),
          image: details.image ?? null,
        }
        restored = await prisma.event.create({ data })
      } else if (archived.type === 'user') {
        const email = details.email ?? `${archived.name.replace(/\s+/g, '.')}.restored@local`
        // ensure unique email
        let finalEmail = email
        const exists = await prisma.user.findUnique({ where: { email: finalEmail } })
        if (exists) {
          const suffix = Date.now()
          const parts = finalEmail.split('@')
          finalEmail = `${parts[0]}+restored${suffix}@${parts[1] ?? 'local'}`
        }
        const tempPassword = `restored-${Date.now()}`
        const hashedPassword = await bcrypt.hash(tempPassword, 10)

        const data = {
          name: details.name ?? archived.name,
          email: details.email ?? finalEmail,
          role: details.role ?? 'user',
          status: details.status ?? 'active',
          createdAt: parseDate(details.createdAt) ?? new Date(),
          password: hashedPassword,
        }
        restored = await prisma.user.create({ data })
      } else if (archived.type === 'participant') {
        const data = {
          fullName: details.fullName ?? details.name ?? archived.name,
          email: details.email ?? (archived.name ? `${archived.name.replace(/\s+/g, '.').toLowerCase()}@restored` : ''),
          password: details.password ?? 'defaultpassword',
          contact: details.contact ?? details.phone ?? null,
          status: details.status ?? 'active',
          source: details.source ?? 'admin',
          eventId: details.eventId ?? null,
          createdAt: parseDate(details.createdAt) ?? new Date(),
        }
        restored = await prisma.participant.create({ data })
      } else if (archived.type === 'financial') {
        const data = {
          category: details.category ?? archived.name,
          amount: typeof details.amount === 'number' ? details.amount : Number(details.amount ?? 0),
          date: parseDate(details.date) ?? new Date(),
        }
        restored = await prisma.financialRecord.create({ data })
      } else if (archived.type === 'message') {
        const data = {
          recipient: details.recipient ?? archived.name ?? 'unknown',
          subject: details.subject ?? archived.name ?? 'restored',
          body: details.body ?? 'Restored message',
          type: details.type ?? 'Inbox',
          read: details.read ?? false,
          createdAt: parseDate(details.createdAt) ?? new Date(),
        }
        restored = await prisma.message.create({ data })
      }
    } catch (innerError) {
      // If creation failed, return the error to the client for debugging
      return NextResponse.json({ success: false, error: (innerError as any)?.message || 'Restore failed' }, { status: 500 })
    }

    await prisma.archive.delete({ where: { id } })
    // log restore action
    await prisma.auditLog.create({
      data: {
        action: 'RESTORE',
        entity: archived.type ?? 'archived',
        entityId: restored?.id ?? null,
        details: JSON.stringify({ archivedId: archived.id, restored }),
        user: 'admin@eventmis.com'
      }
    })

    return NextResponse.json({ success: true, data: restored, message: 'Restored to main table' })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to restore item' }, { status: 500 })
  }
}
