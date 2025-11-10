"use client"

import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

type Toast = { id: string; message: string; variant?: 'success' | 'error' | 'info' }

function ToastView({ toast, onClose }: { toast: Toast; onClose: (id: string) => void }) {
    return (
        <div className={`rounded-md px-4 py-2 text-sm shadow-md ${toast.variant === 'error' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}>
            <div className="flex items-center justify-between gap-4">
                <div>{toast.message}</div>
                <button onClick={() => onClose(toast.id)} className="ml-2 text-xs opacity-80">Close</button>
            </div>
        </div>
    )
}

export default function ToastProvider() {
    const [toasts, setToasts] = useState<Toast[]>([])

    useEffect(() => {
        const onShow = (e: Event) => {
            const detail = (e as CustomEvent).detail as { message: string; variant?: Toast['variant'] }
            const id = String(Date.now()) + Math.random().toString(36).slice(2, 6)
            const t = { id, message: detail.message, variant: detail.variant || 'info' }
            setToasts((s) => [...s, t])
            setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 4500)
        }
        window.addEventListener('app-toast', onShow as EventListener)
        return () => window.removeEventListener('app-toast', onShow as EventListener)
    }, [])

    const remove = (id: string) => setToasts((s) => s.filter((t) => t.id !== id))

    if (toasts.length === 0) return null

    return createPortal(
        <div className="fixed right-4 bottom-6 z-50 flex flex-col gap-2">
            {toasts.map((t) => (
                <ToastView key={t.id} toast={t} onClose={remove} />
            ))}
        </div>,
        document.body
    )
}
