import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const ALLOWED_MIMES = [
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/svg+xml'
]
const MAX_BYTES = 2 * 1024 * 1024 // 2MB

function isAdmin(request: NextRequest) {
    const secret = process.env.ADMIN_SECRET
    if (!secret) return true // dev: no secret configured => allow
    const header = request.headers.get('x-admin-secret')
    return header === secret
}

export async function POST(request: NextRequest) {
    try {
        if (!isAdmin(request)) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

        const body = await request.json()
        const { filename, base64 } = body || {}
        if (!filename || !base64) {
            return NextResponse.json({ success: false, error: 'filename and base64 required' }, { status: 400 })
        }

        // require data URL prefix to validate mime
        const matches = base64.match(/^data:(.+);base64,(.+)$/)
        if (!matches) return NextResponse.json({ success: false, error: 'base64 must be a data URL with mime type' }, { status: 400 })

        const mime = matches[1]
        const data = matches[2]
        if (!ALLOWED_MIMES.includes(mime)) return NextResponse.json({ success: false, error: 'Unsupported file type' }, { status: 400 })

        const buffer = Buffer.from(data, 'base64')
        if (buffer.byteLength > MAX_BYTES) return NextResponse.json({ success: false, error: 'File too large (max 2MB)' }, { status: 413 })

        // create uploads dir if missing
        const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
        if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

        // sanitize and avoid collisions
        const base = filename.replace(/[^a-zA-Z0-9._-]/g, '_')
        const timestamp = Date.now()
        const safeFilename = `${timestamp}-${base}`
        const outPath = path.join(uploadsDir, safeFilename)
        fs.writeFileSync(outPath, buffer as any)

        const publicUrl = `/uploads/${safeFilename}`
        return NextResponse.json({ success: true, url: publicUrl })
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message || String(err) }, { status: 500 })
    }
}
