"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Plus, DollarSign, TrendingUp, TrendingDown } from "lucide-react"
import { ArchiveDialog } from "@/components/admin/archive-dialog"
import { ActionMenu } from "@/components/ui/action-menu"
import { Breadcrumb } from "@/components/admin/breadcrumb"
import { useRouter } from "next/navigation"

interface FinancialRecord {
  id: string
  category: string
  amount: number
  date: string
}

export default function FinancialPage() {
  const [records, setRecords] = useState<FinancialRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  const [isArchiveOpen, setIsArchiveOpen] = useState(false)
  const [archivingId, setArchivingId] = useState<string | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [formData, setFormData] = useState<any>({ category: '', amount: 0, date: '' })
  const router = useRouter()

  useEffect(() => {
    fetchRecords()
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const handleResize = () => {
    setIsMobile(window.innerWidth < 768)
  }

  const fetchRecords = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/financial")
      const result = await response.json()
      setRecords(result.data || [])
    } catch (error) {
      console.error("Failed to fetch financial records:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleArchive = async () => {
    if (!archivingId) return
    try {
      const record = records.find((r) => r.id === archivingId)
      const payload = {
        type: 'financial',
        name: record?.category || 'Financial Record',
        details: {
          id: record?.id,
          category: record?.category,
          amount: record?.amount,
          date: record?.date,
        },
        archivedBy: 'admin',
      }

      const response = await fetch(`/api/financial/${archivingId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      })

      const body = await (async () => { try { return await response.json() } catch { return null } })()
      if (!response.ok || !body?.success) {
        const errMsg = body?.error || body?.message || `Status ${response.status}`
        throw new Error(`Failed to archive record: ${errMsg}`)
      }

      setRecords(records.filter((r) => r.id !== archivingId))
      setIsArchiveOpen(false)
      setArchivingId(null)
      // Force re-fetch data from server
      fetchRecords()
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Record archived', variant: 'success' } })) } catch (e) { }
    } catch (error) {
      console.error('Failed to archive record:', error)
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: (error as any)?.message || 'Failed to archive record', variant: 'error' } })) } catch (e) { }
    }
  }

  const openCreateForm = () => {
    setFormMode('create')
    setFormData({ category: '', amount: 0, date: '' })
    setIsFormOpen(true)
  }

  const openEditForm = (record: FinancialRecord) => {
    setFormMode('edit')
    setFormData({ ...record })
    setIsFormOpen(true)
  }

  const handleFormChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }))
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.category || !formData.amount || !formData.date) {
      alert('Please fill in all fields')
      return
    }
    try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Please fill in all fields', variant: 'error' } })) } catch (e) { }
    try {
      if (formMode === 'create') {
        const res = await fetch('/api/financial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData }),
        })
        const result = await res.json()
        setRecords([result.data, ...records])
      } else if (formMode === 'edit' && formData.id) {
        const res = await fetch('/api/financial', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...formData }),
        })
        const result = await res.json()
        setRecords(records.map((r) => (r.id === formData.id ? result.data : r)))
      }
      setIsFormOpen(false)
    } catch (error) {
      try { window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: 'Failed to save record', variant: 'error' } })) } catch (e) { }
    }
  }

  // No filtering by type, just show all records

  if (isLoading) {
    return <div className="text-center py-12">Loading financial data...</div>
  }

  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-4xl mb-4 animate-bounce">💰</div>
            <h1 className="text-3xl font-black text-black mb-2">FINANCIAL MANAGEMENT!</h1>
            <p className="text-lg font-bold text-gray-700">TRACK ALL FINANCIAL RECORDS BY CATEGORY!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="bg-green-100 border-4 border-black rounded-2xl p-4 transform rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform -rotate-1">
            <h2 className="text-xl font-black text-black">FINANCIAL DASHBOARD!</h2>
            <p className="text-sm font-bold text-gray-700">Manage all financial records</p>
          </div>
        </div>
        <button
          onClick={openCreateForm}
          className="bg-green-500 hover:bg-green-600 border-4 border-black rounded-2xl px-6 py-3 font-black text-white text-lg uppercase transition-all duration-200 transform hover:scale-105 hover:-rotate-1 shadow-lg"
        >
          ➕ ADD RECORD!
        </button>
      </div>

      <div className="bg-teal-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">📊</div>
            <h3 className="text-2xl font-black text-black">FINANCIAL RECORDS!</h3>
            <p className="text-lg font-bold text-gray-700">Manage all financial records by category</p>
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-4">
          {isMobile ? (
            <div className="space-y-4">
              {records.map((record) => (
                <div key={record.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{record.category}</h3>
                    </div>
                  </div>
                  <div className="text-lg font-bold">${record.amount.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{record.date}</div>
                  <div className="flex justify-end pt-2">
                    <ActionMenu
                      onEdit={() => openEditForm(record)}
                      onArchive={() => {
                        setArchivingId(record.id)
                        setIsArchiveOpen(true)
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">{record.category}</TableCell>
                      <TableCell className="font-semibold">${record.amount.toLocaleString()}</TableCell>
                      <TableCell>{record.date}</TableCell>
                      <TableCell className="text-right">
                        <ActionMenu
                          onEdit={() => openEditForm(record)}
                          onArchive={() => {
                            setArchivingId(record.id)
                            setIsArchiveOpen(true)
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          </div>
        </div>
      </div>

      <ArchiveDialog
        isOpen={isArchiveOpen}
        onClose={() => setIsArchiveOpen(false)}
        onConfirm={handleArchive}
        title="Archive Record"
        description="Are you sure you want to archive this financial record?"
      />
      {/* Create/Edit Record Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <form onSubmit={handleFormSubmit} className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md space-y-4">
            <h2 className="text-lg font-bold mb-2">{formMode === 'create' ? 'Add Record' : 'Edit Record'}</h2>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Category</label>
              <input className="w-full border rounded px-3 py-2" value={formData.category || ''} onChange={e => handleFormChange('category', e.target.value)} required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Amount</label>
              <input className="w-full border rounded px-3 py-2" type="number" min="0" value={formData.amount || 0} onChange={e => handleFormChange('amount', Number(e.target.value))} required />
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium">Date</label>
              <input className="w-full border rounded px-3 py-2" type="date" value={formData.date || ''} onChange={e => handleFormChange('date', e.target.value)} required />
            </div>
            <div className="flex gap-2 pt-2">
              <Button type="submit" className="gap-2 flex-1">
                {formMode === 'create' ? 'Add' : 'Save'}
              </Button>
              <Button type="button" variant="outline" className="flex-1" onClick={() => setIsFormOpen(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
