"use client"

import { useState } from "react"
import Image from "next/image"
import { AlertTriangle, MapPin, X, Loader2 } from "lucide-react"
import { useRiskPoints } from "@/lib/hooks/useRiskPoints"
import Link from "next/link"

const BLOCKS = [
  { id: "C", label: "C Blok", floors: [-2,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13] },
  { id: "A", label: "A Blok", floors: [4,5,6,7,8,9,10,11,12,13] },
  { id: "B", label: "B Blok", floors: [4,5,6,7,8,9,10,11,12,13] },
]

const FLOOR_LABELS: Record<string, string> = {
  "-2": "-2. Kat • Nükleer Tıp ve Radyasyon Onkolojisi",
  "-1": "-1. Kat • Ameliyathane, KVC Yoğun Bakım ve Yemekhane",
  "0": "Zemin Kat • Acil Servis, Ağız ve Diş Sağlığı, Transfüzyon",
  "1": "1. Kat • Genel Yoğun Bakım ve Yenidoğan Yoğun Bakım",
  "2": "2. Kat • Radyoloji, Laboratuvar ve Eczane",
  "3":  "3. Kat • Doğumhane ve Fizik Tedavi",
  "4":  "4. Kat • Poliklinikler",
  "5":  "5. Kat",
  "6":  "6. Kat",
  "7":  "7. Kat",
  "8":  "8. Kat",
  "9":  "9. Kat",
  "10": "10. Kat",
  "11": "11. Kat",
  "12": "12. Kat",
  "13": "13. Kat",
}

const A_FLOOR_LABELS: Record<string, string> = {
  "5": "5. Kat • Anjiyo Lab / Koroner YB",
}

const B_FLOOR_LABELS: Record<string, string> = {
  "5": "5. Kat • Göz Poliklinikleri",
  "8": "8. Kat • Kemoterapi",
}

const SEVERITY_COLORS = {
  critical: { bg: "#C8102E", ring: "#FF4444", label: "Kritik" },
  high:     { bg: "#FF6F00", ring: "#FFA000", label: "Yüksek" },
  medium:   { bg: "#F9A825", ring: "#FFD600", label: "Orta"   },
  low:      { bg: "#2E7D32", ring: "#4CAF50", label: "Düşük"  },
}

function getImagePath(block: string, floor: number): string {
  if (block === "C") return `/floor-plans/c_${floor}.png`
  if (block === "A") return `/floor-plans/a_${floor}.png`
  if (block === "B") return `/floor-plans/b_${floor}.png`
  return `/floor-plans/ortak_4.png`
}

function getFloorLabel(block: string, floor: number): string {
  if (block === "A" && A_FLOOR_LABELS[floor])
    return `${floor}. Kat • ${A_FLOOR_LABELS[floor]}`
  if (block === "B" && B_FLOOR_LABELS[floor])
    return `${floor}. Kat • ${B_FLOOR_LABELS[floor]}`
  return FLOOR_LABELS[String(floor)] ?? `${floor}. Kat`
}

export function LiveHeatmap() {
  const [activeBlock, setActiveBlock] = useState("C")
  const [activeFloor, setActiveFloor] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)

  const { points, loading } = useRiskPoints(activeBlock, activeFloor)
  const imgPath = getImagePath(activeBlock, activeFloor)
  const currentBlock = BLOCKS.find((b) => b.id === activeBlock)!
  const selectedPoint = points.find((p) => p.id === selected)

  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-border">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            Canlı Risk Haritası
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">
            Medical Park Antalya · Gerçek kat planları
          </p>
        </div>
        <div className="flex items-center gap-3 text-[10px]">
          {Object.entries(SEVERITY_COLORS).map(([k, v]) => (
            <div key={k} className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full inline-block"
                    style={{ backgroundColor: v.bg }} />
              <span className="text-muted-foreground">{v.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Block Seçici */}
      <div className="flex gap-2 px-5 pt-4">
        {BLOCKS.map((b) => (
          <button
            key={b.id}
            onClick={() => {
              setActiveBlock(b.id)
              setActiveFloor(b.floors[0])
              setSelected(null)
            }}
            className="px-4 py-1.5 rounded-lg text-xs font-semibold
                       transition-all duration-200"
            style={{
              backgroundColor: activeBlock === b.id
                ? "var(--mp-teal)" : "var(--secondary)",
              color: activeBlock === b.id
                ? "white" : "var(--muted-foreground)",
            }}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Kat Seçici */}
      <div className="flex gap-1 px-5 pt-3 pb-2 flex-wrap">
        {currentBlock.floors.map((f) => (
          <button
            key={f}
            onClick={() => { setActiveFloor(f); setSelected(null) }}
            className="w-9 h-8 rounded-lg text-xs font-semibold
                       transition-all duration-150"
            style={{
              backgroundColor: activeFloor === f
                ? "var(--mp-teal)" : "var(--secondary)",
              color: activeFloor === f
                ? "white" : "var(--muted-foreground)",
              fontSize: "11px",
            }}
          >
            {f === 0 ? "Z" : f}
          </button>
        ))}
      </div>

      {/* Kat Açıklaması */}
      <div className="px-5 pb-2">
        <p className="text-[11px] text-muted-foreground font-medium">
          {activeBlock} Blok · {getFloorLabel(activeBlock, activeFloor)}
        </p>
      </div>

      {/* Harita Alanı */}
      <div className="relative mx-5 mb-5 rounded-xl overflow-hidden
                      border border-border bg-secondary/30"
           style={{ aspectRatio: "1.4/1" }}>
        {/* Kat Planı PNG */}
        <Image
          src={imgPath}
          alt={`${activeBlock} Blok ${activeFloor}. Kat`}
          fill
          className="object-contain p-2"
          unoptimized
        />

        {/* Risk Noktaları */}
        {!loading && points.map((point) => {
          const col = SEVERITY_COLORS[point.severity]
          const isSelected = selected === point.id
          return (
            <button
              key={point.id}
              onClick={() => setSelected(
                isSelected ? null : point.id
              )}
              className="absolute transform -translate-x-1/2
                         -translate-y-1/2 transition-all duration-200
                         z-10 group"
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
            >
              {/* Pulse animasyon */}
              <span
                className="absolute inline-flex rounded-full opacity-40
                           animate-ping"
                style={{
                  width: isSelected ? 28 : 20,
                  height: isSelected ? 28 : 20,
                  backgroundColor: col.ring,
                  transform: "translate(-50%, -50%)",
                  top: "50%", left: "50%",
                }}
              />
              {/* Nokta */}
              <span
                className="relative flex rounded-full items-center
                           justify-center text-white font-bold
                           transition-all duration-200 shadow-lg"
                style={{
                  width: isSelected ? 28 : 20,
                  height: isSelected ? 28 : 20,
                  fontSize: 9,
                  backgroundColor: col.bg,
                  boxShadow: isSelected
                    ? `0 0 0 3px ${col.ring}55` : "none",
                }}
              >
                <AlertTriangle style={{ width: 9, height: 9 }} />
              </span>
            </button>
          )
        })}

        {/* Yükleniyor */}
        {loading && (
          <div className="absolute inset-0 flex items-center
                          justify-center bg-background/50 backdrop-blur-sm">
            <Loader2 className="w-5 h-5 animate-spin
                                text-muted-foreground" />
          </div>
        )}

        {/* Risk yok mesajı */}
        {!loading && points.length === 0 && (
          <div className="absolute bottom-3 left-3 bg-background/80
                          backdrop-blur-sm rounded-lg px-3 py-1.5
                          border border-border">
            <p className="text-[10px] text-muted-foreground flex
                          items-center gap-1">
              <MapPin className="w-3 h-3" />
              Bu katta kayıtlı risk yok
            </p>
          </div>
        )}
      </div>

      {/* Seçili Risk Detayı */}
      {selectedPoint && (
        <div className="mx-5 mb-5 p-4 rounded-xl border border-border
                        bg-secondary/50">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor:
                      SEVERITY_COLORS[selectedPoint.severity].bg,
                  }}
                />
                <p className="text-xs font-semibold text-foreground">
                  {selectedPoint.label}
                </p>
                <span
                  className="text-[10px] px-1.5 py-0.5 rounded font-medium"
                  style={{
                    backgroundColor:
                      SEVERITY_COLORS[selectedPoint.severity].bg + "22",
                    color: SEVERITY_COLORS[selectedPoint.severity].bg,
                  }}
                >
                  {SEVERITY_COLORS[selectedPoint.severity].label}
                </span>
              </div>
              {selectedPoint.description && (
                <p className="text-[11px] text-muted-foreground
                              line-clamp-2 mb-2">
                  {selectedPoint.description}
                </p>
              )}
              <div className="flex items-center gap-3 text-[10px]
                              text-muted-foreground">
                <span>{selectedPoint.inspector}</span>
                <span>·</span>
                <span>{selectedPoint.date}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {selectedPoint.auditId && (
                <Link
                  href={`/rapor/${selectedPoint.auditId}`}
                  className="text-[11px] font-medium hover:underline"
                  style={{ color: "var(--mp-teal)" }}
                >
                  Rapor →
                </Link>
              )}
              <button
                onClick={() => setSelected(null)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
