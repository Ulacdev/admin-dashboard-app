import { NextRequest, NextResponse } from "next/server"
import { deleteEntityPermanently } from '@/lib/archive'

// Handler for /api/archive/[id]/delete
export async function DELETE(request: NextRequest, context: any) {
    try {
        const rawParams = context?.params
        const params = rawParams && typeof rawParams.then === 'function' ? await rawParams : rawParams
        const id = params?.id

        if (!id) return NextResponse.json({ success: false, error: 'Archive ID is required' }, { status: 400 })

        // Use shared deletion helper which also writes the audit log
        const result = await deleteEntityPermanently(id, 'admin')
        if (!result.success) {
            return NextResponse.json({ success: false, error: 'No entity found to delete' }, { status: 404 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('Failed to delete archived item:', error)
        return NextResponse.json({ success: false, error: 'Failed to delete archived item' }, { status: 500 })
    }
}
