import { ExternalLink, BookOpen } from "lucide-react"
const MEVZUAT = [
  { baslik: "6331 Sayılı İSG Kanunu",                      aciklama: "İş Sağlığı ve Güvenliği temel kanun",        url: "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6331&MevzuatTur=1&MevzuatTertip=5", tarih: "2012", renk: "border-l-teal-500" },
  { baslik: "İşyeri Hekimi ve Güvenlik Uzmanı Yönetmeliği", aciklama: "OSGB ve İSGB düzenlemeleri",                url: "https://www.mevzuat.gov.tr", tarih: "2013", renk: "border-l-blue-500" },
  { baslik: "Risk Değerlendirmesi Yönetmeliği",             aciklama: "İşyerlerinde risk analizi zorunluluğu",      url: "https://www.mevzuat.gov.tr", tarih: "2012", renk: "border-l-orange-500" },
  { baslik: "Sağlık Tesisleri Güvenlik Yönetmeliği",        aciklama: "Hastanelere özel ISG kuralları",             url: "https://www.resmigazete.gov.tr", tarih: "2015", renk: "border-l-red-500" },
  { baslik: "Acil Durum Planları Yönetmeliği",              aciklama: "Tahliye ve acil müdahale planları",          url: "https://www.mevzuat.gov.tr", tarih: "2013", renk: "border-l-violet-500" },
  { baslik: "Biyolojik Etkenlere Maruziyet Yönetmeliği",   aciklama: "Hastanelerde enfeksiyon ve biyolojik riskler", url: "https://www.mevzuat.gov.tr", tarih: "2013", renk: "border-l-pink-500" },
  { baslik: "ÇSGB Mevzuat Portalı",                        aciklama: "Tüm iş sağlığı mevzuatı — güncel",          url: "https://www.csgb.gov.tr", tarih: "Güncel", renk: "border-l-slate-400" },
]
export default function MevzuatPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Mevzuat Kütüphanesi</h1>
        <p className="text-sm text-slate-500 mt-0.5">ISG yasal mevzuat ve yönetmelikler — 2025 güncel</p>
      </div>
      <div className="space-y-2">
        {MEVZUAT.map((m, i) => (
          <a key={i} href={m.url} target="_blank" rel="noopener noreferrer"
            className={`flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 border-l-4 ${m.renk} hover:shadow-md transition-all group`}>
            <BookOpen className="w-5 h-5 text-slate-400 shrink-0 group-hover:text-teal-600 transition-colors"/>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-slate-800 text-sm group-hover:text-teal-700 transition-colors">{m.baslik}</div>
              <div className="text-xs text-slate-500 mt-0.5">{m.aciklama}</div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="text-xs text-slate-400 font-medium">{m.tarih}</span>
              <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-teal-500 transition-colors"/>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
