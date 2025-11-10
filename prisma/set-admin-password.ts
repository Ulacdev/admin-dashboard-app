import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
; (async () => {
    try {
        const plain = 'admin123'
        const hashed = bcrypt.hashSync(plain, saltRounds)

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
