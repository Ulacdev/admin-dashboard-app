import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
    console.log('Users:')
    const users = await prisma.user.findMany()
    console.log(users)

    console.log('Events:')
    const events = await prisma.event.findMany()
    console.log(events)

    console.log('Participants:')
    const participants = await prisma.participant.findMany()
    console.log(participants)

    console.log('FinancialRecords:')
    const financialRecords = await prisma.financialRecord.findMany()
    console.log(financialRecords)

    console.log('Messages:')
    const messages = await prisma.message.findMany()
    console.log(messages)

    console.log('ArchivedEvents: (removed - now using unified Archive table)')

    console.log('AuditLogs:')
    const auditLogs = await prisma.auditLog.findMany()
    console.log(auditLogs)

    console.log('Settings:')
    const settings = await prisma.setting.findMany()
    console.log(settings)

    await prisma.$disconnect()
}

main()
