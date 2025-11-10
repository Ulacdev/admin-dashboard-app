import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

export async function main() {
    // Create admin user
    const adminPassword = bcrypt.hashSync('admin123', 10)
    const admin = await prisma.user.upsert({
        where: { email: 'admin@eventmis.com' },
        update: {
            password: adminPassword,
            role: 'admin',
            status: 'active',
        },
        create: {
            name: 'Admin User',
            email: 'admin@eventmis.com',
            password: adminPassword,
            role: 'admin',
            status: 'active',
            phone: '+1234567890',
        },
    })

    console.log('Admin user created:', admin)

    // Create some sample events
    const event1 = await prisma.event.upsert({
        where: { id: 'event1' },
        update: {},
        create: {
            id: 'event1',
            name: 'Tech Conference 2025',
            date: '2025-03-15',
            time: '10:00 AM',
            location: 'Convention Center',
            attendees: 150,
            status: 'active',
            type: 'conference',
            image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=400&fit=crop',
        },
    })

    // Create or update system settings with all fields populated
    const settings = await prisma.setting.upsert({
        where: { id: 'settings' },
        update: {
            systemTitle: 'EventMIS Admin Dashboard',
            systemEmail: 'admin@eventmis.com',
            systemPhone: '+1 (555) 123-4567',
            timezone: 'UTC',
            logoUrl: '/logo.svg',
            faviconUrl: '/favicon.ico',
            iconSize: 32,
        },
        create: {
            id: 'settings',
            systemTitle: 'EventMIS Admin Dashboard',
            systemEmail: 'admin@eventmis.com',
            systemPhone: '+1 (555) 123-4567',
            timezone: 'UTC',
            logoUrl: '/logo.svg',
            faviconUrl: '/favicon.ico',
            iconSize: 32,
        },
    })

    const event2 = await prisma.event.upsert({
        where: { id: 'event2' },
        update: {},
        create: {
            id: 'event2',
            name: 'Workshop: React Best Practices',
            date: '2025-04-20',
            time: '2:00 PM',
            location: 'Online',
            attendees: 50,
            status: 'active',
            type: 'workshop',
            image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&h=400&fit=crop',
        },
    })

    // Create sample participants (skip this section as requested)
    console.log('Skipping participant creation - only admin user and events will be seeded')

    // Create sample financial records
    await prisma.financialRecord.create({
        data: {
            category: 'Venue Rental',
            amount: 5000.00,
            date: new Date('2025-03-01'),
        },
    })
    await prisma.financialRecord.create({
        data: {
            category: 'Catering',
            amount: 2000.00,
            date: new Date('2025-03-10'),
        },
    })
    await prisma.financialRecord.create({
        data: {
            category: 'Marketing',
            amount: 1500.00,
            date: new Date('2025-02-15'),
        },
    })

    // Create sample messages
    await prisma.message.createMany({
        data: [
            {
                recipient: 'admin@eventmis.com',
                subject: 'Event Registration Confirmation',
                body: 'Thank you for registering for Tech Conference 2025. Your registration has been confirmed.',
                type: 'confirmation',
                read: false,
            },
            {
                recipient: 'admin@eventmis.com',
                subject: 'Payment Received',
                body: 'We have received your payment for the workshop. See you there!',
                type: 'notification',
                read: true,
            },
        ],
    })

    // Note: Settings are already created above with all fields populated

    console.log('Database seeded successfully')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })


