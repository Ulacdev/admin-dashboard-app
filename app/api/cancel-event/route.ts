import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const { eventId } = await request.json();

        if (!eventId) {
            return NextResponse.json(
                { success: false, error: "Event ID is required" },
                { status: 400 }
            );
        }

        // Get the current user (replace with actual authentication logic)
        const user = request.headers.get("x-user-email"); // Example: Replace with your auth system

        if (!user) {
            return NextResponse.json(
                { success: false, error: "User not authenticated" },
                { status: 401 }
            );
        }

        // Find the participant record for this user and event
        const participant = await prisma.participant.findFirst({
            where: {
                eventId: eventId,
                email: user, // Replace with actual user identifier
            },
        });

        if (!participant) {
            return NextResponse.json(
                { success: false, error: "You are not registered for this event" },
                { status: 404 }
            );
        }

        // Update the participant status to cancelled
        await prisma.participant.update({
            where: { id: participant.id },
            data: { status: "Cancelled" },
        });

        // Optionally, decrease the event attendee count
        const event = await prisma.event.findUnique({ where: { id: eventId } });

        if (event && typeof event.attendees === "number") {
            await prisma.event.update({
                where: { id: eventId },
                data: {
                    attendees: {
                        decrement: 1,
                    },
                },
            });
        }

        // Add audit log
        await prisma.auditLog.create({
            data: {
                action: "CANCEL_REGISTRATION",
                entity: "Participant",
                entityId: participant.id,
                details: JSON.stringify({
                    eventId: eventId,
                    participantId: participant.id,
                    previousStatus: participant.status,
                }),
                user: user, // Replace with actual user identifier
            },
        });

        return NextResponse.json({
            success: true,
            message: "Event registration cancelled successfully",
        });
    } catch (error) {
        console.error("Cancel event error:", error);
        return NextResponse.json(
            { success: false, error: "Failed to cancel event registration" },
            { status: 500 }
        );
    }
}
