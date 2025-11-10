import { prisma } from './prisma'

/**
 * Delete an archived entity permanently from the Archive table and create an audit log.
 * Returns { success: boolean, entityType?: string }
 */
export async function deleteEntityPermanently(id: string, performedBy = 'system') {
    try {
        // Find the archived entity in the Archive table
        const archivedEntity = await prisma.archive.findUnique({ where: { id } })
        if (!archivedEntity) {
            return { success: false }
        }

        // Delete from Archive table
        await prisma.archive.delete({ where: { id } })

        // Create audit log
        await prisma.auditLog.create({
            data: {
                action: 'DELETE',
                entity: archivedEntity.type?.toUpperCase() || 'ARCHIVED',
                entityId: id,
                details: `Permanently deleted archived ${archivedEntity.type}: ${archivedEntity.name}`,
                user: performedBy,
            }
        })

        return { success: true, entityType: archivedEntity.type }
    } catch (error) {
        console.error('Error deleting archived entity:', error)
        return { success: false }
    }
}
