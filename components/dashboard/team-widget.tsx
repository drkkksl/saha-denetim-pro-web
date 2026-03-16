import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MapPin } from "lucide-react"

const teamMembers = [
  { initials: "DK", name: "Doruk Köksal", role: "Acil Servis", color: "var(--mp-teal)", status: "active" },
  { initials: "AY", name: "Ahmet Yılmaz", role: "Yemekhane", color: "#3B82F6", status: "active" },
  { initials: "MD", name: "Mehmet Demir", role: "Poliklinikler", color: "#8B5CF6", status: "active" },
]

export function TeamWidget() {
  return (
    <div className="bg-card rounded-2xl border border-border p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-foreground" style={{ fontFamily: "var(--font-jakarta)" }}>
          Sahadaki Ekip
        </h3>
        <span className="text-[10px] font-semibold px-2 py-1 rounded-full bg-[var(--mp-success-light)] text-[var(--mp-success)]">
          {teamMembers.length} Aktif
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {teamMembers.map((member) => (
          <div key={member.initials} className="flex items-center gap-3 p-2 rounded-xl hover:bg-secondary/50 transition-colors">
            <div className="relative">
              <Avatar className="w-9 h-9">
                <AvatarFallback
                  className="text-xs font-bold text-primary-foreground"
                  style={{ backgroundColor: member.color }}
                >
                  {member.initials}
                </AvatarFallback>
              </Avatar>
              {member.status === "active" && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[var(--mp-success)] border-2 border-card rounded-full" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-foreground truncate">{member.name}</p>
              <div className="flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-muted-foreground" />
                <span className="text-[11px] text-muted-foreground">{member.role}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
