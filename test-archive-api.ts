import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function testArchiveAPI() {
    console.log('Testing archive API endpoints...')

    try {
        // Test archive endpoints
        console.log('\n1. Testing archive endpoints...')

        // Archive an event
        const event = await prisma.event.findFirst({ where: { isArchived: false } })
        if (event) {
            console.log(`Testing archive endpoint for event: ${event.name}`)
            // Simulate the archive endpoint logic
            await prisma.event.update({
                where: { id: event.id },
                data: { isArchived: true }
            })
            await prisma.archive.create({
                data: {
                    type: 'event',
                    name: event.name,
                    email: '',
                    details: JSON.stringify(event),
                    archivedBy: 'admin@eventmis.com'
                }
            })
            console.log('Event archived via API simulation')
        }

        // Archive a participant
        const participant = await prisma.participant.findFirst({ where: { isArchived: false } })
        if (participant) {
            console.log(`Testing archive endpoint for participant: ${participant.fullName}`)
            await prisma.participant.update({
                where: { id: participant.id },
                data: { isArchived: true }
            })
            await prisma.archive.create({
                data: {
                    type: 'participant',
                    name: participant.fullName,
                    email: participant.email,
                    details: JSON.stringify(participant),
                    archivedBy: 'admin@eventmis.com'
                }
            })
            console.log('Participant archived via API simulation')
        }

        // Archive a user
        const user = await prisma.user.findFirst({ where: { isArchived: false } })
        if (user) {
            console.log(`Testing archive endpoint for user: ${user.name}`)
            await prisma.user.update({
                where: { id: user.id },
                data: { isArchived: true }
            })
            await prisma.archive.create({
                data: {
                    type: 'user',
                    name: user.name,
                    email: user.email,
                    details: JSON.stringify(user),
                    archivedBy: 'admin@eventmis.com'
                }
            })
            console.log('User archived via API simulation')
        }

        // Archive a financial record
        const financial = await prisma.financialRecord.findFirst({ where: { isArchived: false } })
        if (financial) {
            console.log(`Testing archive endpoint for financial record: ${financial.category}`)
            await prisma.financialRecord.update({
                where: { id: financial.id },
                data: { isArchived: true }
            })
            await prisma.archive.create({
                data: {
                    type: 'financial',
                    name: financial.category,
                    email: '',
                    details: JSON.stringify(financial),
                    archivedBy: 'admin@eventmis.com'
                }
            })
            console.log('Financial record archived via API simulation')
        }

        // Test restore functionality
        console.log('\n2. Testing restore functionality...')

        const archivedRecord = await prisma.archive.findFirst()
        if (archivedRecord) {
            console.log(`Testing restore for archived ${archivedRecord.type}: ${archivedRecord.name}`)

            const details = archivedRecord.details as any || {}

            if (archivedRecord.type === 'event') {
                await prisma.event.update({
                    where: { id: details.id },
                    data: { isArchived: false }
                })
            } else if (archivedRecord.type === 'participant') {
                await prisma.participant.update({
                    where: { id: details.id },
                    data: { isArchived: false }
                })
            } else if (archivedRecord.type === 'user') {
                await prisma.user.update({
                    where: { id: details.id },
                    data: { isArchived: false }
                })
            } else if (archivedRecord.type === 'financial') {
                await prisma.financialRecord.update({
                    where: { id: details.id },
                    data: { isArchived: false }
                })
            }

            await prisma.archive.delete({ where: { id: archivedRecord.id } })
            console.log('Record restored successfully')
        }

        // Test permanent delete
        console.log('\n3. Testing permanent delete...')

        const anotherArchived = await prisma.archive.findFirst()
        if (anotherArchived) {
            console.log(`Testing permanent delete for archived ${anotherArchived.type}: ${anotherArchived.name}`)
            await prisma.archive.delete({ where: { id: anotherArchived.id } })
            console.log('Record permanently deleted')
        }

        // Check final counts
        console.log('\n4. Final counts after all operations...')

        const activeEvents = await prisma.event.count({ where: { isArchived: false } })
        const archivedEvents = await prisma.event.count({ where: { isArchived: true } })
        console.log(`Events - Active: ${activeEvents}, Archived: ${archivedEvents}`)

        const activeParticipants = await prisma.participant.count({ where: { isArchived: false } })
        const archivedParticipants = await prisma.participant.count({ where: { isArchived: true } })
        console.log(`Participants - Active: ${activeParticipants}, Archived: ${archivedParticipants}`)

        const activeUsers = await prisma.user.count({ where: { isArchived: false } })
        const archivedUsers = await prisma.user.count({ where: { isArchived: true } })
        console.log(`Users - Active: ${activeUsers}, Archived: ${archivedUsers}`)

        const activeFinancial = await prisma.financialRecord.count({ where: { isArchived: false } })
        const archivedFinancial = await prisma.financialRecord.count({ where: { isArchived: true } })
        console.log(`Financial Records - Active: ${activeFinancial}, Archived: ${archivedFinancial}`)

        const archiveTableCount = await prisma.archive.count()
        console.log(`Archive table records: ${archiveTableCount}`)

        console.log('\nArchive API testing completed successfully!')

    } catch (error) {
        console.error('Error during API testing:', error)
    } finally {
        await prisma.$disconnect()
    }
}

testArchiveAPI()
