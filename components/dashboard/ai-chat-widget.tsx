"use client"

import { useState, useRef, useEffect } from "react"
import { BrainCircuit, Send, Sparkles, Loader2, Bot, User } from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
  role: "user" | "bot"
  content: string
}

const INITIAL: Message[] = [
  {
    role: "bot",
    content:
      "Merhaba! Medical Park Antalya ISG Asistanıyım. " +
      "Risk değerlendirme, mevzuat veya denetim hakkında " +
      "sorularınızı yanıtlayabilirim.",
  },
]

export function AIChatWidget() {
  const [messages, setMessages] = useState<Message[]>(INITIAL)
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Otomatik kaydırma
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  async function send() {
    const text = input.trim()
    if (!text || loading) return

    const userMsg: Message = { role: "user", content: text }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setLoading(true)

    try {
      // API'ye gönderilecek geçmişi hazırla
      const history = [...messages, userMsg].map((m) => ({
        role: m.role === "bot" ? "assistant" : "user",
        content: m.content,
      }))

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      })

      if (!res.ok) throw new Error("API Hatası")

      const data = await res.json()
      
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          content: data.content || "Yanıt alınamadı.",
        },
      ])
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "Üzgünüm, bağlantı hatası oluştu. Lütfen tekrar deneyin." },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-card rounded-xl border border-border flex flex-col h-[500px] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-muted/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm flex items-center gap-2">
              ISG Asistanı
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                AI
              </span>
            </h3>
            <p className="text-[10px] text-muted-foreground">
              Groq Llama 3 · Mevzuat Uzmanı
            </p>
          </div>
        </div>
      </div>

      {/* Chat Area - Custom Scrollbar */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/5 scroll-smooth"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              "flex gap-3 max-w-[90%]",
              m.role === "user" ? "ml-auto flex-row-reverse" : ""
            )}
          >
            {/* Avatar */}
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs",
              m.role === "user" 
                ? "bg-primary text-primary-foreground" 
                : "bg-card border border-border text-muted-foreground"
            )}>
              {m.role === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            {/* Bubble */}
            <div className={cn(
              "rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm break-words whitespace-pre-wrap",
              m.role === "user"
                ? "bg-primary text-primary-foreground rounded-tr-none"
                : "bg-card border border-border text-foreground rounded-tl-none"
            )}>
              {m.content}
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-3 max-w-[90%]">
             <div className="w-8 h-8 rounded-full bg-card border border-border flex items-center justify-center text-muted-foreground">
               <Bot className="w-4 h-4" />
             </div>
             <div className="bg-card border border-border px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
               <Loader2 className="w-4 h-4 animate-spin text-primary" />
               <span className="text-xs text-muted-foreground">Düşünüyor...</span>
             </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-card border-t border-border">
        <div className="relative flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && send()}
            placeholder="Bir soru sorun... (Örn: Yangın tüpü standardı)"
            className="flex-1 text-sm px-4 py-3 rounded-xl border border-border 
                       bg-muted/30 focus:bg-background focus:border-primary 
                       focus:ring-1 focus:ring-primary outline-none transition-all
                       placeholder:text-muted-foreground/70"
            disabled={loading}
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="absolute right-2 p-2 rounded-lg bg-primary text-primary-foreground 
                       hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all shadow-sm"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[10px] text-center text-muted-foreground mt-2 opacity-70">
          AI hatalı bilgi verebilir. Lütfen önemli konularda mevzuatı teyit ediniz.
        </p>
      </div>
    </div>
  )
}
