import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const logs: any[] = await prisma.auditLog.findMany({ orderBy: { timestamp: 'desc' } })

    const stats = {
      totalTransactions: logs.length,
      createCount: logs.filter((l) => l.action === 'CREATE').length,
      updateCount: logs.filter((l) => l.action === 'UPDATE').length,
      deleteCount: logs.filter((l) => l.action === 'DELETE').length,
      archiveCount: logs.filter((l) => l.action === 'ARCHIVE').length,
      restoreCount: logs.filter((l) => l.action === 'RESTORE').length,
      loginCount: logs.filter((l) => l.action === 'LOGIN').length,
    }

    const byAction = logs.reduce((acc: any, log: any) => {
      acc[log.action] = acc[log.action] || []
      acc[log.action].push(log)
      return acc
    }, {})

    const byEntity = logs.reduce((acc: any, log: any) => {
      acc[log.entity] = acc[log.entity] || []
      acc[log.entity].push(log)
      return acc
    }, {})

    return NextResponse.json({ success: true, data: { transactions: logs, stats, byAction, byEntity, timestamp: new Date().toISOString() } })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to generate report' }, { status: 500 })
  }
}
