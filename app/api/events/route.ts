import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { randomUUID } from "crypto"

export async function GET() {
  const events = await prisma.event.findMany({
    where: { isArchived: false },
    orderBy: { createdAt: "desc" }
  })
  return NextResponse.json({ success: true, data: events, count: events.length, timestamp: new Date().toISOString() })
}

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || ''

    let body: any = {}
    let imagePath: string | null = null

    if (contentType.includes('multipart/form-data')) {
      // Handle file upload
      const formData = await request.formData()

      // Extract text fields
      body = {
        name: formData.get('name') as string,
        date: formData.get('date') as string,
        time: formData.get('time') as string || "09:00",
        location: formData.get('location') as string,
        attendees: parseInt(formData.get('attendees') as string) || 0,
        status: formData.get('status') as string || "Upcoming",
        type: formData.get('type') as string || "event",
        imageUrl: formData.get('imageUrl') as string,
      }

      // Handle file upload
      const imageFile = formData.get('image') as File
      if (imageFile && imageFile.size > 0) {
        // Validate file type
        if (!imageFile.type.startsWith('image/')) {
          return NextResponse.json({ success: false, error: "Invalid file type. Only images are allowed." }, { status: 400 })
        }

        // Validate file size (5MB limit)
        if (imageFile.size > 5 * 1024 * 1024) {
          return NextResponse.json({ success: false, error: "File too large. Maximum size is 5MB." }, { status: 400 })
        }

        // Create uploads directory if it doesn't exist
        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'events')
        try {
          await mkdir(uploadsDir, { recursive: true })
        } catch (error) {
          // Directory might already exist, continue
        }

        // Generate unique filename
        const fileExtension = imageFile.name.split('.').pop()
        const fileName = `${randomUUID()}.${fileExtension}`
        const filePath = join(uploadsDir, fileName)

        // Convert file to buffer and save
        const bytes = await imageFile.arrayBuffer()
        const buffer = Buffer.from(bytes)
        await writeFile(filePath, new Uint8Array(buffer))

        imagePath = `/uploads/events/${fileName}`
      }
    } else {
      // Handle JSON request (backward compatibility)
      try {
        body = await request.json()
      } catch (error) {
        console.error('Failed to parse JSON body:', error)
        return NextResponse.json({ success: false, error: 'Invalid JSON body' }, { status: 400 })
      }
    }

    if (!body.name || !body.date || !body.location) {
      return NextResponse.json({ success: false, error: "Missing required fields: name, date, location" }, { status: 400 })
    }

    const created = await prisma.event.create({
      data: {
        name: body.name,
        date: body.date,
        time: body.time || "09:00",
        location: body.location,
        attendees: body.attendees || 0,
        status: body.status || "Upcoming",
        type: body.type || "event",
        image: imagePath || body.imageUrl || body.image || null,
      },
    })

    // Add audit log
    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'Event',
        entityId: created.id,
        details: JSON.stringify({
          name: created.name,
          date: created.date,
          location: created.location,
          type: created.type,
          image: created.image
        }),
        user: body.user || 'admin@eventmis.com'
      }
    })

    return NextResponse.json({ success: true, data: created, message: 'Event created successfully' }, { status: 201 })
  } catch (error) {
    console.error('Error creating event:', error)
    return NextResponse.json({ success: false, error: 'Failed to create event' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type') || ''

    let body: any = {}
    let imagePath: string | null = null

    if (contentType.includes('multipart/form-data')) {
      const formData = await request.formData()
      // Extract fields
      body = {
        id: formData.get('id') as string,
        name: formData.get('name') as string,
        date: formData.get('date') as string,
        time: formData.get('time') as string || '09:00',
        location: formData.get('location') as string,
        attendees: parseInt(formData.get('attendees') as string) || 0,
        status: formData.get('status') as string || 'Upcoming',
        type: formData.get('type') as string || 'event',
        imageUrl: formData.get('imageUrl') as string,
      }

      const imageFile = formData.get('image') as File
      if (imageFile && imageFile.size > 0) {
        if (!imageFile.type.startsWith('image/')) {
          return NextResponse.json({ success: false, error: 'Invalid file type. Only images are allowed.' }, { status: 400 })
        }
        if (imageFile.size > 5 * 1024 * 1024) {
          return NextResponse.json({ success: false, error: 'File too large. Maximum size is 5MB.' }, { status: 400 })
        }

        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'events')
        try {
          await mkdir(uploadsDir, { recursive: true })
        } catch (error) {
          // ignore
        }

        const fileExtension = imageFile.name.split('.').pop()
        const fileName = `${randomUUID()}.${fileExtension}`
        const filePath = join(uploadsDir, fileName)
        const bytes = await imageFile.arrayBuffer()
        const buffer = Buffer.from(bytes)
        await writeFile(filePath, new Uint8Array(buffer))

        imagePath = `/uploads/events/${fileName}`
      }
    } else {
      body = await request.json()
    }

    const { id } = body
    if (!id) return NextResponse.json({ success: false, error: 'Event ID is required' }, { status: 400 })

    const existing = await prisma.event.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 })

    // Validate required fields
    if (!body.name || !body.date || !body.location) {
      return NextResponse.json({ success: false, error: "Missing required fields: name, date, location" }, { status: 400 })
    }

    const updated = await prisma.event.update({
      where: { id }, data: {
        name: body.name || existing.name,
        date: body.date || existing.date,
        time: body.time || existing.time,
        location: body.location || existing.location,
        attendees: body.attendees !== undefined ? body.attendees : existing.attendees,
        status: body.status || existing.status,
        type: body.type || existing.type,
        image: imagePath || body.imageUrl || body.image || existing.image,
      }
    })

    // Add audit log
    await prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'Event',
        entityId: id,
        details: JSON.stringify({
          changes: {
            name: body.name !== undefined ? { from: existing.name, to: body.name } : undefined,
            date: body.date !== undefined ? { from: existing.date, to: body.date } : undefined,
            location: body.location !== undefined ? { from: existing.location, to: body.location } : undefined,
            attendees: body.attendees !== undefined ? { from: existing.attendees, to: body.attendees } : undefined,
            status: body.status !== undefined ? { from: existing.status, to: body.status } : undefined,
            type: body.type !== undefined ? { from: existing.type, to: body.type } : undefined,
            image: (imagePath !== null || body.image !== undefined) ? { from: existing.image, to: imagePath ?? body.image } : undefined,
          }
        }),
        user: body.user || 'admin@eventmis.com'
      }
    })

    return NextResponse.json({ success: true, data: updated, message: 'Event updated successfully' })
  } catch (error) {
    console.error('Error updating event:', error)
    return NextResponse.json({ success: false, error: 'Failed to update event' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const user = searchParams.get('user') || 'admin@eventmis.com'
    if (!id) return NextResponse.json({ success: false, error: 'Event ID is required' }, { status: 400 })

    const existing = await prisma.event.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 })

    // create archived event
    const archived = await prisma.archivedEvent.create({
      data: {
        name: existing.name,
        date: existing.date,
        time: existing.time,
        location: existing.location,
        attendees: existing.attendees,
        status: existing.status,
        type: existing.type ?? '',
        image: existing.image ?? '',
        createdAt: existing.createdAt,
        updatedAt: existing.updatedAt,
        archivedBy: user
      }
    })

    await prisma.event.delete({ where: { id } })

    // Add audit log
    await prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'Event',
        entityId: id,
        details: JSON.stringify({
          archivedId: archived.id,
          event: {
            name: existing.name,
            date: existing.date,
            location: existing.location,
            type: existing.type,
            image: existing.image
          }
        }),
        user: user
      }
    })

    return NextResponse.json({ success: true, data: archived, message: 'Event archived successfully' })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to archive event' }, { status: 500 })
  }
}
