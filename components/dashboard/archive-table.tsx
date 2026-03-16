"use client"

import { Eye, Search } from "lucide-react"
import { useState } from "react"
import { useRecentAudits } from "@/lib/hooks/useAudits"
import Link from "next/link"
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

const riskStyles = {
  high:     { label: "KRİTİK",  bg: "bg-red-100",    text: "text-red-700"    },
  critical: { label: "KRİTİK",  bg: "bg-red-100",    text: "text-red-700"    },
  medium:   { label: "ORTA",    bg: "bg-amber-100",  text: "text-amber-700"  },
  important:{ label: "ÖNEMLİ", bg: "bg-orange-100", text: "text-orange-700" },
  low:      { label: "TEMİZ",   bg: "bg-green-100",  text: "text-green-700"  },
  possible: { label: "OLASI",   bg: "bg-yellow-100", text: "text-yellow-700" },
}

export function ArchiveTable() {
  const { audits, loading } = useRecentAudits(50)
  const [search, setSearch] = useState("")

  const filtered = audits.filter((a) =>
    a.departmentName.toLowerCase().includes(search.toLowerCase()) ||
    a.auditorName.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Denetim Arşivi
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Son {audits.length} denetim kaydı
          </p>
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2
                            -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Bölüm ara..."
            className="pl-8 pr-3 py-1.5 text-xs rounded-lg border
                       border-border bg-background text-foreground
                       focus:outline-none focus:ring-1
                       focus:ring-[var(--mp-teal)] w-44"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border">
              {["ID","Bölüm","Denetçi","Risk","Skor","Tarih","Durum",""].map((h) => (
                <th key={h}
                    className="text-left px-4 py-3 text-[10px] uppercase
                               tracking-wider text-muted-foreground font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={8}
                    className="text-center py-8 text-muted-foreground">
                  Yükleniyor...
                </td>
              </tr>
            )}
            {filtered.map((a) => {
              const style =
                riskStyles[a.dominantLevel as keyof typeof riskStyles] ??
                riskStyles.low
              return (
                <tr key={a.id}
                    className="border-b border-border/50
                               hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3 font-mono text-muted-foreground">
                    #{a.id.slice(-4).toUpperCase()}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {a.departmentName}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {a.auditorName}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-md text-[10px]
                                     font-semibold ${style.bg} ${style.text}`}>
                      {style.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground">
                    {a.riskScore}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {a.createdAt.toLocaleDateString("tr-TR")}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      a.status === 'KAPALI' || a.status === 'completed'
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {a.status === 'KAPALI' || a.status === 'completed' ? 'KAPALI' : 'AÇIK'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/rapor/${a.id}`}
                          className="text-[var(--mp-teal)] hover:underline
                                     flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      Görüntüle
                    </Link>
                    {(a.status === 'AÇIK' || a.status === 'open') && (
                      <button
                        onClick={async () => {
                          await updateDoc(doc(db, 'audits', a.id), { status: 'KAPALI' });
                        }}
                        className="text-xs text-red-500 hover:text-red-700 ml-2"
                      >
                        Kapat
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
