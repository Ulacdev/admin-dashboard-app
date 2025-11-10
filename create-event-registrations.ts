import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  try {
    // Get all participants
    const participants = await prisma.participant.findMany({
      where: { isArchived: false }
    })

    // Get all events
    const events = await prisma.event.findMany({
      where: { isArchived: false }
    })

    console.log(`Found ${participants.length} participants and ${events.length} events`)

    // Create registrations for some participants
    const registrations = []

    for (const participant of participants.slice(0, 2)) { // Only first 2 participants
      for (const event of events.slice(0, 2)) { // Only first 2 events
        try {
          const registration = await prisma.eventRegistration.create({
            data: {
              participantId: participant.id,
              eventId: event.id,
              status: 'Registered'
            }
          })
          registrations.push(registration)
          console.log(`Created registration: ${participant.email} -> ${event.name}`)
        } catch (error) {
          console.log(`Registration already exists: ${participant.email} -> ${event.name}`)
        }
      }
    }

    console.log(`Created ${registrations.length} event registrations`)

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

main()