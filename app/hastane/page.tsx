import { Building2, MapPin, Phone, Award, Users, ShieldCheck } from "lucide-react"
export default function HastanePage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Hastane Hakkında</h1>
        <p className="text-sm text-slate-500 mt-0.5">Medical Park Antalya kurumsal bilgiler</p>
      </div>
      <div className="bg-gradient-to-r from-teal-700 to-teal-900 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-4">
          <Award className="w-8 h-8 text-teal-200" />
          <div>
            <div className="text-2xl font-bold">Medical Park Antalya</div>
            <div className="text-teal-300 text-sm">JCI Akreditasyonlu · Bölgenin En Büyük Sağlık Kompleksi</div>
          </div>
        </div>
        <p className="text-teal-100 text-sm leading-relaxed">
          Medical Park Antalya Hastanesi, uluslararası JCI akreditasyonuna sahip, 
          bölgenin en kapsamlı sağlık hizmetleri sunan kurumudur. 
          ISG birimi olarak hedefimiz sıfır iş kazasıdır.
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: <Users className="w-5 h-5 text-teal-600"/>,       val: "500+",  label: "Personel" },
          { icon: <Building2 className="w-5 h-5 text-blue-600"/>,   val: "17",    label: "Aktif Bölüm" },
          { icon: <ShieldCheck className="w-5 h-5 text-green-600"/>,val: "JCI",   label: "Akreditasyon" },
          { icon: <Award className="w-5 h-5 text-orange-600"/>,     val: "2008",  label: "Kuruluş Yılı" },
        ].map((s,i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-4 text-center shadow-sm">
            <div className="flex justify-center mb-2">{s.icon}</div>
            <div className="text-2xl font-bold text-slate-800">{s.val}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
        <h3 className="font-semibold text-slate-700">İletişim Bilgileri</h3>
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <MapPin className="w-4 h-4 text-teal-600 shrink-0"/>
          Muratpaşa, Antalya, Türkiye
        </div>
        <div className="flex items-center gap-3 text-sm text-slate-600">
          <Phone className="w-4 h-4 text-teal-600 shrink-0"/>
          0242 314 34 34
        </div>
      </div>
    </div>
  )
}
