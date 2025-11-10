import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

async function authenticateAdmin() {
  const cookieStore = await cookies();
  const adminSession = cookieStore.get("admin_session")?.value;
  const userSession = cookieStore.get("user_session")?.value;

  if (!adminSession && !userSession) {
    return null;
  }

  try {
    const sessionValue = adminSession || userSession;
    if (sessionValue) {
      const session = JSON.parse(sessionValue);
      if (session.role === 'admin') {
        return session;
      }
    }
  } catch (error) {
    console.error('Session parsing error:', error);
  }

  return null;
}

export async function GET() {
  try {
    // Allow public access for landing page - no authentication required
    // const admin = await authenticateAdmin();
    // if (!admin) {
    //   return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    // }
    const participants = await prisma.participant.findMany({
      where: { isArchived: false },
      select: {
        id: true,
        fullName: true,
        email: true,
        contact: true,
        status: true,
        createdAt: true,
        eventId: true,
        source: true,
        Event: {
          select: {
            id: true,
            name: true
          }
        },
        registrations: {
          select: {
            id: true,
            eventId: true,
            status: true,
            createdAt: true,
            event: {
              select: {
                id: true,
                name: true,
                date: true,
                time: true,
                location: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    return NextResponse.json({ success: true, data: participants });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to fetch participants' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await authenticateAdmin();
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    const created = await prisma.participant.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        password: data.password || 'defaultpassword', // Provide default password if not provided
        status: data.status || 'PendingApproval',
        source: 'admin',
        contact: data.contact || null,
        institution: data.institution || null,
        eventId: data.eventId || null
      }
    });
    // Audit log for create
    await prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'Participant',
        entityId: created.id,
        details: JSON.stringify(created),
        user: data.user || 'admin@eventmis.com'
      }
    });
    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to create participant' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const admin = await authenticateAdmin();
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();
    if (!data.id) {
      return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 });
    }
    const existing = await prisma.participant.findUnique({ where: { id: data.id } })
    if (!existing) return NextResponse.json({ success: false, error: 'Participant not found' }, { status: 404 })

    const updated = await prisma.participant.update({
      where: { id: data.id },
      data: {
        fullName: data.fullName,
        email: data.email,
        status: data.status,
        contact: data.contact || null,
        institution: data.institution || null,
        eventId: data.eventId || null
      }
    });
    // Audit log for update
    await prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'Participant',
        entityId: data.id,
        details: JSON.stringify({ before: existing, after: updated }),
        user: data.user || 'admin@eventmis.com'
      }
    });
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to update participant' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await authenticateAdmin();
    if (!admin) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: 'ID required' }, { status: 400 });
    }
    const existing = await prisma.participant.findUnique({ where: { id } })
    if (!existing) return NextResponse.json({ success: false, error: 'Participant not found' }, { status: 404 })

    const userParam = searchParams.get('user') || 'admin@eventmis.com'

    // Delete from main table completely
    await prisma.participant.delete({
        where: { id }
    })

    // Also create archive record for backup
    const archived = await prisma.archive.create({
        data: {
            type: 'participant',
            name: existing.fullName,
            email: existing.email,
            details: JSON.stringify(existing),
            archivedBy: userParam
        }
    })

    await prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'Participant',
        entityId: id,
        details: JSON.stringify({ archivedId: archived.id, participant: existing }),
        user: userParam
      }
    })

    return NextResponse.json({ success: true, data: archived })
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ success: false, error: 'Failed to delete participant' }, { status: 500 });
  }
}
