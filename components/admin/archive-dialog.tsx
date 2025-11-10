"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Archive, X } from "lucide-react"

interface ArchiveDialogProps {
    isOpen: boolean
    onClose: () => void
    onConfirm: () => void
    title: string
    description: string
    isLoading?: boolean
}

export function ArchiveDialog({ isOpen, onClose, onConfirm, title, description, isLoading }: ArchiveDialogProps) {
    if (!isOpen) return null

    return (
        <>
            <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />
            <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm mx-4">
                <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-100 rounded-lg">
                                <Archive size={20} className="text-orange-600" />
                            </div>
                            <h2 className="text-lg font-bold">{title}</h2>
                        </div>
                        <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
                            <X size={20} />
                        </button>
                    </div>

                    <p className="text-sm text-muted-foreground mb-6">{description}</p>

                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="flex-1 bg-transparent"
                            disabled={isLoading}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            onClick={onConfirm}
                            className="flex-1 bg-orange-600 hover:bg-orange-700"
                            disabled={isLoading}
                        >
                            {isLoading ? "Archiving..." : "Archive"}
                        </Button>
                    </div>
                </Card>
            </div>
        </>
    )
}