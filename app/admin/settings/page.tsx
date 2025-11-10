"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Save, Download, Settings } from "lucide-react"
import { Breadcrumb } from "@/components/admin/breadcrumb"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    systemTitle: "Event Management System",
    systemEmail: "",
    systemPhone: "",
    timezone: "UTC",
    logoUrl: "",
    faviconUrl: "",
  })
  const [iconSize, setIconSize] = useState<number>(() => {
    try {
      const s = window?.localStorage?.getItem('app_logo_icon_size')
      if (s) return parseInt(s, 10) || 32
    } catch (e) { }
    return 32
  })

  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false)





  const handleChange = (field: string, value: string) => {
    setSettings((prev) => ({ ...prev, [field]: value }))
  }

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/settings')
        const json = await res.json()
        if (json?.success && json.data) {
          setSettings((prev) => ({ ...prev, ...json.data }))
          if (json.data.iconSize != null) {
            setIconSize(Number(json.data.iconSize) || 32)
            try {
              window.localStorage.setItem('app_logo_icon_size', String(json.data.iconSize))
              window.dispatchEvent(new CustomEvent('app_logo_size_updated', { detail: { size: Number(json.data.iconSize) } }))
            } catch (e) { }
          }
        }
      } catch (err) {
        console.error('Failed to load settings', err)
      }
    }
    load()


  }, [])

  useEffect(() => {
    // sync icon size from localStorage for the client UI
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'app_logo_icon_size' || e.key === 'app_logo_size_updated') {
        try {
          const s = window.localStorage.getItem('app_logo_icon_size')
          if (s) setIconSize(parseInt(s, 10) || 32)
        } catch (err) { }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const handleSaveClick = () => {
    setIsSaveDialogOpen(true)
  }

  const confirmSave = async () => {
    setIsSaving(true)
    try {
      const payload = { ...settings, iconSize }
      const userEmail = typeof window !== 'undefined' ? (window.localStorage.getItem('userEmail') || window.localStorage.getItem('userName') || '') : ''
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-secret': process.env.NEXT_PUBLIC_ADMIN_SECRET || '',
          'x-user-email': userEmail,
        },
        body: JSON.stringify(payload),
      })

      const contentType = res.headers.get('content-type') || ''
      let json: any = null
      if (contentType.includes('application/json')) {
        json = await res.json()
      } else {
        const text = await res.text()
        throw new Error(text || `HTTP ${res.status}`)
      }

      if (!json?.success) throw new Error(json?.error || 'Save failed')
      setMessage('Settings saved')
      // persist to localStorage for immediate UI update and cross-tab sync
      try {
        const payload = json.data || { ...settings, iconSize }
        window.localStorage.setItem('app_settings', JSON.stringify(payload))
        window.localStorage.setItem('app_settings_updated', String(Date.now()))
        // persist icon size separately for quick client reads
        if (payload.iconSize != null) {
          window.localStorage.setItem('app_logo_icon_size', String(payload.iconSize))
          window.localStorage.setItem('app_logo_size_updated', String(Date.now()))
          window.dispatchEvent(new CustomEvent('app_logo_size_updated', { detail: { size: Number(payload.iconSize) } }))
        }
        // same-tab listeners: dispatch a CustomEvent so other React components can react immediately
        window.dispatchEvent(new CustomEvent('app_settings_updated', { detail: payload }))
      } catch (e) {
        // ignore localStorage errors (e.g., in private mode)
        console.warn('Could not write app_settings to localStorage', e)
      }
      setTimeout(() => setMessage(null), 3000)
    } catch (err) {
      console.error('Settings update error:', err)
      let msg = 'Failed to save settings'
      if (err instanceof Error) {
        msg = err.message
      } else if (typeof err === 'string') {
        msg = err
      }
      setMessage(msg)
      setTimeout(() => setMessage(null), 3000)
    } finally {
      setIsSaving(false)
    }
  }

  const handleBackup = () => {
    const backupData = {
      settings,
      timestamp: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `backup-${new Date().toISOString().split("T")[0]}.json`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const handleReset = async () => {
    // reload from server
    try {
      const res = await fetch('/api/settings')
      const json = await res.json()
      if (json?.success) {
        setSettings((prev) => ({ ...prev, ...json.data }))
        if (json.data && json.data.iconSize != null) {
          setIconSize(Number(json.data.iconSize) || 32)
          try {
            window.localStorage.setItem('app_logo_icon_size', String(json.data.iconSize))
            window.dispatchEvent(new CustomEvent('app_logo_size_updated', { detail: { size: Number(json.data.iconSize) } }))
          } catch (e) { }
        }
      }
      setMessage('Settings reset')
      setTimeout(() => setMessage(null), 2000)
    } catch (err) {
      console.error(err)
    }
  }

  const uploadFileBase64 = async (file: File) => {
    const reader = new FileReader()
    return new Promise<string>((resolve, reject) => {
      reader.onload = async () => {
        const result = reader.result as string
        // send to upload endpoint
        try {
          const res = await fetch('/api/settings/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ filename: file.name, base64: result }),
          })

          const ct = res.headers.get('content-type') || ''
          if (ct.includes('application/json')) {
            const json = await res.json()
            if (json?.success) resolve(json.url)
            else reject(new Error(json?.error || 'Upload failed'))
          } else {
            const text = await res.text()
            reject(new Error(text || `Upload failed (${res.status})`))
          }
        } catch (err) {
          reject(err)
        }
      }
      reader.onerror = () => reject(new Error('Failed to read file'))
      reader.readAsDataURL(file)
    })
  }

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      const url = await uploadFileBase64(f)
      // Convert the URL to use transparent version if available
      const urlParts = url.split('.')
      const transparentUrl = urlParts.slice(0, -1).join('.') + '-transparent.' + urlParts[urlParts.length - 1]

      // Check if transparent version exists, if not use original
      fetch(transparentUrl, { method: 'HEAD' })
        .then(response => {
          if (response.ok) {
            setSettings(prev => ({ ...prev, logoUrl: transparentUrl }))
          } else {
            setSettings(prev => ({ ...prev, logoUrl: url }))
          }
        })
        .catch(() => {
          // If check fails, use original
          setSettings(prev => ({ ...prev, logoUrl: url }))
        })
    } catch (err) {
      console.error('Upload failed', err)
      setMessage('Logo upload failed')
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const handleIconSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseInt(e.target.value || '0', 10) || 0
    setIconSize(v)
    try {
      window.localStorage.setItem('app_logo_icon_size', String(v))
      window.dispatchEvent(new CustomEvent('app_logo_size_updated', { detail: { size: v } }))
    } catch (err) {
      // ignore
    }
  }

  const handleFaviconChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      const url = await uploadFileBase64(f)
      setSettings((prev) => ({ ...prev, faviconUrl: url }))
    } catch (err) {
      console.error('Upload failed', err)
      setMessage('Favicon upload failed')
      setTimeout(() => setMessage(null), 3000)
    }
  }



  return (
    <div className="space-y-8 p-4 md:p-0">
      {/* Comic Book Header */}
      <div className="text-center relative">
        <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 inline-block">
          <div className="transform -rotate-1 text-center">
            <div className="text-4xl mb-4 animate-bounce">⚙️</div>
            <h1 className="text-3xl font-black text-black mb-2">SYSTEM SETTINGS!</h1>
            <p className="text-lg font-bold text-gray-700">CONFIGURE SYSTEM PREFERENCES AND BACKUP!</p>
          </div>
        </div>
        {/* Speech bubble tail */}
        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
      </div>
      {message && (
        <div className="bg-green-100 border-4 border-black rounded-2xl p-4 font-black text-center transform rotate-1 text-green-800">
          ✅ {message.toUpperCase()}! ✅
        </div>
      )}

      <div className="bg-purple-100 border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1 hover:rotate-0 transition-transform duration-300">
        <div className="transform -rotate-1">
          <div className="text-center mb-6">
            <div className="text-3xl mb-2">🔧</div>
            <h3 className="text-2xl font-black text-black">SYSTEM CONFIGURATION!</h3>
            <p className="text-lg font-bold text-gray-700">Update system-wide settings</p>
          </div>
          <div className="bg-white border-4 border-black rounded-2xl p-6 space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium">System Title</label>
            <Input
              value={settings.systemTitle || ''}
              onChange={(e) => handleChange("systemTitle", e.target.value)}
              placeholder="Enter system title"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">System Email</label>
            <Input
              type="email"
              value={settings.systemEmail || ''}
              onChange={(e) => handleChange("systemEmail", e.target.value)}
              placeholder="Enter system email"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">System Phone</label>
            <Input
              value={settings.systemPhone || ''}
              onChange={(e) => handleChange("systemPhone", e.target.value)}
              placeholder="Enter system phone"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Timezone</label>
            <select
              value={settings.timezone || ''}
              onChange={(e) => handleChange("timezone", e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option>UTC</option>
              <option>EST</option>
              <option>CST</option>
              <option>MST</option>
              <option>PST</option>
              <option>Asia/Manila</option>
              <option>Asia/Tokyo</option>
              <option>Europe/London</option>
              <option>Europe/Paris</option>
              <option>Australia/Sydney</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Logo (used as icon)</label>
              <input type="file" accept="image/*" onChange={handleLogoChange} />
              {settings.logoUrl && (
                <div className="mt-2">
                  <img
                    src={settings.logoUrl}
                    alt="logo preview"
                    style={{ width: iconSize, height: iconSize }}
                    className="object-contain bg-grid-pattern"
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Favicon</label>
              <input type="file" accept="image/*" onChange={handleFaviconChange} />
              {settings.faviconUrl && <img src={settings.faviconUrl} alt="favicon preview" className="mt-2 h-8" />}
            </div>
          </div>

          <div className="space-y-2 mt-2">
            <label className="text-sm font-medium">Icon size (px)</label>
            <input
              type="number"
              min={8}
              max={256}
              value={iconSize}
              onChange={handleIconSizeChange}
              className="w-32 px-3 py-2 border rounded-md"
            />
            <p className="text-sm text-muted-foreground">Controls the rendered icon size used throughout the UI (client-side setting)</p>
          </div>



          <div className="flex flex-col md:flex-row gap-3 pt-4">
            <Button onClick={handleSaveClick} disabled={isSaving} className="gap-2 flex-1 md:flex-none">
              <Save size={18} />
              {isSaving ? "Saving..." : "Save Settings"}
            </Button>
            <Button onClick={handleBackup} variant="outline" className="gap-2 flex-1 md:flex-none bg-transparent">
              <Download size={18} />
              Backup Database
            </Button>
          </div>
          </div>
        </div>
      </div>

      <ConfirmationDialog
        isOpen={isSaveDialogOpen}
        onClose={() => setIsSaveDialogOpen(false)}
        onConfirm={confirmSave}
        title="Confirm Save Settings"
        description="Are you sure you want to save these settings? This will update the system configuration and may affect how the application appears to users."
        confirmText="Save Settings"
        cancelText="Cancel"
      />
    </div>
  )
}
