import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
    try {
        const { email, password } = await request.json()
        console.log('[login] incoming payload:', { email: email ?? null })

        if (!email || !password) {
            return NextResponse.json(
                { success: false, error: 'Email and password are required' },
                { status: 400 }
            )
        }

        // First try to find user in User model (for admin)
        let user = await prisma.user.findUnique({ where: { email } })
        let participant: any = null
        let isParticipant = false

        if (!user) {
            // If not found in User model, try Participant model
            participant = await prisma.participant.findUnique({ where: { email } })
            if (participant) {
                isParticipant = true
            }
        }

        console.log('[login] user lookup result:', !!user, 'isParticipant:', isParticipant)

        // Compare provided password with stored hash (if present)
        const passwordMatches = !!((user || participant) && (user?.password || participant?.password)) && await bcrypt.compare(password, user?.password || participant?.password || '')
        console.log('[login] password comparison result:', passwordMatches)

        // Capture client information
        const clientInfo = {
            ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown',
            userAgent: request.headers.get('user-agent') || 'unknown'
        }

        // Log login attempt
        await prisma.auditLog.create({
            data: {
                action: 'LOGIN_ATTEMPT',
                entity: 'User',
                details: JSON.stringify({
                    email,
                    success: passwordMatches,
                    clientInfo
                }),
                user: email,
                ipAddress: clientInfo.ip,
                userAgent: clientInfo.userAgent
            }
        })

        if ((!user && !participant) || !passwordMatches) {
            return NextResponse.json(
                { success: false, error: 'Invalid email or password' },
                { status: 401 }
            )
        }

        // Allow login for participants with PendingApproval status - they can view their status
        // Only block Rejected participants

        if (isParticipant && participant.status === 'Rejected') {
            return NextResponse.json(
                { success: false, error: 'Your account has been rejected. Please contact the administrator.' },
                { status: 403 }
            )
        }

        // Determine the authenticated user (either admin user or participant)
        const authenticatedUser = user || participant;
        if (!authenticatedUser) {
            return NextResponse.json(
                { success: false, error: 'Invalid email or password' },
                { status: 401 }
            )
        }

        // Add audit log for login
        await prisma.auditLog.create({
            data: {
                action: 'LOGIN',
                entity: 'User',
                entityId: authenticatedUser.id,
                details: JSON.stringify({
                    email: authenticatedUser.email,
                    role: isParticipant ? 'participant' : (authenticatedUser as any).role,
                    success: true
                }),
                user: authenticatedUser.email
            }
        })

        const response = NextResponse.json({
            success: true,
            user: {
                id: authenticatedUser.id,
                name: isParticipant ? (authenticatedUser as any).fullName : (authenticatedUser as any).name,
                email: authenticatedUser.email,
                phone: (authenticatedUser as any).phone,
                role: isParticipant ? 'participant' : (authenticatedUser as any).role,
            },
        });

        // Set role-specific cookie for authentication (don't clear existing sessions)
        if (!isParticipant && (authenticatedUser as any).role === 'admin') {
            response.cookies.set({
                name: 'admin_session',
                value: JSON.stringify({
                    id: authenticatedUser.id,
                    name: (authenticatedUser as any).name,
                    email: authenticatedUser.email,
                    role: (authenticatedUser as any).role,
                }),
                secure: process.env.NODE_ENV === 'production',
                path: '/',
                maxAge: 60 * 60 * 24 * 7, // 1 week
            });
        } else {
            response.cookies.set({
                name: 'user_session',
                value: JSON.stringify({
                    id: authenticatedUser.id,
                    name: isParticipant ? (authenticatedUser as any).fullName : (authenticatedUser as any).name,
                    email: authenticatedUser.email,
                    role: isParticipant ? 'participant' : (authenticatedUser as any).role,
                }),
                secure: process.env.NODE_ENV === 'production',
                path: '/',
                maxAge: 60 * 60 * 24 * 7, // 1 week
            });
            console.log("Setting user session cookie:", {
                id: authenticatedUser.id,
                name: isParticipant ? (authenticatedUser as any).fullName : (authenticatedUser as any).name,
                email: authenticatedUser.email,
                role: isParticipant ? 'participant' : (authenticatedUser as any).role,
            });
        }

        return response
    } catch (error) {
        console.error('Login error:', error)
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        )
    }
}
