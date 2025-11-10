// Simple smoke test for settings endpoints
// Usage: node scripts/test-settings.js  (ensure dev server is running at http://localhost:3000)

const BASE = process.env.BASE || 'http://localhost:3000'
const ADMIN_SECRET = process.env.ADMIN_SECRET || ''

async function run() {
    console.log('BASE:', BASE)

    try {
        console.log('\n1) GET /api/settings')
        let r = await fetch(BASE + '/api/settings')
        console.log('status', r.status)
        try { console.log(await r.json()) } catch (e) { console.log(await r.text()) }

        console.log('\n2) POST /api/settings/upload (small 1x1 PNG)')
        const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAn8B9x2gYwAAAABJRU5ErkJggg=='
        r = await fetch(BASE + '/api/settings/upload', {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, ADMIN_SECRET ? { 'x-admin-secret': ADMIN_SECRET } : {}),
            body: JSON.stringify({ filename: 'test-logo.png', base64: tinyPng }),
        })
        console.log('status', r.status)
        let json
        try { json = await r.json(); console.log(json) } catch (e) { console.log(await r.text()) }

        const logoUrl = json && json.url ? json.url : '/uploads/test-logo.png'

        console.log('\n3) PUT /api/settings')
        const payload = { systemTitle: 'AutoTest Title', logoUrl, theme: 'dark' }
        r = await fetch(BASE + '/api/settings', {
            method: 'PUT',
            headers: Object.assign({ 'Content-Type': 'application/json' }, ADMIN_SECRET ? { 'x-admin-secret': ADMIN_SECRET } : {}),
            body: JSON.stringify(payload),
        })
        console.log('status', r.status)
        try { console.log(await r.json()) } catch (e) { console.log(await r.text()) }

        console.log('\nDone')
    } catch (err) {
        console.error('Error during tests', err)
        process.exitCode = 1
    }
}

run()
