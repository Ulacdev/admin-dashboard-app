import * as React from "react"

interface ProgressProps {
    value?: number
    className?: string
}

export function Progress({ value = 0, className = "" }: ProgressProps) {
    const pct = Math.max(0, Math.min(100, value))
    return (
        <div className={`w-full bg-gray-100 rounded-full h-3 overflow-hidden ${className}`}>
            <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600"
                style={{ width: `${pct}%` }}
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
            />
        </div>
    )
}

export default Progress
