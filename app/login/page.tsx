"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [remember, setRemember] = useState(false)
    const [logo, setLogo] = useState<string | null>(null)

    useEffect(() => {
        const tryLocal = () => {
            try {
                const raw = window.localStorage.getItem('app_settings')
                if (raw) {
                    const parsed = JSON.parse(raw)
                    setLogo(parsed.logoUrl || null)
                    return true
                }
            } catch (e) { }
            return false
        }

        const fetchSettings = async () => {
            try {
                const res = await fetch('/api/settings')
                if (res.ok) {
                    const json = await res.json()
                    if (json?.success && json.data) setLogo(json.data.logoUrl || null)
                }
            } catch (e) { }
        }

        if (!tryLocal()) fetchSettings()

        const onCustom = (e: any) => {
            const payload = e?.detail
            if (payload) setLogo(payload.logoUrl || null)
        }

        const onStorage = (ev: StorageEvent) => {
            if (ev.key === 'app_settings' || ev.key === 'app_settings_updated') {
                try {
                    const raw = window.localStorage.getItem('app_settings')
                    if (raw) {
                        const parsed = JSON.parse(raw)
                        setLogo(parsed.logoUrl || null)
                    }
                } catch (err) { }
            }
        }

        window.addEventListener('app_settings_updated', onCustom as EventListener)
        window.addEventListener('storage', onStorage)
        return () => {
            window.removeEventListener('app_settings_updated', onCustom as EventListener)
            window.removeEventListener('storage', onStorage)
        }
    }, [])

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setError("")
        setIsLoading(true)

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            })

            const contentType = res.headers.get('content-type') || ''
            let data: any
            if (contentType.includes('application/json')) {
                data = await res.json()
            } else {
                const text = await res.text()
                console.error('Login page: expected JSON but got:', text)
                setError('Login failed. Server returned unexpected response.')
                return
            }

            if (res.ok && data.success) {
                // Cookies are set by the API, no need to set localStorage
                // Redirect based on role returned from API
                const role = data.user?.role || 'participant'
                if (role === 'admin') {
                    router.push('/admin/dashboard')
                } else {
                    router.push('/user/dashboard')
                }
            } else {
                setError(data?.error || 'Invalid email or password')
            }
        } catch (err) {
            setError("Login failed. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Comic Background Elements */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-10 left-10 w-20 h-20 border-4 border-black rounded-full bg-yellow-400 transform rotate-12"></div>
                <div className="absolute top-20 right-20 w-16 h-16 border-4 border-black rounded-full bg-orange-400 transform -rotate-12"></div>
                <div className="absolute bottom-20 left-20 w-24 h-24 border-4 border-black rounded-full bg-red-400 transform rotate-45"></div>
                <div className="absolute bottom-10 right-10 w-18 h-18 border-4 border-black rounded-full bg-pink-400 transform -rotate-45"></div>
                {/* Comic dots pattern */}
                <div className="absolute inset-0" style={{
                    backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                }}></div>
            </div>

            <div className="w-full max-w-md relative z-10">
                {/* Comic Book Speech Bubble */}
                <div className="text-center mb-8">
                    <div className="relative inline-block">
                        <div className="bg-white border-4 border-black rounded-3xl p-6 shadow-2xl transform rotate-2">
                            <div className="text-center">
                                <div className="text-6xl mb-4 animate-bounce">🔒</div>
                                <h1 className="text-4xl font-black text-black mb-2 transform -rotate-1">LOGIN!</h1>
                                <p className="text-lg font-bold text-gray-700">Enter your credentials!</p>
                            </div>
                        </div>
                        {/* Speech bubble tail */}
                        <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
                        <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
                    </div>
                </div>

                {/* Comic Book Form Panel */}
                <div className="bg-white border-8 border-black rounded-3xl shadow-2xl p-8 transform -rotate-1 hover:rotate-0 transition-transform duration-300">
                    <div className="transform rotate-1">
                        <form onSubmit={handleLogin} className="space-y-6">
                            {/* Email Field - Comic Style */}
                            <div className="relative">
                                <div className="absolute -top-3 left-4 bg-white px-2 text-sm font-black text-black uppercase">
                                    EMAIL ADDRESS!
                                </div>
                                <div className="border-4 border-black rounded-2xl bg-yellow-100 p-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="text-2xl">📧</div>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="your@email.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={isLoading}
                                            className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Password Field - Comic Style */}
                            <div className="relative">
                                <div className="absolute -top-3 left-4 bg-white px-2 text-sm font-black text-black uppercase">
                                    PASSWORD!
                                </div>
                                <div className="border-4 border-black rounded-2xl bg-orange-100 p-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="text-2xl">🔑</div>
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            disabled={isLoading}
                                            className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="text-2xl hover:scale-110 transition-transform"
                                        >
                                            {showPassword ? '🙈' : '👁️'}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Remember Me - Comic Style */}
                            <div className="flex items-center justify-center">
                                <label className="flex items-center space-x-2 bg-blue-100 border-2 border-black rounded-xl px-4 py-2 cursor-pointer hover:bg-blue-200 transition-colors">
                                    <input
                                        type="checkbox"
                                        checked={remember}
                                        onChange={(e) => setRemember(e.target.checked)}
                                        className="w-5 h-5 accent-black"
                                    />
                                    <span className="text-sm font-bold text-black">REMEMBER ME!</span>
                                </label>
                            </div>

                            {/* Error Message - Comic Style */}
                            {error && (
                                <div className="bg-red-100 border-4 border-black rounded-2xl p-4 text-center">
                                    <div className="text-3xl mb-2">⚠️</div>
                                    <p className="text-lg font-black text-red-700 uppercase">{error}</p>
                                </div>
                            )}

                            {/* Login Button - Comic Style */}
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-gradient-to-r from-red-500 to-pink-500 border-4 border-black rounded-2xl py-4 text-2xl font-black text-white uppercase shadow-lg transform hover:scale-105 transition-all duration-200 hover:shadow-xl disabled:opacity-50 disabled:transform-none"
                            >
                                {isLoading ? (
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="animate-spin text-2xl">🌀</div>
                                        <span>LOGGING IN...</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center justify-center space-x-2">
                                        <span>🚀</span>
                                        <span>SIGN IN!</span>
                                        <span>🚀</span>
                                    </div>
                                )}
                            </Button>

                            {/* Register Link - Comic Style */}
                            <div className="text-center">
                                <div className="bg-green-100 border-2 border-black rounded-xl p-3 inline-block">
                                    <p className="text-sm font-bold text-black">
                                        NEW HERE?{' '}
                                        <button
                                            type="button"
                                            onClick={() => router.push('/register')}
                                            className="text-blue-600 hover:text-blue-800 font-black underline uppercase"
                                        >
                                            SIGN UP!
                                        </button>
                                    </p>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Comic Book Footer */}
                <div className="text-center mt-8">
                    <div className="bg-black text-white border-4 border-yellow-400 rounded-2xl px-6 py-3 inline-block transform rotate-1">
                        <p className="text-sm font-black uppercase">
                            © 2024 EVENT MIS - ALL RIGHTS RESERVED!
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
