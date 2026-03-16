import { ArchiveTable } from "@/components/dashboard/archive-table"
export default function ArsivPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Denetim Arşivi</h1>
        <p className="text-sm text-slate-500 mt-0.5">Tüm denetim kayıtları ve raporlar</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <ArchiveTable />
      </div>
    </div>
  )
}
