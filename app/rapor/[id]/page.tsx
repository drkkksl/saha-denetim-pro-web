"use client"

import { useParams } from "next/navigation"
import { useAudit } from "@/lib/hooks/useAudits"

const riskColors: Record<string, string> = {
  high:      "#C8102E",
  critical:  "#C8102E",
  important: "#FF6F00",
  medium:    "#F9A825",
  possible:  "#F9A825",
  low:       "#2E7D32",
}

export default function RaporPage() {
  const { id } = useParams<{ id: string }>()
  const { audit, loading } = useAudit(id)

  if (loading) return (
    <div className="min-h-screen bg-background flex items-center
                    justify-center text-muted-foreground">
      Rapor yükleniyor...
    </div>
  )

  if (!audit) return (
    <div className="min-h-screen bg-background flex items-center
                    justify-center text-muted-foreground">
      Rapor bulunamadı.
    </div>
  )

  const color = riskColors[audit.dominantLevel] ?? "#2E7D32"
  const riskLabels: Record<string,string> = {
    high:"Yüksek Risk", critical:"Kritik Risk",
    important:"Önemli Risk", medium:"Orta Risk",
    possible:"Olası Risk", low:"Düşük Risk"
  }

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white
                    font-sans p-4 md:p-8">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="rounded-2xl p-6 mb-4 border border-white/10"
             style={{ background:
               "linear-gradient(135deg, #1A0005, #1A1A1A)" }}>
          <p className="text-xs uppercase tracking-widest
                        text-[var(--mp-teal)] font-bold mb-1">
            MEDICAL PARK ANTALYA
          </p>
          <h1 className="text-2xl font-bold mb-1">
            {audit.departmentName}
          </h1>
          <p className="text-sm text-white/60">
            Saha Denetim Raporu ·{" "}
            {audit.createdAt.toLocaleDateString("tr-TR")}
          </p>
        </div>

        {/* Risk Skoru */}
        <div className="rounded-2xl p-6 mb-4 border border-white/10
                        bg-[#141418]">
          <p className="text-xs uppercase tracking-widest
                        text-white/40 mb-4">Risk Değerlendirmesi</p>
          <div className="flex items-center gap-6">
            <div>
              <p className="text-5xl font-bold"
                 style={{ color }}>{audit.riskScore}</p>
              <span className="mt-2 inline-block px-3 py-1 rounded-full
                               text-sm font-bold text-white"
                    style={{ background: color }}>
                {riskLabels[audit.dominantLevel] ?? "Risk"}
              </span>
            </div>
            <div className="flex flex-col gap-3 text-sm">
              <div>
                <p className="text-white/40 text-xs">Olasılık</p>
                <p className="font-semibold">{audit.probability} / 5</p>
              </div>
              <div>
                <p className="text-white/40 text-xs">Şiddet</p>
                <p className="font-semibold">{audit.severity} / 5</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bilgiler */}
        <div className="rounded-2xl p-6 mb-4 border border-white/10
                        bg-[#141418] grid grid-cols-2 gap-4">
          {[
            ["Denetçi", audit.auditorName],
            ["Lokasyon", audit.locationName],
            ["Tarih", audit.createdAt.toLocaleDateString("tr-TR")],
            ["Durum", audit.status],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-white/40 text-xs mb-1">{label}</p>
              <p className="font-semibold text-sm">{value}</p>
            </div>
          ))}
        </div>

        {/* Bulgular */}
        {audit.description && (
          <div className="rounded-2xl p-6 mb-4 border border-white/10
                          bg-[#141418]">
            <p className="text-xs uppercase tracking-widest
                          text-white/40 mb-3">Bulgular</p>
            <p className="text-sm leading-relaxed text-white/80">
              {audit.description}
            </p>
          </div>
        )}

        {/* AI Tavsiye */}
        {audit.aiSuggestion && (
          <div className="rounded-2xl p-6 mb-4 border-l-4
                          bg-[#1C1C23] border-white/10"
               style={{ borderLeftColor: color }}>
            <p className="text-xs uppercase tracking-widest mb-3"
               style={{ color }}>✦ Yapay Zeka Analizi</p>
            <p className="text-sm leading-relaxed text-white/80">
              {audit.aiSuggestion}
            </p>
          </div>
        )}

        {/* Fotoğraflar — yalnızca photoUrls dolu ise göster */}
        {audit.photoUrls && audit.photoUrls.length > 0 && (
          <div className="rounded-2xl p-6 mb-4 border border-white/10
                          bg-[#141418]">
            <p className="text-xs uppercase tracking-widest
                          text-white/40 mb-3">
              Fotoğraflar ({audit.photoUrls.length})
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {audit.photoUrls.map((url, i) => (
                <a
                  key={i}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block aspect-square rounded-xl overflow-hidden
                             border border-white/10 hover:border-white/30
                             transition-colors"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Fotoğraf ${i + 1}`}
                    className="w-full h-full object-cover"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-white/20 text-xs mt-8">
          Bu rapor Saha Denetim Pro ile oluşturulmuştur ·
          Medical Park Antalya
        </p>
      </div>
    </div>
  )
}
