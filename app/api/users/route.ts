import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function GET(request: NextRequest) {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                status: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        })

        return NextResponse.json({ success: true, data: users })
    } catch (error) {
        console.error('GET /api/users error:', error)
        return NextResponse.json({ success: false, error: 'Failed to fetch users' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { name, email, role = 'Staff', status = 'Active', password } = body

        if (!name || !email) {
            return NextResponse.json({ success: false, error: 'Name and email are required' }, { status: 400 })
        }

        // default password if not provided
        const plainPassword = password || 'admin123'
        const hashed = await bcrypt.hash(plainPassword, 10)

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashed,
                role,
                status,
            },
        })

        // Audit log for creation
        await prisma.auditLog.create({
            data: {
                action: 'CREATE',
                entity: 'User',
                entityId: user.id,
                details: JSON.stringify({ name: user.name, email: user.email, role: user.role, status: user.status }),
                user: body.user || email
            }
        })

        return NextResponse.json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, createdAt: user.createdAt } })
    } catch (error: any) {
        console.error('POST /api/users error:', error)
        const msg = error?.code === 'P2002' ? 'Email already exists' : 'Failed to create user'
        return NextResponse.json({ success: false, error: msg }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json()
        const { id, name, email, role, status, password } = body

        if (!id) return NextResponse.json({ success: false, error: 'User id is required' }, { status: 400 })

        const data: any = {}
        if (name) data.name = name
        if (email) data.email = email
        if (role) data.role = role
        if (status) data.status = status
        if (password) data.password = await bcrypt.hash(password, 10)

        const existing = await prisma.user.findUnique({ where: { id } })
        if (!existing) return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })

        const user = await prisma.user.update({ where: { id }, data })

        // Audit log for update
        await prisma.auditLog.create({
            data: {
                action: 'UPDATE',
                entity: 'User',
                entityId: id,
                details: JSON.stringify({ before: { name: existing.name, email: existing.email, role: existing.role, status: existing.status }, after: { name: user.name, email: user.email, role: user.role, status: user.status } }),
                user: body.user || user.email
            }
        })

        return NextResponse.json({ success: true, data: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, createdAt: user.createdAt } })
    } catch (error: any) {
        console.error('PUT /api/users error:', error)
        const msg = error?.code === 'P2025' ? 'User not found' : 'Failed to update user'
        return NextResponse.json({ success: false, error: msg }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const url = new URL(request.url)
        const id = url.searchParams.get('id')
        if (!id) return NextResponse.json({ success: false, error: 'User id is required' }, { status: 400 })

        const existing = await prisma.user.findUnique({ where: { id } })
        if (!existing) return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 })

        const userParam = url.searchParams.get('user') || 'admin@eventmis.com'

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
                archivedBy: userParam
            }
        })

        await prisma.auditLog.create({
            data: {
                action: 'DELETE',
                entity: 'User',
                entityId: id,
                details: JSON.stringify({ archivedId: archived.id, user: existing }),
                user: userParam
            }
        })

        return NextResponse.json({ success: true, data: archived })
    } catch (error: any) {
        console.error('DELETE /api/users error:', error)
        const msg = error?.code === 'P2025' ? 'User not found' : 'Failed to delete user'
        return NextResponse.json({ success: false, error: msg }, { status: 500 })
    }
}
