"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2 } from "lucide-react"

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    contact: "",
    institution: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")
    setSuccess("")

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      setIsLoading(false)
      return
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          contact: formData.contact,
          institution: formData.institution
        })
      })

      const data = await response.json()

      if (response.ok) {
        setSuccess(data.message || "Registration successful! Please wait for admin approval.")
        setTimeout(() => {
          router.push("/login")
        }, 3000)
      } else {
        setError(data.error || "Registration failed")
      }
    } catch (error) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-400 via-teal-500 to-blue-500 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Comic Background Elements */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-10 left-10 w-32 h-32 border-8 border-black rounded-full bg-green-400 transform rotate-12 animate-pulse"></div>
        <div className="absolute top-20 right-20 w-24 h-24 border-8 border-black rounded-full bg-teal-400 transform -rotate-12 animate-bounce"></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 border-8 border-black rounded-full bg-blue-400 transform rotate-45"></div>
        <div className="absolute bottom-10 right-10 w-28 h-28 border-8 border-black rounded-full bg-cyan-400 transform -rotate-45"></div>
        {/* Comic dots pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle, #000 2px, transparent 2px)',
          backgroundSize: '25px 25px'
        }}></div>
      </div>

      <div className="w-full max-w-lg relative z-10">
        {/* Comic Book Speech Bubble */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="bg-white border-6 border-black rounded-3xl p-6 shadow-2xl transform rotate-1">
              <div className="text-center">
                <div className="text-5xl mb-4 animate-bounce">🎭</div>
                <h1 className="text-4xl font-black text-black mb-2 transform -rotate-1">JOIN THE FUN!</h1>
                <p className="text-xl font-bold text-gray-700">Register as a participant!</p>
              </div>
            </div>
            {/* Speech bubble tail */}
            <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-white"></div>
            <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-black"></div>
          </div>
        </div>

        {/* Comic Book Registration Form */}
        <div className="bg-white border-8 border-black rounded-3xl shadow-2xl p-8 transform -rotate-1 hover:rotate-0 transition-transform duration-300">
          <div className="transform rotate-1">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Full Name Field */}
              <div className="relative">
                <div className="absolute -top-4 left-4 bg-white px-3 text-sm font-black text-black uppercase border-2 border-black rounded-full">
                  FULL NAME! *
                </div>
                <div className="border-4 border-black rounded-2xl bg-yellow-100 p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">👤</div>
                    <Input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Email Field */}
              <div className="relative">
                <div className="absolute -top-4 left-4 bg-white px-3 text-sm font-black text-black uppercase border-2 border-black rounded-full">
                  EMAIL ADDRESS! *
                </div>
                <div className="border-4 border-black rounded-2xl bg-orange-100 p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">📧</div>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your@email.com"
                      className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Field */}
              <div className="relative">
                <div className="absolute -top-4 left-4 bg-white px-3 text-sm font-black text-black uppercase border-2 border-black rounded-full">
                  CONTACT NUMBER!
                </div>
                <div className="border-4 border-black rounded-2xl bg-red-100 p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">📞</div>
                    <Input
                      id="contact"
                      name="contact"
                      type="tel"
                      value={formData.contact}
                      onChange={handleChange}
                      placeholder="Enter your contact number"
                      className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Institution Field */}
              <div className="relative">
                <div className="absolute -top-4 left-4 bg-white px-3 text-sm font-black text-black uppercase border-2 border-black rounded-full">
                  INSTITUTION!
                </div>
                <div className="border-4 border-black rounded-2xl bg-pink-100 p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">🏫</div>
                    <Input
                      id="institution"
                      name="institution"
                      type="text"
                      value={formData.institution}
                      onChange={handleChange}
                      placeholder="Enter your institution"
                      className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Password Field */}
              <div className="relative">
                <div className="absolute -top-4 left-4 bg-white px-3 text-sm font-black text-black uppercase border-2 border-black rounded-full">
                  PASSWORD! *
                </div>
                <div className="border-4 border-black rounded-2xl bg-purple-100 p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">🔐</div>
                    <Input
                      id="password"
                      name="password"
                      type="password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a password"
                      className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Confirm Password Field */}
              <div className="relative">
                <div className="absolute -top-4 left-4 bg-white px-3 text-sm font-black text-black uppercase border-2 border-black rounded-full">
                  CONFIRM PASSWORD! *
                </div>
                <div className="border-4 border-black rounded-2xl bg-indigo-100 p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">🔒</div>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      className="flex-1 bg-transparent border-none text-lg font-bold placeholder-gray-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-100 border-4 border-black rounded-2xl p-4 text-center">
                  <div className="text-3xl mb-2">⚠️</div>
                  <p className="text-lg font-black text-red-700 uppercase">{error}</p>
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="bg-green-100 border-4 border-black rounded-2xl p-4 text-center">
                  <div className="text-3xl mb-2">✅</div>
                  <p className="text-lg font-black text-green-700 uppercase">{success}</p>
                </div>
              )}

              {/* Register Button */}
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-green-500 to-blue-500 border-6 border-black rounded-2xl py-4 text-2xl font-black text-white uppercase shadow-lg transform hover:scale-105 transition-all duration-200 hover:shadow-xl disabled:opacity-50 disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="animate-spin text-2xl">🌀</div>
                    <span>REGISTERING...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>🎪</span>
                    <span>JOIN NOW!</span>
                    <span>🎪</span>
                  </div>
                )}
              </Button>

              {/* Login Link */}
              <div className="text-center">
                <div className="bg-blue-100 border-2 border-black rounded-xl p-3 inline-block">
                  <p className="text-sm font-bold text-black">
                    ALREADY HAVE AN ACCOUNT?{' '}
                    <Link href="/login" className="text-red-600 hover:text-red-800 font-black underline uppercase">
                      SIGN IN!
                    </Link>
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
              © 2024 EVENT MIS - BECOME A PARTICIPANT TODAY!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
