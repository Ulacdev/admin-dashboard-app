import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function updateRoles() {
  try {
    console.log('Updating user roles...')

    // Update 'Staff' to 'participant'
    const result = await prisma.user.updateMany({
      where: {
        role: 'Staff'
      },
      data: {
        role: 'participant'
      }
    })

    console.log(`Updated ${result.count} users from 'Staff' to 'participant'`)

    // Verify the changes
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true
      }
    })

    console.log('Current user roles:')
    users.forEach(user => {
      console.log(`${user.name} (${user.email}): ${user.role}`)
    })

  } catch (error) {
    console.error('Error updating roles:', error)
  } finally {
    await prisma.$disconnect()
  }
}

updateRoles()
