import { Fingerprint, ArrowRight } from "lucide-react"

export function WelcomeBanner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[var(--mp-teal)] via-[#0E7FA0] to-[#147B9B] p-6 lg:p-8 text-primary-foreground">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 opacity-10">
        <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <circle cx="100" cy="100" r="80" stroke="currentColor" strokeWidth="2" />
          <circle cx="100" cy="100" r="60" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="40" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="20" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      </div>
      <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-primary-foreground/5 rounded-full" />
      <div className="absolute top-4 right-[30%] w-16 h-16 bg-primary-foreground/5 rounded-full" />

      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 bg-primary-foreground/15 backdrop-blur-sm px-3 py-1.5 rounded-full text-xs font-medium mb-4">
          <Fingerprint className="w-3.5 h-3.5" />
          Sistem sizi otomatik tanıdı
        </div>

        <h2 className="text-xl lg:text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-jakarta)" }}>
          Hoş Geldiniz, Doruk
        </h2>
        <p className="text-sm opacity-90 max-w-lg leading-relaxed">
          Medical Park Antalya Hastanesi anlık İSG durum özeti ve denetim raporlarınız aşağıda hazırdır.
        </p>

        <button className="mt-4 inline-flex items-center gap-2 bg-primary-foreground/15 hover:bg-primary-foreground/25 transition-colors px-4 py-2 rounded-xl text-sm font-medium backdrop-blur-sm">
          Günlük Özet Raporu
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
