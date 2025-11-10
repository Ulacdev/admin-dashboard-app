
"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Breadcrumb } from "@/components/admin/breadcrumb"
import { DeletePermanentlyDialog } from "@/components/admin/delete-permanently-dialog"
import { RotateCcw, Trash2 } from "lucide-react"

type ArchiveItem = {
  id: string
  name: string
  type: string
  email?: string
  archivedAt: string
  details?: any
}

export default function ArchivePage() {
  const [archiveItems, setArchiveItems] = useState<ArchiveItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    fetchArchivedEvents()
    // eslint-disable-next-line
  }, [])

  const fetchArchivedEvents = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/archive")
      const result = await response.json()
      if (result.success) {
        setArchiveItems(result.data)
      } else {
        setError("Failed to fetch archived items")
      }
    } catch (err) {
      setError("Error fetching archived items")
    } finally {
      setLoading(false)
    }
  }

  const handleRestore = async (item: ArchiveItem) => {
    try {
      const restoreResponse = await fetch(`/api/archive?id=${item.id}`, { method: "DELETE" })
      if (restoreResponse.ok) {
        setArchiveItems((prev) => prev.filter((e) => e.id !== item.id))
      } else {
        const err = await restoreResponse.json().catch(() => null)
        setError(err?.error || "Failed to restore item")
      }
    } catch (err) {
      setError("Failed to restore item")
    }
  }

  const handlePermanentDelete = async () => {
    if (!deletingId) return
    try {
      const response = await fetch(`/api/archive/${deletingId}/delete`, { method: "DELETE" })
      if (response.ok) {
        setArchiveItems((prev) => prev.filter((e) => e.id !== deletingId))
        setIsDeleteOpen(false)
        setDeletingId(null)
      } else {
        const err = await response.json().catch(() => null)
        setError(err?.error || "Failed to delete item permanently")
      }
    } catch (err) {
      setError("Failed to delete item")
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-0">
      <Breadcrumb />
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Archive Management</h1>
        <p className="text-muted-foreground mt-2 text-sm md:text-base">
          Manage archived items and restore them if needed
        </p>
      </div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{error}</div>}
      <Card>
        <CardHeader>
          <CardTitle>Archive</CardTitle>
          <CardDescription>
            {archiveItems.length} archived item{archiveItems.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading archived items...</div>
          ) : archiveItems.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No archived items</div>
          ) : isMobile ? (
            <div className="space-y-3">
              {archiveItems.map((item) => (
                <div key={item.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-sm">{item.name}</h3>
                      <p className="text-xs text-muted-foreground">{item.type}</p>
                      {item.email && <p className="text-xs text-muted-foreground">{item.email}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-muted-foreground">Archived</p>
                      <p className="font-medium">{new Date(item.archivedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-transparent"
                      onClick={() => {
                        if (window.confirm('Are you sure you want to restore this item?')) {
                          handleRestore(item)
                        }
                      }}
                    >
                      <RotateCcw size={14} />
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-transparent text-red-600 hover:text-red-700"
                      onClick={() => {
                        setDeletingId(item.id)
                        setIsDeleteOpen(true)
                      }}
                    >
                      <Trash2 size={14} />
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left py-2 px-4">Name</th>
                    <th className="text-left py-2 px-4">Type</th>
                    <th className="text-left py-2 px-4">Email</th>
                    <th className="text-left py-2 px-4">Archived Date</th>
                    <th className="text-left py-2 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {archiveItems.map((item) => (
                    <tr key={item.id} className="border-b hover:bg-muted/50">
                      <td className="py-2 px-4 font-medium">{item.name}</td>
                      <td className="py-2 px-4">{item.type}</td>
                      <td className="py-2 px-4">{item.email || '-'}</td>
                      <td className="py-2 px-4">{new Date(item.archivedAt).toLocaleDateString()}</td>
                      <td className="py-2 px-4">
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" className="gap-2 bg-transparent" onClick={() => {
                            if (window.confirm('Are you sure you want to restore this item?')) {
                              handleRestore(item)
                            }
                          }}>
                            <RotateCcw size={14} />
                            Restore
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-2 bg-transparent text-red-600 hover:text-red-700"
                            onClick={() => {
                              setDeletingId(item.id)
                              setIsDeleteOpen(true)
                            }}
                          >
                            <Trash2 size={14} />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
      <DeletePermanentlyDialog
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false)
          setDeletingId(null)
        }}
        onConfirm={handlePermanentDelete}
        title="Delete Permanently"
        description="Are you sure you want to permanently delete this item? This action cannot be undone and the data will be permanently lost."
      />
    </div>
  )
}
