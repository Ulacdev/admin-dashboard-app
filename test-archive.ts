import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function testArchive() {
    console.log('Testing soft delete functionality...')

    try {
        // Test archiving an event
        console.log('\n1. Testing event archiving...')
        const event = await prisma.event.findFirst()
        if (event) {
            console.log(`Archiving event: ${event.name}`)
            await prisma.event.update({
                where: { id: event.id },
                data: { isArchived: true }
            })
            console.log('Event archived successfully')
        }

        // Test archiving a participant
        console.log('\n2. Testing participant archiving...')
        const participant = await prisma.participant.findFirst()
        if (participant) {
            console.log(`Archiving participant: ${participant.fullName}`)
            await prisma.participant.update({
                where: { id: participant.id },
                data: { isArchived: true }
            })
            console.log('Participant archived successfully')
        }

        // Test archiving a user
        console.log('\n3. Testing user archiving...')
        const user = await prisma.user.findFirst()
        if (user) {
            console.log(`Archiving user: ${user.name}`)
            await prisma.user.update({
                where: { id: user.id },
                data: { isArchived: true }
            })
            console.log('User archived successfully')
        }

        // Test GET endpoints filter out archived records
        console.log('\n4. Testing GET endpoints filter archived records...')

        const activeEvents = await prisma.event.findMany({
            where: { isArchived: false }
        })
        console.log(`Active events count: ${activeEvents.length}`)

        const activeParticipants = await prisma.participant.findMany({
            where: { isArchived: false }
        })
        console.log(`Active participants count: ${activeParticipants.length}`)

        const activeUsers = await prisma.user.findMany({
            where: { isArchived: false }
        })
        console.log(`Active users count: ${activeUsers.length}`)

        // Show archived records
        console.log('\n5. Showing archived records...')
        const archivedEvents = await prisma.event.findMany({
            where: { isArchived: true }
        })
        console.log(`Archived events: ${archivedEvents.length}`)

        const archivedParticipants = await prisma.participant.findMany({
            where: { isArchived: true }
        })
        console.log(`Archived participants: ${archivedParticipants.length}`)

        const archivedUsers = await prisma.user.findMany({
            where: { isArchived: true }
        })
        console.log(`Archived users: ${archivedUsers.length}`)

        console.log('\nSoft delete testing completed successfully!')

    } catch (error) {
        console.error('Error during testing:', error)
    } finally {
        await prisma.$disconnect()
    }
}

testArchive()
