"use client";

import { useState, useMemo } from "react";
import { useRiskRegister, RiskRegisterEntry } from "@/hooks/useRiskRegister";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ClipboardList, AlertTriangle, Shield, CheckCircle } from "lucide-react";

// ─── Yardımcı fonksiyonlar ─────────────────────────────────────────────────

function getRiskBadgeClass(level: string): string {
  switch (level) {
    case "critical":
    case "very_high":
      return "bg-red-100 text-red-800 border-red-200";
    case "high":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "medium":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "low":
    default:
      return "bg-green-100 text-green-800 border-green-200";
  }
}

function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    "AÇIK": "Açık",
    "ÖNLEM_BEKLİYOR": "Önlem Bekliyor",
    "KONTROL_ALTINDA": "Kontrol Altında",
    "KABUL_EDİLEBİLİR": "Kabul Edilebilir",
  };
  return labels[status] || status;
}

function formatDate(date: Date | null): string {
  if (!date) return "-";
  return date.toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// ─── Özet Kartı ───────────────────────────────────────────────────────────

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  colorClass: string;
}

function StatCard({ title, value, icon, colorClass }: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={colorClass}>{icon}</div>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

// ─── Ana Sayfa ────────────────────────────────────────────────────────────

interface Filters {
  search: string;
  seviye: string;
  metot: string;
  durum: string;
}

export default function RiskRegisterPage() {
  const { risks, loading, stats } = useRiskRegister();

  const [filters, setFilters] = useState<Filters>({
    search: "",
    seviye: "all",
    metot: "all",
    durum: "all",
  });

  const filteredRisks = useMemo(() => {
    return risks.filter((risk: RiskRegisterEntry) => {
      if (
        filters.search &&
        !risk.hazardName.toLowerCase().includes(filters.search.toLowerCase())
      ) {
        return false;
      }

      if (filters.seviye !== "all") {
        const levelMap: Record<string, string[]> = {
          dusuk: ["low"],
          orta: ["medium"],
          yuksek: ["high"],
          kritik: ["critical", "very_high"],
        };
        if (
          levelMap[filters.seviye] &&
          !levelMap[filters.seviye].includes(risk.initialLevel)
        ) {
          return false;
        }
      }

      if (filters.metot !== "all" && risk.method !== filters.metot) {
        return false;
      }

      if (filters.durum !== "all" && risk.status !== filters.durum) {
        return false;
      }

      return true;
    });
  }, [risks, filters]);

  return (
    <div className="p-6 space-y-6">
      {/* Başlık */}
      <h1 className="text-2xl font-bold text-foreground">Canlı Risk Kaydı</h1>

      {/* Özet Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="Toplam Risk"
          value={stats.total}
          icon={<ClipboardList className="w-5 h-5" />}
          colorClass="text-blue-500"
        />
        <StatCard
          title="Kritik Risk"
          value={stats.kritik}
          icon={<AlertTriangle className="w-5 h-5" />}
          colorClass="text-red-500"
        />
        <StatCard
          title="Açık DÖF"
          value={stats.acikDof}
          icon={<Shield className="w-5 h-5" />}
          colorClass="text-orange-500"
        />
        <StatCard
          title="Kontrol Oranı"
          value={`%${stats.kontrolOrani}`}
          icon={<CheckCircle className="w-5 h-5" />}
          colorClass="text-green-500"
        />
      </div>

      {/* Filtre Bar */}
      <div className="flex flex-wrap gap-3">
        <Input
          placeholder="Tehlike ara..."
          value={filters.search}
          onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          className="w-56"
        />

        <Select
          value={filters.seviye}
          onValueChange={(v) => setFilters((f) => ({ ...f, seviye: v }))}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Seviye" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm Seviyeler</SelectItem>
            <SelectItem value="dusuk">Düşük</SelectItem>
            <SelectItem value="orta">Orta</SelectItem>
            <SelectItem value="yuksek">Yüksek</SelectItem>
            <SelectItem value="kritik">Kritik</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.metot}
          onValueChange={(v) => setFilters((f) => ({ ...f, metot: v }))}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Metot" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm Metotlar</SelectItem>
            <SelectItem value="L-Matris">L-Matris</SelectItem>
            <SelectItem value="X-Matris">X-Matris</SelectItem>
            <SelectItem value="Fine-Kinney">Fine-Kinney</SelectItem>
            <SelectItem value="FMEA">FMEA</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.durum}
          onValueChange={(v) => setFilters((f) => ({ ...f, durum: v }))}
        >
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Durum" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm Durumlar</SelectItem>
            <SelectItem value="AÇIK">Açık</SelectItem>
            <SelectItem value="ÖNLEM_BEKLİYOR">Önlem Bekliyor</SelectItem>
            <SelectItem value="KONTROL_ALTINDA">Kontrol Altında</SelectItem>
            <SelectItem value="KABUL_EDİLEBİLİR">Kabul Edilebilir</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Tablo */}
      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Yükleniyor...</div>
      ) : filteredRisks.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          {risks.length === 0
            ? "Henüz risk kaydı bulunmuyor."
            : "Filtreyle eşleşen kayıt bulunamadı."}
        </div>
      ) : (
        <div className="rounded-xl border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tehlike</TableHead>
                <TableHead>Bölüm</TableHead>
                <TableHead>Metot</TableHead>
                <TableHead>Skor</TableHead>
                <TableHead>Seviye</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead>Sorumlu</TableHead>
                <TableHead>Termin</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRisks.map((risk) => (
                <TableRow key={risk.id}>
                  {/* Tehlike */}
                  <TableCell className="font-medium max-w-[200px] truncate">
                    {risk.hazardName}
                  </TableCell>

                  {/* Bölüm */}
                  <TableCell className="text-muted-foreground text-sm">
                    {risk.department || "-"}
                  </TableCell>

                  {/* Metot */}
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {risk.method}
                    </Badge>
                  </TableCell>

                  {/* Skor */}
                  <TableCell className="font-mono text-sm">
                    {risk.residualScore !== null ? (
                      <span className="flex items-center gap-1">
                        <span>{risk.initialScore}</span>
                        <span className="text-muted-foreground">→</span>
                        <span className="text-green-600 font-semibold">
                          {risk.residualScore}
                        </span>
                        <span className="text-green-500 text-xs">↓</span>
                      </span>
                    ) : (
                      risk.initialScore
                    )}
                  </TableCell>

                  {/* Seviye */}
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${getRiskBadgeClass(
                        risk.initialLevel
                      )}`}
                    >
                      {risk.initialLevelLabel}
                    </span>
                  </TableCell>

                  {/* Durum */}
                  <TableCell>
                    <Badge variant="secondary" className="text-xs">
                      {getStatusLabel(risk.status)}
                    </Badge>
                  </TableCell>

                  {/* Sorumlu */}
                  <TableCell className="text-sm text-muted-foreground">
                    {risk.responsible || "-"}
                  </TableCell>

                  {/* Termin */}
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(risk.deadline)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
