"use client"

import Link from "next/link"
import { ExternalLink, FileText, Scale, Megaphone, ChevronRight } from "lucide-react"

const USEFUL_LINKS = [
  {
    id: "resmigazete",
    title: "Resmi Gazete",
    description: "Yürürlüğe giren yeni yönetmelik ve tebliğler",
    url: "https://www.resmigazete.gov.tr",
    icon: FileText,
    color: "bg-red-50 text-red-600",
    hoverBorder: "hover:border-red-200",
    hoverBg: "hover:bg-red-50/50"
  },
  {
    id: "mevzuat",
    title: "Mevzuat Bilgi Sistemi",
    description: "Kanun, KHK, Tüzük ve Yönetmelik arşivi",
    url: "https://www.mevzuat.gov.tr",
    icon: Scale,
    color: "bg-blue-50 text-blue-600",
    hoverBorder: "hover:border-blue-200",
    hoverBg: "hover:bg-blue-50/50"
  },
  {
    id: "csgb",
    title: "İSG Genel Müdürlüğü",
    description: "Çalışma Bakanlığı İSG duyuru ve yayınları",
    url: "https://www.csgb.gov.tr/isggm/duyurular",
    icon: Megaphone,
    color: "bg-emerald-50 text-emerald-600",
    hoverBorder: "hover:border-emerald-200",
    hoverBg: "hover:bg-emerald-50/50"
  }
]

export function LegalRadar() {
  return (
    <div className="bg-card rounded-xl border border-border flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border bg-muted/20">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Scale className="w-5 h-5 text-primary" />
          Mevzuat ve Duyurular
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          Resmi kaynaklara hızlı erişim
        </p>
      </div>

      {/* Links List */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        {USEFUL_LINKS.map((item) => (
          <Link
            key={item.id}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`
              group flex items-start gap-4 p-4 rounded-xl border border-border/50
              transition-all duration-200 bg-card/50
              ${item.hoverBorder} ${item.hoverBg} hover:shadow-sm
            `}
          >
            {/* Icon Box */}
            <div className={`
              w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
              ${item.color} transition-transform group-hover:scale-110
            `}>
              <item.icon className="w-5 h-5" />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4 className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                  {item.title}
                </h4>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                {item.description}
              </p>
            </div>

            {/* Arrow (Mobile/Small screens hidden, visible on hover desktop) */}
            <div className="self-center hidden sm:block opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200">
              <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
            </div>
          </Link>
        ))}
      </div>

      {/* Footer Info */}
      <div className="px-4 py-3 bg-muted/10 border-t border-border">
        <p className="text-[10px] text-center text-muted-foreground">
          Bağlantılar resmi devlet sitelerine yönlendirir.
        </p>
      </div>
    </div>
  )
}
