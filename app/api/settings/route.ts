import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

function isAdmin(request: NextRequest) {
    const secret = process.env.ADMIN_SECRET
    if (!secret) return true
    const header = request.headers.get('x-admin-secret')
    return header === secret
}

// Return settings (single-row) or create defaults
export async function GET() {
    try {
        let setting = await prisma.setting.findFirst()
        if (!setting) {
            setting = await prisma.setting.create({
                data: {
                    systemTitle: 'Event Management System'
                },
            })
        }
        return NextResponse.json({ success: true, data: setting })
    } catch (error) {
        console.error('GET settings error:', error)
        return NextResponse.json({ success: false, error: 'Failed to load settings' }, { status: 500 })
    }
}

export async function PUT(request: NextRequest) {
    try {
        if (!isAdmin(request)) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        const body = await request.json()
        const existing = await prisma.setting.findFirst()
        const userHeader = request.headers.get('x-user-email') || request.headers.get('x-user') || 'system'

        if (existing) {
            const before = { ...existing }
            const updated = await prisma.setting.update({ where: { id: existing.id }, data: { ...body } })

            // Audit log the update with before/after
            try {
                await prisma.auditLog.create({
                    data: {
                        action: 'UPDATE',
                        entity: 'Setting',
                        entityId: existing.id,
                        details: JSON.stringify({ before, after: updated }),
                        user: userHeader,
                    }
                })
            } catch (e) {
                console.warn('Failed to write audit log for settings update', e)
            }

            return NextResponse.json({ success: true, data: updated })
        }

        const created = await prisma.setting.create({ data: { ...body } })
        try {
            await prisma.auditLog.create({
                data: {
                    action: 'CREATE',
                    entity: 'Setting',
                    entityId: created.id,
                    details: JSON.stringify({ after: created }),
                    user: userHeader,
                }
            })
        } catch (e) {
            console.warn('Failed to write audit log for settings create', e)
        }

        return NextResponse.json({ success: true, data: created })
    } catch (error) {
        console.error('PUT settings error:', error)
        return NextResponse.json({ success: false, error: 'Failed to update settings' }, { status: 500 })
    }
}

export async function POST(request: NextRequest) {
    try {
        if (!isAdmin(request)) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        const body = await request.json()
        const created = await prisma.setting.create({ data: { ...body } })
        return NextResponse.json({ success: true, data: created }, { status: 201 })
    } catch (error) {
        console.error('POST settings error:', error)
        return NextResponse.json({ success: false, error: 'Failed to create settings' }, { status: 500 })
    }
}

export async function DELETE(request: NextRequest) {
    try {
        // Reset to defaults — require admin
        if (!isAdmin(request)) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
        const existing = await prisma.setting.findFirst()
        const userHeader = request.headers.get('x-user-email') || request.headers.get('x-user') || 'system'

        const defaults: any = {
            systemTitle: 'Event Management System',
            systemEmail: '',
            systemPhone: '',
            timezone: 'UTC',
            language: 'English',
            logoUrl: null,
            faviconUrl: null,
            theme: 'system',
            iconSize: 32,
        }

        if (existing) {
            const before = { ...existing }
            const updated = await prisma.setting.update({ where: { id: existing.id }, data: defaults })

            try {
                await prisma.auditLog.create({
                    data: {
                        action: 'RESET',
                        entity: 'Setting',
                        entityId: existing.id,
                        details: JSON.stringify({ before, after: updated }),
                        user: userHeader,
                    }
                })
            } catch (e) {
                console.warn('Failed to write audit log for settings reset', e)
            }

            return NextResponse.json({ success: true, data: updated })
        }

        const created = await prisma.setting.create({ data: defaults })
        try {
            await prisma.auditLog.create({
                data: {
                    action: 'CREATE',
                    entity: 'Setting',
                    entityId: created.id,
                    details: JSON.stringify({ after: created }),
                    user: userHeader,
                }
            })
        } catch (e) {
            console.warn('Failed to write audit log for settings create', e)
        }

        return NextResponse.json({ success: true, data: created })
    } catch (error) {
        console.error('DELETE settings error:', error)
        return NextResponse.json({ success: false, error: 'Failed to reset settings' }, { status: 500 })
    }
}
