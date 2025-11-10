const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
    const tables = [
        { name: 'User', plural: 'users' },
        { name: 'Event', plural: 'events' },
        { name: 'Participant', plural: 'participants' },
        { name: 'FinancialRecord', plural: 'financialRecords' },
        { name: 'Message', plural: 'messages' },
        { name: 'ArchivedEvent', plural: 'archivedEvents' },
        { name: 'AuditLog', plural: 'auditLogs' },
        { name: 'Setting', plural: 'settings' },
    ]

    console.log('\nDatabase quick view:')

    for (const t of tables) {
        try {
            const count = await prisma[t.name.toLowerCase()].count()
            console.log(`\n${t.name}: ${count}`)

            const rows = await prisma[t.name.toLowerCase()].findMany({ take: 5 })
            console.log(JSON.stringify(rows, null, 2))
        } catch (e) {
            // if table doesn't exist or client method missing, try alternative dynamic access via prisma[<model>]
            try {
                const count = await prisma.$queryRaw`SELECT COUNT(*) as cnt FROM "${t.name}"`
                console.log(`\n${t.name}:`, count)
            } catch (err) {
                // ignore
            }
        }
    }
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error('Failed to show DB contents:', e)
        await prisma.$disconnect()
        process.exit(1)
    })
