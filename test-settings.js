const { PrismaClient } = require('@prisma/client')

async function main() {
    const prisma = new PrismaClient({
        log: ['query', 'error', 'warn'],
    })
    try {
        const setting = await prisma.setting.findFirst()
        console.log('Setting:', setting)
    } catch (error) {
        console.error('Error:', error)
    } finally {
        await prisma.$disconnect()
    }
}

main()
