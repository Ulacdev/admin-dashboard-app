import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
    // Get the pathname of the request (e.g. /admin/dashboard)
    const path = request.nextUrl.pathname

    // Allow access to the landing page (root route)
    if (path === '/') {
        return NextResponse.next()
    }

    // Public routes that don't require authentication
    const publicRoutes = ['/login', '/register', '/about', '/contact', '/events']
    if (publicRoutes.includes(path) || path.startsWith('/events/')) {
        return NextResponse.next()
    }

    // Define admin routes that require admin role
    const adminRoutes = [
        '/admin',
        '/api/users',
        '/api/dashboard',
        '/api/audit-trail',
        '/api/settings',
        '/api/financial',
        '/api/messages',
        '/api/reports',
        '/api/archive'
    ]

    // Check if the current path is an admin route
    const isAdminRoute = adminRoutes.some(route => path.startsWith(route))

    if (isAdminRoute) {
        // Check if user is logged in and is admin
        const adminCookie = request.cookies.get('admin_session')
        const userCookie = request.cookies.get('user')
        if (!adminCookie && !userCookie) {
            // For API requests, return a JSON 401 so the client can handle it cleanly
            if (path.startsWith('/api')) {
                return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 })
            }
            // For page requests, redirect to login
            return NextResponse.redirect(new URL('/', request.url))
        }

        let user = null
        try {
            if (adminCookie) {
                user = JSON.parse(adminCookie.value)
            } else if (userCookie) {
                user = JSON.parse(userCookie.value)
            }
            if (!user || user.role !== 'admin') {
                if (path.startsWith('/api')) {
                    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
                }
                // Redirect to user dashboard if not admin
                return NextResponse.redirect(new URL('/', request.url))
            }
        } catch (error) {
            // Invalid user data
            if (path.startsWith('/api')) {
                return NextResponse.json({ success: false, error: 'Invalid auth data' }, { status: 401 })
            }
            return NextResponse.redirect(new URL('/', request.url))
        }
    }

    // Define user routes that require participant role
    const userRoutes = ['/user', '/api/user', '/api/join-event']

    // Allow GET /api/participants without authentication (public access)
    if (path === '/api/participants' && request.method === 'GET') {
        return NextResponse.next()
    }

    // Allow GET /api/events without authentication (public access for landing page)
    if (path === '/api/events' && request.method === 'GET') {
        return NextResponse.next()
    }

    // Check if the current path is a user route
    const isUserRoute = userRoutes.some(route => path.startsWith(route))

    if (isUserRoute) {
        // Check if user is logged in and is a participant
        const userCookie = request.cookies.get('user_session')
        if (!userCookie) {
            // For API requests, return a JSON 401 so the client can handle it cleanly
            if (path.startsWith('/api')) {
                return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 })
            }
            // For page requests, redirect to login
            return NextResponse.redirect(new URL('/', request.url))
        }

        try {
            const user = JSON.parse(userCookie.value)
            if (user.role !== 'participant') {
                if (path.startsWith('/api')) {
                    return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
                }
                // Redirect to admin dashboard if not a participant
                return NextResponse.redirect(new URL('/admin', request.url))
            }
        } catch (error) {
            // Invalid user data
            if (path.startsWith('/api')) {
                return NextResponse.json({ success: false, error: 'Invalid auth data' }, { status: 401 })
            }
            return NextResponse.redirect(new URL('/', request.url))
        }
    }

    // Allow request to proceed
    return NextResponse.next()
}

export const config = {
    matcher: [
        '/admin/:path*',
        '/user/:path*',
        '/api/users/:path*',
        '/api/events/:path*',
        '/api/dashboard/:path*',
        '/api/audit-trail/:path*',
        '/api/settings/:path*',
        '/api/financial/:path*',
        '/api/messages/:path*',
        '/api/reports/:path*',
        '/api/archive/:path*',
        '/api/user/:path*',
        '/api/participants/:path*',
        '/api/join-event/:path*',
    ],
}
