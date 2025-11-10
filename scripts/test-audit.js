const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
    try {
        const res = await prisma.auditLog.create({
            data: {
                action: 'TEST_CREATE',
                entity: 'User',
                details: JSON.stringify({ test: true }),
                user: 'admin@eventmis.com',
                ipAddress: '127.0.0.1',
                userAgent: 'cli'
            }
        })
        console.log('Created audit log:', res)
    } catch (e) {
        console.error('Error creating audit log:', e)
    } finally {
        await prisma.$disconnect()
    }
}

main()
