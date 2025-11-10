import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(request: NextRequest) {
  try {
    const { fullName, email, password, contact, institution } = await request.json()

    // Validate required fields
    if (!fullName || !email || !password) {
      return NextResponse.json(
        { success: false, error: "Full name, email, and password are required" },
        { status: 400 }
      )
    }

    // Check if participant already exists
    const existingParticipant = await prisma.participant.findUnique({
      where: { email }
    })

    if (existingParticipant) {
      return NextResponse.json(
        { success: false, error: "Email already registered" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create participant
    const participant = await prisma.participant.create({
      data: {
        fullName,
        email,
        password: hashedPassword,
        contact,
        institution,
        status: "PendingApproval",
        source: "registered"
      }
    })

    // Create notification for admin approval
    await prisma.notification.create({
      data: {
        userId: participant.id,
        title: "Registration Submitted",
        message: "Your registration has been submitted and is pending admin approval."
      }
    })

    return NextResponse.json({
      success: true,
      message: "Registration successful. Please wait for admin approval.",
      data: {
        id: participant.id,
        fullName: participant.fullName,
        email: participant.email,
        status: participant.status
      }
    })

  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    )
  }
}
