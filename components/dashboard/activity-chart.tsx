"use client"

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { useMonthlyActivity } from "@/lib/hooks/useAudits"

export function ActivityChart() {
  const { data, loading } = useMonthlyActivity()
  return (
    <div className="bg-card rounded-2xl border border-border p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-foreground" style={{ fontFamily: "var(--font-jakarta)" }}>
            Denetim Aktivitesi
          </h3>
          <p className="text-[11px] text-muted-foreground mt-0.5">Yıllık denetim ve risk trendi</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--mp-teal)" }} />
            <span className="text-[11px] text-muted-foreground">Denetim</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--mp-danger)" }} />
            <span className="text-[11px] text-muted-foreground">Risk</span>
          </div>
        </div>
      </div>

      {loading 
        ? <div className="h-52 flex items-center justify-center 
                          text-muted-foreground text-xs"> 
            Yükleniyor... 
          </div> 
        : <div className="h-52"> 
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tealGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0F6B8C" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#0F6B8C" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#DC2626" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#DC2626" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748B", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "12px",
                    fontSize: "12px",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                  labelStyle={{ fontWeight: 600, color: "#1E293B" }}
                />
                <Area
                  type="monotone"
                  dataKey="denetim"
                  stroke="#0F6B8C"
                  strokeWidth={2}
                  fill="url(#tealGradient)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#0F6B8C", stroke: "#fff", strokeWidth: 2 }}
                  name="Denetim"
                />
                <Area
                  type="monotone"
                  dataKey="risk"
                  stroke="#DC2626"
                  strokeWidth={2}
                  fill="url(#redGradient)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#DC2626", stroke: "#fff", strokeWidth: 2 }}
                  name="Açık Risk"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
      }
    </div>
  )
}
