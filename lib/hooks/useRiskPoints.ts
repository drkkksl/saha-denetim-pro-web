'use client'

import { useEffect, useState } from 'react'
import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Audit } from './useAudits'

export interface RiskPoint {
  id: string
  x: number        // % sol (0-100)
  y: number        // % üst (0-100)
  block: string    // 'A' | 'B' | 'C' | 'ORTAK'
  floor: number    // -2 .. 13
  label: string
  description: string
  severity: 'critical' | 'high' | 'medium' | 'low'
  auditId?: string
  inspector: string
  date: string
}

// Firestore'daki audit'leri risk noktalarına dönüştür
function auditToRiskPoint(audit: Audit): RiskPoint | null {
  // departmentName'den blok ve kat bilgisini çıkar
  // Ör: "ANT.A.5.1101" → A blok, 5. kat
  const locMatch = audit.locationName?.match(/ANT\.([ABC])\.(-?\d+)\./)
  const block = locMatch ? locMatch[1] : 'C'
  const floor = locMatch ? parseInt(locMatch[2]) : 0

  // Risk seviyesi
  const sev = audit.dominantLevel
  const severity: RiskPoint['severity'] =
    sev === 'high' || sev === 'critical' ? 'critical' :
    sev === 'important' ? 'high' :
    sev === 'medium' || sev === 'possible' ? 'medium' : 'low'

  // Koordinat: yoksa merkeze koy, gerçek koordinat sonra eklenebilir
  const x = (audit as unknown as Record<string, unknown>).locationX as number ?? 50
  const y = (audit as unknown as Record<string, unknown>).locationY as number ?? 50

  return {
    id: audit.id,
    x,
    y,
    block,
    floor,
    label: audit.departmentName,
    description: audit.description || '',
    severity,
    auditId: audit.id,
    inspector: audit.auditorName,
    date: audit.createdAt.toLocaleDateString('tr-TR'),
  }
}

export function useRiskPoints(block: string, floor: number) {
  const [points, setPoints] = useState<RiskPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Tüm denetimleri çek, filtrele
    const q = query(collection(db, 'audits'))
    const unsub = onSnapshot(q, (snap) => {
      const all = snap.docs
        .map((d) => {
          const data = d.data()
          const audit: Audit = {
            id: d.id,
            departmentName: data.departmentName ?? data.department ?? '',
            locationName: data.locationName ?? data.location ?? '',
            auditorName: data.auditorName ?? '',
            riskScore: Number(data.riskScore ?? 0),
            probability: Number(data.probability ?? 1),
            severity: Number(data.severity ?? 1),
            dominantLevel: data.dominantLevel ?? 'low',
            description: data.description ?? '',
            aiSuggestion: data.aiSuggestion ?? '',
            status: data.status ?? 'completed',
            createdAt: data.createdAt?.toDate?.() ?? new Date(),
            locationX: data.locationX,
            locationY: data.locationY,
            block: data.block,
            floor: data.floor,
          } as Audit & { locationX?: number; locationY?: number; block?: string; floor?: number }
          return auditToRiskPoint(audit)
        })
        .filter((p): p is RiskPoint => p !== null)
        .filter((p) => p.block === block && p.floor === floor)
      setPoints(all)
      setLoading(false)
    })
    return unsub
  }, [block, floor])

  return { points, loading }
}
