"use client"

import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, Eye, Edit2, Archive } from "lucide-react"

interface ActionMenuProps {
    onView?: () => void
    onEdit?: () => void
    onArchive: () => void
}

export function ActionMenu({ onView, onEdit, onArchive }: ActionMenuProps) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {onView && (
                    <DropdownMenuItem onClick={onView} className="gap-2 cursor-pointer">
                        <Eye className="h-4 w-4" />
                        View
                    </DropdownMenuItem>
                )}
                {onEdit && (
                    <DropdownMenuItem onClick={onEdit} className="gap-2 cursor-pointer">
                        <Edit2 className="h-4 w-4" />
                        Edit
                    </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={onArchive} className="gap-2 cursor-pointer text-red-600">
                    <Archive className="h-4 w-4" />
                    Archive
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}