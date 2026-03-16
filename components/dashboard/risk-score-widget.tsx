"use client"

import { TrendingUp } from "lucide-react"
import { useAuditStats } from "@/lib/hooks/useAudits"

export function RiskScoreWidget() {
  const { stats, loading } = useAuditStats()
  // Uyumluluk skoru: 100 - (openRisks / total * 100)
  const score = loading || stats.total === 0 
    ? 0 
    : Math.max(0, Math.round(100 - (stats.openRisks / stats.total * 100)))
  
  const circumference = 2 * Math.PI * 54

  return (
    <div className="bg-card rounded-2xl border border-border p-6 flex flex-col items-center justify-center">
      <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mb-4">
        Genel Risk Skoru
      </p>

      {/* Circular Progress */}
      <div className="relative w-36 h-36 mb-4 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90 absolute top-0 left-0" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="54"
            strokeWidth="8"
            fill="none"
            className="stroke-secondary"
          />
          <circle
            cx="60"
            cy="60"
            r="54"
            strokeWidth="8"
            fill="none"
            stroke="var(--mp-success)"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - (score / 100) * circumference}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="flex flex-col items-center justify-center z-10">
          <span
            className="text-3xl font-bold text-foreground"
            style={{ fontFamily: "var(--font-jakarta)" }}
          >
            {score}
          </span>
          <span className="text-xs text-muted-foreground">/100</span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: "var(--mp-success)" }}>
        <TrendingUp className="w-3.5 h-3.5" />
        Geçen haftaya göre %4 artış
      </div>

      {/* Mini bars */}
      <div className="w-full mt-4 flex flex-col gap-2">
        {[
          { label: "Yangın Güvenliği", value: 88, color: "var(--mp-warning)" },
          { label: "Kimyasal Güvenlik", value: 95, color: "var(--mp-success)" },
          { label: "Ergonomi", value: 91, color: "var(--mp-teal)" },
        ].map((item) => (
          <div key={item.label}>
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-semibold text-foreground">{item.value}%</span>
            </div>
            <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${item.value}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
