// page.tsx
"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { apiService, type ChatContent } from "@/lib/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Loader2, MessageCircle, ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/useAuth"
import { UserAvatar } from "@/components/user-avatar"
import Link from "next/link"
import Image from "next/image"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useLanguage } from "@/hooks/useLanguage" // Import useLanguage

interface ChatMessage {
  role: "user" | "model"
  text: string
}

// Function to format markdown-like text
function formatMessage(text: string) {
  // Replace ### heading with smallest heading (must come before ## and # to avoid conflicts)
  const smallestHeadingFormatted = text.replace(/^### (.*$)/gim, '<h3 class="text-sm font-medium mt-2 mb-1">$1</h3>')

  // Replace ## heading with medium heading
  const mediumHeadingFormatted = smallestHeadingFormatted.replace(
      /^## (.*$)/gim,
      '<h2 class="text-base font-semibold mt-3 mb-2">$1</h2>',
  )

  // Replace # heading with largest heading
  const largestHeadingFormatted = mediumHeadingFormatted.replace(
      /^# (.*$)/gim,
      '<h1 class="text-lg font-bold mt-4 mb-2">$1</h1>',
  )

  // Replace **text** with bold
  const boldFormatted = largestHeadingFormatted.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")

  // Replace single * at the beginning of a line with bullet points
  const bulletFormatted = boldFormatted.replace(/^\* (.*$)/gim, '<li class="ml-4 list-disc">$1</li>')

  // Replace remaining *text* with italic (but not if it's part of ** or bullet points)
  const italicFormatted = bulletFormatted.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, "<em>$1</em>")

  // Replace `code` with code formatting
  const codeFormatted = italicFormatted.replace(
      /`(.*?)`/g,
      '<code class="bg-gray-200 px-1 py-0.5 rounded text-sm font-mono">$1</code>',
  )

  // Replace line breaks with <br> tags
  const lineBreakFormatted = codeFormatted.replace(/\n/g, "<br>")

  return lineBreakFormatted
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const { toast } = useToast()
  const { userInfo } = useAuth()
  const { t } = useLanguage() // Use the useLanguage hook

  // Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return
    const userMessage: ChatMessage = { role: "user", text: input.trim() }
    const prevHistory = [...messages] // without the new one

    setMessages((m) => [...m, userMessage])
    setInput("")
    setIsLoading(true)

    // Convert history to backend format
    const chatHistory: ChatContent[] = prevHistory.map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }))

    const { success, data, error } = await apiService.sendChatMessage(userMessage.text, chatHistory)

    setIsLoading(false)

    if (!success || !data) {
      toast({
        title: t("chatError"), // Translated
        description: error ?? t("failedToGetResponse"), // Translated
        variant: "destructive",
      })
      return
    }

    const aiMessage: ChatMessage = { role: "model", text: data.response }
    setMessages((m) => [...m, aiMessage])
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
    // Allow Shift+Enter for new lines (default textarea behavior)
  }

  return (
      <AuthenticatedLayout>
        <main className="container mx-auto py-8 max-w-3xl">
          <div className="mb-4">
            <Link href="/home">
              <Button variant="outline" className="flex items-center gap-2 bg-transparent">
                <ArrowLeft className="w-4 h-4" />
                {t("backToHome")} {/* Translated */}
              </Button>
            </Link>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                {t("aiChatTitle")} {/* Translated */}
              </CardTitle>
            </CardHeader>

            <CardContent className="flex flex-col h-[70vh]">
              <ScrollArea className="flex-1 pr-4">
                {messages.map((m, i) => (
                    <div key={i} className={`my-4 flex gap-3 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                      {/* Avatar */}
                      <div className="flex-shrink-0">
                        {m.role === "user" ? (
                            <UserAvatar user={userInfo} size="sm" />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center">
                              <Image src="/logo.png" alt="AI Assistant" width={20} height={20} className="object-contain" />
                            </div>
                        )}
                      </div>

                      {/* Message bubble */}
                      <div className={`flex flex-col max-w-[70%] ${m.role === "user" ? "items-end" : "items-start"}`}>
                        <div className="text-xs text-gray-500 mb-1">
                          {m.role === "user"
                              ? (userInfo?.fullName !== "NOT DEFINED" ? userInfo?.fullName : userInfo?.UNAME) || t("you") // Translated
                              : t("aiAssistant")} {/* Translated */}
                        </div>
                        <div
                            className={`rounded-lg px-4 py-3 text-sm ${
                                m.role === "user"
                                    ? "bg-green-600 text-white"
                                    : "bg-gray-100 text-gray-900 border border-gray-200"
                            }`}
                        >
                          <div
                              dangerouslySetInnerHTML={{ __html: formatMessage(m.text) }}
                              className="whitespace-pre-wrap"
                          />
                        </div>
                      </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="my-4 flex gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center">
                          <Image src="/logo.png" alt="AI Assistant" width={20} height={20} className="object-contain" />
                        </div>
                      </div>
                      <div className="flex flex-col">
                        <div className="text-xs text-gray-500 mb-1">{t("aiAssistant")}</div> {/* Translated */}
                        <div className="rounded-lg px-4 py-3 bg-gray-100 border border-gray-200">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      </div>
                    </div>
                )}

                <div ref={bottomRef} />
              </ScrollArea>

              <div className="mt-4 flex gap-2 items-center">
                <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={t("typeYourMessage")} // Translated
                    className="min-h-[40px] max-h-[80px] resize-none overflow-y-auto"
                />
                <Button onClick={handleSend} disabled={isLoading}>
                  {t("send")} {/* Translated */}
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>
      </AuthenticatedLayout>
  )
}