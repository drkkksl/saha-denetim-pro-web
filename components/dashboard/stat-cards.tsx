"use client"

import { ClipboardCheck, AlertTriangle, Building, Activity } from "lucide-react"
import { useAuditStats } from "@/lib/hooks/useAudits"

export function StatCards() {
  const { stats, loading } = useAuditStats()

  const cards = [
    {
      title: "Tamamlanan",
      value: loading ? "—" : String(stats.completed),
      icon: ClipboardCheck,
      color: "var(--mp-teal)",
      bgColor: "var(--mp-teal-light)",
    },
    {
      title: "Açık Risk",
      value: loading ? "—" : String(stats.openRisks),
      icon: AlertTriangle,
      color: "var(--mp-danger)",
      bgColor: "var(--mp-danger-light)",
    },
    {
      title: "Aktif Bölüm",
      value: loading ? "—" : String(stats.departments),
      icon: Building,
      color: "var(--mp-success)",
      bgColor: "var(--mp-success-light)",
    },
    {
      title: "Ort. Risk Skoru",
      value: loading ? "—" : String(stats.avgScore),
      icon: Activity,
      color: "var(--mp-warning)",
      bgColor: "var(--mp-warning-light)",
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.title}
            className="bg-card rounded-2xl border border-border p-5
                       flex flex-col gap-3"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: card.bgColor }}
            >
              <Icon className="w-5 h-5" style={{ color: card.color }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">
                {card.value}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {card.title}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
