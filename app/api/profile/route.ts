import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function GET(request: NextRequest) {
    try {
        // Get user session from cookie
        const userSessionCookie = request.cookies.get('user_session')?.value

        if (!userSessionCookie) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            )
        }

        let session
        try {
            session = JSON.parse(userSessionCookie)
        } catch (error) {
            return NextResponse.json(
                { success: false, error: "Invalid session" },
                { status: 401 }
            )
        }

        if (!session) {
          return NextResponse.json(
            { success: false, error: "Unauthorized" },
            { status: 401 }
          )
        }

        // Try to find user in User table first (for admin users)
        let user = await prisma.user.findUnique({
            where: { id: session.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                status: true,
                createdAt: true
            }
        })

        if (user) {
            // Return user data in participant-compatible format
            return NextResponse.json({
                success: true,
                data: {
                    id: user.id,
                    fullName: user.name,
                    email: user.email,
                    contact: user.phone,
                    institution: null,
                    status: user.status,
                    createdAt: user.createdAt
                }
            })
        }

        // If not found in User table, try Participant table
        const participant = await prisma.participant.findUnique({
            where: { id: session.id },
            select: {
                id: true,
                fullName: true,
                email: true,
                contact: true,
                institution: true,
                status: true,
                createdAt: true
            }
        })

        if (!participant) {
            return NextResponse.json(
                { success: false, error: "User not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({
            success: true,
            data: participant
        })

    } catch (error) {
        console.error("Profile fetch error:", error)
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        )
    }
}

export async function PUT(request: NextRequest) {
    try {
        // Get user session from cookie
        const userSessionCookie = request.cookies.get('user_session')?.value

        if (!userSessionCookie) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            )
        }

        let session
        try {
            session = JSON.parse(userSessionCookie)
        } catch (error) {
            return NextResponse.json(
                { success: false, error: "Invalid session" },
                { status: 401 }
            )
        }

        if (!session) {
          return NextResponse.json(
            { success: false, error: "Unauthorized" },
            { status: 401 }
          )
        }

        const { fullName, contact, institution, currentPassword, newPassword } = await request.json()

        // Validate required fields
        if (!fullName) {
            return NextResponse.json(
                { success: false, error: "Full name is required" },
                { status: 400 }
            )
        }

        // Try to find user in User table first (for admin users)
        let user = await prisma.user.findUnique({
            where: { id: session.id }
        })

        if (user) {
            // Update user data
            const updateData: any = {
                name: fullName,
                phone: contact,
                updatedAt: new Date()
            }

            if (newPassword) {
                if (!currentPassword) {
                    return NextResponse.json(
                        { success: false, error: "Current password is required to change password" },
                        { status: 400 }
                    )
                }

                const isValidPassword = await bcrypt.compare(currentPassword, user.password)
                if (!isValidPassword) {
                    return NextResponse.json(
                        { success: false, error: "Current password is incorrect" },
                        { status: 400 }
                    )
                }

                if (newPassword.length < 6) {
                    return NextResponse.json(
                        { success: false, error: "New password must be at least 6 characters long" },
                        { status: 400 }
                    )
                }

                updateData.password = await bcrypt.hash(newPassword, 12)
            }

            const updatedUser = await prisma.user.update({
                where: { id: session.id },
                data: updateData,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    role: true,
                    status: true,
                    updatedAt: true
                }
            })

            return NextResponse.json({
                success: true,
                message: "Profile updated successfully",
                data: {
                    id: updatedUser.id,
                    fullName: updatedUser.name,
                    email: updatedUser.email,
                    contact: updatedUser.phone,
                    institution: null,
                    status: updatedUser.status,
                    updatedAt: updatedUser.updatedAt
                }
            })
        }

        // If not found in User table, try Participant table
        const participant = await prisma.participant.findUnique({
            where: { id: session.id }
        })

        if (!participant) {
            return NextResponse.json(
                { success: false, error: "User not found" },
                { status: 404 }
            )
        }

        // Update participant data
        const updateData: any = {
            fullName,
            contact,
            institution,
            updatedAt: new Date()
        }

        if (newPassword) {
            if (!currentPassword) {
                return NextResponse.json(
                    { success: false, error: "Current password is required to change password" },
                    { status: 400 }
                )
            }

            const isValidPassword = await bcrypt.compare(currentPassword, participant.password)
            if (!isValidPassword) {
                return NextResponse.json(
                    { success: false, error: "Current password is incorrect" },
                    { status: 400 }
                )
            }

            if (newPassword.length < 6) {
                return NextResponse.json(
                    { success: false, error: "New password must be at least 6 characters long" },
                    { status: 400 }
                )
            }

            updateData.password = await bcrypt.hash(newPassword, 12)
        }

        const updatedParticipant = await prisma.participant.update({
            where: { id: session.id },
            data: updateData,
            select: {
                id: true,
                fullName: true,
                email: true,
                contact: true,
                institution: true,
                status: true,
                updatedAt: true
            }
        })

        return NextResponse.json({
            success: true,
            message: "Profile updated successfully",
            data: updatedParticipant
        })

    } catch (error) {
        console.error("Profile update error:", error)
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        )
    }
}
