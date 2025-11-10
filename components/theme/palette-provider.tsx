"use client"

import { useEffect } from "react"
import ToastProvider from '@/components/ui/toast'

function rgbToHex(r: number, g: number, b: number) {
    const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function getLuminance(r: number, g: number, b: number) {
    const a = [r, g, b].map((v) => {
        v /= 255
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]
}

async function sampleAverageColor(url: string) {
    return new Promise<string | null>((resolve) => {
        try {
            const img = new Image()
            img.crossOrigin = 'anonymous'
            img.onload = () => {
                try {
                    const w = 32
                    const h = 32
                    const canvas = document.createElement('canvas')
                    canvas.width = w
                    canvas.height = h
                    const ctx = canvas.getContext('2d')
                    if (!ctx) return resolve(null)
                    ctx.drawImage(img, 0, 0, w, h)
                    const data = ctx.getImageData(0, 0, w, h).data
                    let r = 0, g = 0, b = 0, count = 0
                    for (let i = 0; i < data.length; i += 4) {
                        const alpha = data[i + 3]
                        if (alpha < 30) continue
                        r += data[i]
                        g += data[i + 1]
                        b += data[i + 2]
                        count++
                    }
                    if (count === 0) return resolve(null)
                    r = Math.round(r / count)
                    g = Math.round(g / count)
                    b = Math.round(b / count)
                    resolve(rgbToHex(r, g, b))
                } catch (e) {
                    resolve(null)
                }
            }
            img.onerror = () => resolve(null)
            img.src = url
            if (img.complete && img.naturalWidth) {
                img.onload && img.onload(new Event('load') as unknown as Event)
            }
        } catch (e) {
            resolve(null)
        }
    })
}

function mixWithWhite(hex: string, weight = 0.2) {
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    const mix = (v: number) => Math.round(v + (255 - v) * weight)
    return rgbToHex(mix(r), mix(g), mix(b))
}

export default function PaletteProvider() {
    useEffect(() => {
        let mounted = true

        async function applyPalette() {
            try {
                const raw = typeof window !== 'undefined' ? window.localStorage.getItem('app_settings') : null
                let logo: string | null = null
                if (raw) {
                    try {
                        const parsed = JSON.parse(raw)
                        logo = parsed?.logoUrl || parsed?.logo || null
                    } catch (e) {
                        logo = null
                    }
                }
                if (!logo) {
                    const res = await fetch('/api/settings')
                    if (res.ok) {
                        const j = await res.json()
                        logo = j?.logoUrl || j?.logo || null
                    }
                }

                if (!logo) return

                const primary = await sampleAverageColor(logo)
                if (!mounted) return
                if (!primary) return

                // compute accent (lighter) and text color
                const accent = mixWithWhite(primary, 0.35)
                const r = parseInt(primary.slice(1, 3), 16)
                const g = parseInt(primary.slice(3, 5), 16)
                const b = parseInt(primary.slice(5, 7), 16)
                const lum = getLuminance(r, g, b)
                const textOnPrimary = lum > 0.5 ? '#000' : '#fff'

                const palette = {
                    primary,
                    accent,
                    'primary-foreground': textOnPrimary,
                    'primary-rgba': `rgba(${r}, ${g}, ${b}, 1)`,
                    'primary-rgba-opaque': `rgba(${r}, ${g}, ${b}, 0.12)`,
                }

                // apply to :root
                const root = document.documentElement
                Object.entries(palette).forEach(([k, v]) => root.style.setProperty(`--${k}`, String(v)))

                // persist and notify
                window.localStorage.setItem('app_palette', JSON.stringify(palette))
                window.localStorage.setItem('app_palette_updated', String(Date.now()))
                window.dispatchEvent(new CustomEvent('app_palette_updated', { detail: palette }))
            } catch (e) {
                // ignore
            }
        }

        applyPalette()

        function onStorage(e: StorageEvent) {
            if (e.key === 'app_settings' || e.key === 'app_settings_updated') {
                applyPalette()
            }
        }
        window.addEventListener('storage', onStorage)
        window.addEventListener('app_settings_updated', applyPalette as EventListener)

        return () => {
            mounted = false
            window.removeEventListener('storage', onStorage)
            window.removeEventListener('app_settings_updated', applyPalette as EventListener)
        }
    }, [])

    return (
        <>
            <ToastProvider />
        </>
    )
}
