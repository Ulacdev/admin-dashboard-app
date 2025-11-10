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

export async function PUT(
    request: NextRequest,
    context: { params: Promise<{ registrationId: string }> }
) {
    try {
        const { registrationId } = await context.params;
        const admin = await authenticateAdmin();
        if (!admin) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        const data = await request.json();

        if (!data.status) {
            return NextResponse.json({ success: false, error: 'Status is required' }, { status: 400 });
        }

        // Get the existing registration
        const existing = await prisma.eventRegistration.findUnique({
            where: { id: registrationId },
            include: {
                participant: true,
                event: true
            }
        });

        if (!existing) {
            return NextResponse.json({ success: false, error: 'Registration not found' }, { status: 404 });
        }

        // Update the registration status
        const updated = await prisma.eventRegistration.update({
            where: { id: registrationId },
            data: {
                status: data.status,
                updatedAt: new Date()
            },
            include: {
                participant: true,
                event: true
            }
        });

        // Audit log for update
        await prisma.auditLog.create({
            data: {
                action: 'UPDATE',
                entity: 'EventRegistration',
                entityId: registrationId,
                details: JSON.stringify({
                    before: { status: existing.status },
                    after: { status: updated.status },
                    participantId: existing.participantId,
                    eventId: existing.eventId
                }),
                user: data.user || 'admin@eventmis.com'
            }
        });

        return NextResponse.json({ success: true, data: updated });
    } catch (error) {
        console.error('Error updating event registration:', error);
        return NextResponse.json({ success: false, error: 'Failed to update event registration' }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    context: { params: Promise<{ registrationId: string }> }
) {
    try {
        const { registrationId } = await context.params;
        const admin = await authenticateAdmin();
        if (!admin) {
            return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
        }

        // Get the existing registration for audit
        const existing = await prisma.eventRegistration.findUnique({
            where: { id: registrationId },
            include: {
                participant: true,
                event: true
            }
        });

        if (!existing) {
            return NextResponse.json({ success: false, error: 'Registration not found' }, { status: 404 });
        }

        // Delete the registration
        await prisma.eventRegistration.delete({
            where: { id: registrationId }
        });

        // Audit log for delete
        await prisma.auditLog.create({
            data: {
                action: 'DELETE',
                entity: 'EventRegistration',
                entityId: registrationId,
                details: JSON.stringify({
                    participantId: existing.participantId,
                    eventId: existing.eventId,
                    participantName: existing.participant.fullName,
                    eventName: existing.event.name
                }),
                user: 'admin@eventmis.com'
            }
        });

        return NextResponse.json({ success: true, message: 'Registration deleted successfully' });
    } catch (error) {
        console.error('Error deleting event registration:', error);
        return NextResponse.json({ success: false, error: 'Failed to delete event registration' }, { status: 500 });
    }
}
