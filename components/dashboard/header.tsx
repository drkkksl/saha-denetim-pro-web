"use client"

import { Search, Bell, Settings, Shield, X, AlertTriangle } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useState, useRef, useEffect } from "react"
import { useRecentAudits } from "@/lib/hooks/useAudits"

function computeDominantLevel(score: number): string {
  if (score >= 20) return 'critical'
  if (score >= 15) return 'high'
  if (score >= 10) return 'important'
  if (score >= 5) return 'medium'
  return 'low'
}

const riskLabels: Record<string, string> = {
  critical: "Kritik",
  high: "Yüksek",
  important: "Önemli",
  medium: "Orta",
  low: "Düşük",
}

const riskColors: Record<string, string> = {
  critical: "text-red-600",
  high: "text-red-500",
  important: "text-orange-500",
  medium: "text-yellow-600",
  low: "text-green-600",
}

export function DashboardHeader() {
  const [searchFocused, setSearchFocused] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const notifRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef<HTMLDivElement>(null)

  const { audits } = useRecentAudits(20)

  // Son 5 yüksek riskli denetim
  const highRiskAudits = audits
    .filter((a) => {
      const level = computeDominantLevel(a.riskScore)
      return ['critical', 'high', 'important'].includes(level)
    })
    .slice(0, 5)

  // Dışarı tıklayınca dropdown kapat
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false)
      }
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false)
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <header className="flex items-center justify-between bg-card border-b border-border px-6 py-3 sticky top-0 z-50">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--mp-teal)] text-primary-foreground">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-foreground" style={{ fontFamily: "var(--font-jakarta)" }}>
            {"MEDICAL"}
            <span className="text-[var(--mp-teal)]">{"PARK"}</span>
          </h1>
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground leading-none">
            Antalya İSG Portalı
          </p>
        </div>
      </div>

      {/* Search */}
      <div className={`relative flex-1 max-w-md mx-8 transition-all duration-300 ${searchFocused ? "max-w-lg" : ""}`}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder="Rapor, departman veya mevzuat ara..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-secondary border border-border text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[var(--mp-teal)]/20 focus:border-[var(--mp-teal)] transition-all"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
        />
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Status */}
        <div className="hidden lg:flex items-center gap-2 text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 rounded-full bg-[var(--mp-success)] animate-pulse" />
          <span className="font-medium text-[var(--mp-success)]">Sistem Aktif</span>
        </div>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            className="relative p-2 rounded-xl hover:bg-secondary transition-colors"
            aria-label="Bildirimler"
            onClick={() => { setShowNotifications(!showNotifications); setShowSettings(false) }}
          >
            <Bell className="w-5 h-5 text-muted-foreground" />
            {highRiskAudits.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[var(--mp-danger)] rounded-full" />
            )}
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <span className="text-sm font-semibold text-foreground">Bildirimler</span>
                <button onClick={() => setShowNotifications(false)} className="p-1 rounded hover:bg-secondary">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {highRiskAudits.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                    Yüksek riskli denetim bulunmuyor.
                  </div>
                ) : (
                  highRiskAudits.map((a) => {
                    const level = computeDominantLevel(a.riskScore)
                    return (
                      <div key={a.id} className="flex items-start gap-3 px-4 py-3 hover:bg-secondary/50 transition-colors border-b border-border last:border-0">
                        <AlertTriangle className={`w-4 h-4 mt-0.5 flex-shrink-0 ${riskColors[level]}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {a.departmentName || "Bilinmeyen Bölüm"}
                          </p>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">
                            {a.locationName || "Bilinmeyen Lokasyon"} — Risk: {a.riskScore}/25
                          </p>
                          <span className={`text-[10px] font-semibold ${riskColors[level]}`}>
                            {riskLabels[level]} Risk
                          </span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="relative" ref={settingsRef}>
          <button
            className="p-2 rounded-xl hover:bg-secondary transition-colors"
            aria-label="Ayarlar"
            onClick={() => { setShowSettings(!showSettings); setShowNotifications(false) }}
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>

          {/* Settings Dropdown (Placeholder) */}
          {showSettings && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <span className="text-sm font-semibold text-foreground">Ayarlar</span>
                <button onClick={() => setShowSettings(false)} className="p-1 rounded hover:bg-secondary">
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">
                Ayarlar modülü yakında aktif olacak.
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="flex items-center gap-3 pl-4 border-l border-border">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-foreground leading-none">Doruk Köksal</p>
            <p className="text-xs text-muted-foreground mt-0.5">İSG Uzmanı</p>
          </div>
          <Avatar className="w-9 h-9">
            <AvatarFallback className="bg-[var(--mp-teal)] text-primary-foreground text-sm font-bold">
              DK
            </AvatarFallback>
          </Avatar>
          <Badge variant="secondary" className="text-[10px] bg-[var(--mp-teal-light)] text-[var(--mp-teal)] border-0">
            Baş Denetçi
          </Badge>
        </div>
      </div>
    </header>
  )
}
