import { ActivityChart } from "@/components/dashboard/activity-chart"
import { BrainCircuit } from "lucide-react"
export default function AiPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">AI Analiz</h1>
        <p className="text-sm text-slate-500 mt-0.5">Yapay zeka destekli ISG özeti ve öneriler</p>
      </div>
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-5 text-white">
        <div className="flex items-center gap-3">
          <BrainCircuit className="w-6 h-6 text-emerald-200"/>
          <div>
            <div className="font-bold">AI Motor Aktif</div>
            <div className="text-emerald-200 text-xs">Groq LLaMA · Gerçek zamanlı analiz</div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
        <ActivityChart />
      </div>
    </div>
  )
}
