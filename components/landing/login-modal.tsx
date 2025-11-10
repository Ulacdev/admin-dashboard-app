"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { X } from "lucide-react"

export function LoginModal() {
    const router = useRouter()
    const [isOpen, setIsOpen] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [rememberMe, setRememberMe] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password,
                    rememberMe
                })
            })

            const data = await res.json()

            console.log("Login API response:", data);

            if (res.ok) {
                console.log("User role:", data.user.role);
                if (data.user.role === "participant") {
                    router.push("/user/dashboard")
                } else {
                    router.push(data.redirectTo || "/admin/dashboard")
                }
            } else {
                alert(data.error || "Login failed")
            }
        } catch (error) {
            console.error('Login error:', error)
            alert("Something went wrong")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <>

            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-[#12121A] w-full max-w-lg mx-4 rounded-2xl border border-white/10 relative">
                        <button
                            onClick={() => setIsOpen(false)}
                            className="absolute right-4 top-4 text-gray-400 hover:text-white"
                        >
                            <X size={24} />
                        </button>

                        <div className="p-6">
                            <h2 className="text-2xl font-bold mb-8 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-violet-500">
                                Welcome Back
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">
                                        EMAIL
                                    </label>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full bg-[#0A0A0B] border border-white/10 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 transition-colors"
                                        placeholder="you@example.com"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">
                                        PASSWORD
                                    </label>
                                    <Input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className="w-full bg-[#1A1A1B] border-gray-800 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-violet-500"
                                    />
                                </div>

                                <div className="flex items-center justify-between">
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                            className="w-4 h-4 rounded border-gray-800 text-violet-600 focus:ring-violet-500"
                                        />
                                        <span className="ml-2 text-sm text-gray-400">Remember me</span>
                                    </label>
                                    <a href="#" className="text-sm text-violet-500 hover:text-violet-400">
                                        Forgot password?
                                    </a>
                                </div>

                                <Button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full bg-violet-600 hover:bg-violet-700 text-white py-3 rounded-lg transition-colors"
                                >
                                    {isLoading ? "Signing in..." : "SIGN IN"}
                                </Button>

                                <div className="text-center text-sm text-gray-400">
                                    <span>or</span>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false)
                                        router.push('/register')
                                    }}
                                    className="w-full bg-transparent border border-violet-500 text-violet-500 hover:bg-violet-500/10 py-3 rounded-lg transition-colors"
                                >
                                    Create New Account
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}