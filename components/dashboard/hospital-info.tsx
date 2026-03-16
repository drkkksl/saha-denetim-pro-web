import { Award, MapPin, Phone } from "lucide-react"

export function HospitalInfo() {
  return (
    <div className="bg-card rounded-2xl border border-border overflow-hidden">
      {/* Hero Image */}
      <div className="relative h-32 bg-gradient-to-r from-[var(--mp-teal)] to-[#147B9B] flex items-center justify-center">
        <div className="text-center text-primary-foreground">
          <Award className="w-8 h-8 mx-auto mb-1 opacity-80" />
          <p className="text-[10px] uppercase tracking-widest opacity-70">JCI Akreditasyonlu</p>
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-sm font-semibold text-foreground" style={{ fontFamily: "var(--font-jakarta)" }}>
          Medical Park Antalya
        </h3>
        <p className="text-[11px] text-muted-foreground leading-relaxed mt-1.5">
          Bölgenin en kapsamlı sağlık kompleksi. İSG birimi olarak hedef: sıfır iş kazası.
        </p>

        <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <MapPin className="w-3.5 h-3.5" style={{ color: "var(--mp-teal)" }} />
            Muratpaşa, Antalya
          </div>
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <Phone className="w-3.5 h-3.5" style={{ color: "var(--mp-teal)" }} />
            0242 314 34 34
          </div>
        </div>
      </div>
    </div>
  )
}
