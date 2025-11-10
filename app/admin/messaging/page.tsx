"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Mail, Send, Trash2 } from "lucide-react"
import { Breadcrumb } from "@/components/admin/breadcrumb"

interface Message {
  id: string
  recipient: string
  subject: string
  body: string
  type: "Inbox" | "Announcement"
  read: boolean
  createdAt: string
}

export default function MessagingPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isMobile, setIsMobile] = useState(false)
  const [activeTab, setActiveTab] = useState<"Inbox" | "Announcement">("Inbox")
  const [isComposing, setIsComposing] = useState(false)
  const [formData, setFormData] = useState({ recipient: "", subject: "", body: "" })

  useEffect(() => {
    fetchMessages()
    handleResize()
    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  const handleResize = () => {
    setIsMobile(window.innerWidth < 768)
  }

  const fetchMessages = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/messages")
      const result = await response.json()
      setMessages(result.data || [])
    } catch (error) {
      console.error("Failed to fetch messages:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!formData.recipient || !formData.subject || !formData.body) {
      alert("Please fill in all fields")
      return
    }

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, type: "Announcement" }),
      })
      const result = await response.json()
      setMessages([result.data, ...messages])
      setFormData({ recipient: "", subject: "", body: "" })
      setIsComposing(false)
    } catch (error) {
      console.error("Failed to send message:", error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await fetch(`/api/messages?id=${id}`, { method: "DELETE" })
      setMessages(messages.filter((m) => m.id !== id))
    } catch (error) {
      console.error("Failed to delete message:", error)
    }
  }

  const filteredMessages = messages.filter((m) => m.type === activeTab)

  if (isLoading) {
    return <div className="text-center py-12">Loading messages...</div>
  }

  return (
    <div className="space-y-6 p-4 md:p-0">
      <Breadcrumb />
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Notification & Messaging</h1>
          <p className="text-muted-foreground mt-2 text-sm md:text-base">Send messages and announcements</p>
        </div>
        <Button onClick={() => setIsComposing(true)} className="gap-2 w-full md:w-auto">
          <Plus size={20} />
          Compose Message
        </Button>
      </div>

      {isComposing && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <CardTitle>Compose Message</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Recipient</label>
              <Input
                placeholder="Enter recipient email or name"
                value={formData.recipient}
                onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Input
                placeholder="Enter message subject"
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Message</label>
              <textarea
                placeholder="Enter your message"
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
                className="w-full px-3 py-2 border rounded-md min-h-32"
              />
            </div>
            <div className="flex flex-col md:flex-row gap-2">
              <Button onClick={handleSendMessage} className="gap-2 flex-1 md:flex-none">
                <Send size={18} />
                Send
              </Button>
              <Button onClick={() => setIsComposing(false)} variant="outline" className="flex-1 md:flex-none">
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Messages</CardTitle>
          <div className="flex gap-2 mt-4 flex-wrap">
            {["Inbox", "Announcement"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-3 py-1 rounded text-sm ${
                  activeTab === tab ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {filteredMessages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Mail size={32} className="mx-auto mb-2 opacity-50" />
              <p>No messages yet</p>
            </div>
          ) : isMobile ? (
            <div className="space-y-4">
              {filteredMessages.map((message) => (
                <div key={message.id} className="border rounded-lg p-4 space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm">{message.subject}</h3>
                      <p className="text-xs text-muted-foreground">{message.recipient}</p>
                    </div>
                    <Button size="sm" variant="ghost" onClick={() => handleDelete(message.id)} className="text-red-600">
                      <Trash2 size={14} />
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{message.body}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {filteredMessages.map((message) => (
                <div
                  key={message.id}
                  className="border rounded-lg p-4 flex items-center justify-between hover:bg-muted/50"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm">{message.subject}</h3>
                    <p className="text-xs text-muted-foreground">{message.recipient}</p>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{message.body}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(message.id)} className="text-red-600">
                    <Trash2 size={16} />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
