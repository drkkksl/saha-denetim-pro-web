"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard, Building2, FileText, Users,
  BookOpen, BrainCircuit, ChevronRight,
  LogOut, ChevronLeft, ShieldCheck, ShieldAlert,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"

const navItems = [
  { icon: LayoutDashboard, label: "Komuta Merkezi",       id: "dashboard", badge: null,    href: "/",         disabled: false },
  { icon: Building2,       label: "Hastane Hakkında",     id: "hospital",  badge: null,    href: "/hastane",  disabled: false },
  { icon: FileText,        label: "Denetim Arşivi",       id: "archive",   badge: "4",     href: "/arsiv",    disabled: false },
  { icon: Users,           label: "Personel Listesi",     id: "staff",     badge: null,    href: "/personel", disabled: false },
  { icon: BookOpen,        label: "Mevzuat Kütüphanesi",  id: "legal",     badge: "Yeni",  href: "/mevzuat",  disabled: false },
  { icon: BrainCircuit,    label: "AI Analiz",            id: "ai",        badge: null,    href: "/ai",       disabled: false },
  { icon: ShieldAlert,     label: "Canlı Risk Kaydı",     id: "risk",      badge: null,    href: "/risk-register", disabled: false },
  { icon: ShieldCheck,     label: "Aksiyon Takip & DÖF",  id: "dof",      badge: null,    href: "/dof",      disabled: false },
]

export function SidebarNav() {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()
  const active = (() => {
    if (pathname === "/")                return "dashboard"
    if (pathname.startsWith("/hastane")) return "hospital"
    if (pathname.startsWith("/arsiv"))   return "archive"
    if (pathname.startsWith("/personel"))return "staff"
    if (pathname.startsWith("/mevzuat")) return "legal"
    if (pathname.startsWith("/ai"))      return "ai"
    if (pathname.startsWith("/dof"))          return "dof"
    if (pathname.startsWith("/risk-register")) return "risk"
    return "dashboard"
  })()

  return (
    <aside
      className={cn(
        "bg-card border-r border-border flex flex-col h-full transition-all duration-300 ease-in-out",
        collapsed ? "w-[60px]" : "w-64"
      )}
    >
      {/* Collapse toggle butonu */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          "flex items-center gap-2 px-3 py-3 border-b border-border",
          "hover:bg-secondary transition-colors w-full",
          collapsed ? "justify-center" : "justify-end"
        )}
        title={collapsed ? "Menüyü Genişlet" : "Menüyü Daralt"}
      >
        {collapsed
          ? <ChevronRight className="w-4 h-4 text-muted-foreground" />
          : (
            <>
              <span className="text-xs text-muted-foreground font-medium">Daralt</span>
              <ChevronLeft className="w-4 h-4 text-muted-foreground" />
            </>
          )
        }
      </button>

      <ScrollArea className="flex-1 py-3">
        <nav className="px-2 flex flex-col gap-1">

          {/* "Ana Menü" label — sadece açıkken */}
          {!collapsed && (
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold px-3 mb-2">
              Ana Menü
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon

            /* Ortak iç içerik */
            const itemContent = (
              <>
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />

                {/* Yazı + badge — sadece açıkken */}
                {!collapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className={cn(
                        "text-[10px] px-1.5 py-0.5 rounded-md font-semibold",
                        active === item.id
                          ? "bg-primary-foreground/20 text-primary-foreground"
                          : "bg-[var(--mp-teal-light)] text-[var(--mp-teal)]"
                      )}>
                        {item.badge}
                      </span>
                    )}
                    {active === item.id && <ChevronRight className="w-4 h-4 opacity-60" />}
                  </>
                )}

                {/* Sadece daraltıldığında badge nokta göster */}
                {collapsed && item.badge && (
                  <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[var(--mp-teal)]" />
                )}
              </>
            )

            if (item.disabled) {
              return (
                <div key={item.id} className="relative group/tip">
                  <div
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl text-sm font-medium w-full",
                      collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2.5",
                      "opacity-50 cursor-not-allowed text-muted-foreground select-none"
                    )}
                  >
                    {itemContent}
                  </div>
                  {/* "Yakında" tooltip */}
                  <span className={cn(
                    "pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-gray-800 px-2 py-1 text-[11px] text-white",
                    "opacity-0 group-hover/tip:opacity-100 transition-opacity duration-150",
                    collapsed
                      ? "left-full top-1/2 ml-2 -translate-y-1/2"
                      : "left-1/2 -top-8 -translate-x-1/2"
                  )}>
                    Yakında
                  </span>
                </div>
              )
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl text-sm font-medium transition-all duration-200 w-full group",
                  collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2.5",
                  active === item.id
                    ? "bg-[var(--mp-teal)] text-primary-foreground shadow-lg shadow-[var(--mp-teal)]/20"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {itemContent}
              </Link>
            )
          })}
        </nav>

        {/* Quick Info Box — sadece açıkken */}
        {!collapsed && (
          <div className="mx-3 mt-6 p-4 rounded-xl bg-gradient-to-br from-[var(--mp-teal-light)] to-accent">
            <p className="text-xs font-semibold text-[var(--mp-teal)] mb-1">Günlük Rapor</p>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Bugün 3 denetim planlandı. Acil Servis denetimi öncelikli.
            </p>
            <button className="mt-3 text-[11px] font-semibold text-[var(--mp-teal)] hover:underline">
              Detayları Gör →
            </button>
          </div>
        )}
      </ScrollArea>

      {/* Alt profil */}
      <div className="border-t border-border p-3">
        <div className={cn(
          "flex items-center gap-3",
          collapsed && "justify-center"
        )}>
          <div className="relative shrink-0">
            <Avatar className="w-9 h-9">
              <AvatarFallback className="bg-[var(--mp-teal)] text-primary-foreground text-xs font-bold">
                DK
              </AvatarFallback>
            </Avatar>
            {/* Online nokta */}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-card" />
          </div>

          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-foreground truncate">Doruk Köksal</p>
                <p className="text-[11px] text-muted-foreground">Baş Denetçi</p>
              </div>
              <button
                className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
                aria-label="Çıkış Yap"
              >
                <LogOut className="w-4 h-4 text-muted-foreground" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}
