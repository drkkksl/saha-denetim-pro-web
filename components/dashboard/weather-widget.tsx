import { CloudSun, Droplets, Wind } from "lucide-react"

export function WeatherWidget() {
  return (
    <div className="bg-gradient-to-br from-[#0C5A75] to-[#0F6B8C] rounded-2xl p-5 text-primary-foreground">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-widest opacity-70 mb-1">Antalya / Muratpaşa</p>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-bold" style={{ fontFamily: "var(--font-jakarta)" }}>18</span>
            <span className="text-lg font-light opacity-70">{"°C"}</span>
          </div>
          <p className="text-xs opacity-80 mt-1">Parçalı Bulutlu</p>
        </div>
        <CloudSun className="w-10 h-10 opacity-80" />
      </div>

      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-primary-foreground/15">
        <div className="flex items-center gap-1.5 text-[11px] opacity-80">
          <Droplets className="w-3.5 h-3.5" />
          <span>%62</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] opacity-80">
          <Wind className="w-3.5 h-3.5" />
          <span>12 km/s</span>
        </div>
      </div>
    </div>
  )
}
