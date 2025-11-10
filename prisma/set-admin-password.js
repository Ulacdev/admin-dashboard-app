const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

    ; (async () => {
        try {
            const plain = 'admin123'
            const hashed = bcrypt.hashSync(plain, 10)

            const u = await prisma.user.upsert({
                where: { email: 'admin@eventmis.com' },
                update: { password: hashed, name: 'Admin User', role: 'admin', status: 'active' },
                create: { email: 'admin@eventmis.com', password: hashed, name: 'Admin User', role: 'admin', status: 'active' },
            })
            console.log('admin upserted:', u)
        } catch (e) {
            console.error('Failed to upsert admin:', e)
            process.exit(1)
        } finally {
            await prisma.$disconnect()
        }
    })()
