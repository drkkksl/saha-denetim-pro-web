'use client'

import { useEffect, useState } from 'react'
import {
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  doc,
  getDoc,
  where,
  Timestamp,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

export interface Audit {
  id: string
  departmentName: string
  locationName: string
  auditorName: string
  riskScore: number
  probability: number
  severity: number
  dominantLevel: string
  description: string
  aiSuggestion: string
  status: string
  createdAt: Date
  deadline?: Date
  imagePath?: string
  photoUrls?: string[]
}

// dominantLevel hesapla:
function computeDominantLevel(score: number): string {
  if (score >= 20) return 'critical';
  if (score >= 15) return 'high';
  if (score >= 10) return 'important';
  if (score >= 5)  return 'medium';
  return 'low';
}

function toAudit(id: string, data: Record<string, unknown>): Audit {
  const toDate = (v: unknown): Date => {
    if (v instanceof Timestamp) return v.toDate()
    if (v instanceof Date) return v
    return new Date()
  }
  return {
    id,
    departmentName: (data.departmentName ?? data.department ?? '') as string,
    locationName: (data.locationName ?? data.location ?? '') as string,
    auditorName: (data.auditorName ?? data.auditor_name ?? '') as string,
    riskScore: Number(data.riskScore ?? 0),
    probability: Number(data.probability ?? 1),
    severity: Number(data.severity ?? 1),
    dominantLevel: computeDominantLevel(Number(data.riskScore ?? 0)),
    description: (data.description ?? '') as string,
    aiSuggestion: (data.aiSuggestion ?? data.ai_recommendation ?? '') as string,
    status: (data.status ?? 'AÇIK') as string,
    createdAt: toDate(data.createdAt ?? data.created_at),
    deadline: data.deadline ? toDate(data.deadline) : undefined,
    imagePath: data.imagePath as string | undefined,
    photoUrls: Array.isArray(data.photoUrls) ? (data.photoUrls as string[]) : undefined,
  }
}

// Son N denetimi gerçek zamanlı dinle
export function useRecentAudits(limitCount = 20) {
  const [audits, setAudits] = useState<Audit[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const q = query(
      collection(db, 'audits'),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    )
    const unsub = onSnapshot(q, (snap) => {
      setAudits(snap.docs.map((d) => toAudit(d.id, d.data() as Record<string, unknown>)))
      setLoading(false)
    })
    return unsub
  }, [limitCount])

  return { audits, loading }
}

// Tek denetim — rapor sayfası için
export function useAudit(id: string) {
  const [audit, setAudit] = useState<Audit | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    getDoc(doc(db, 'audits', id)).then((snap) => {
      if (snap.exists()) {
        setAudit(toAudit(snap.id, snap.data() as Record<string, unknown>))
      }
      setLoading(false)
    })
  }, [id])

  return { audit, loading }
}

// Özet istatistikler
export function useAuditStats() {
  const { audits, loading } = useRecentAudits(500)

  const stats = {
    total: audits.length,
    completed: audits.filter(a =>
      a.status === 'KAPALI' || a.status === 'completed'
    ).length,
    openRisks: audits.filter(a =>
      (a.status === 'AÇIK' || a.status === 'ACIK' || a.status === 'open') &&
      ['high', 'critical', 'important'].includes(a.dominantLevel)
    ).length,
    avgScore: audits.length
      ? Math.round(audits.reduce((s, a) => s + a.riskScore, 0) / audits.length)
      : 0,
    departments: [...new Set(audits.map((a) => a.departmentName))].length,
  }

  return { stats, loading }
}

// Aylık aktivite (aktivite grafiği için)
export function useMonthlyActivity() {
  const { audits, loading } = useRecentAudits(500)

  const months = ['Oca','Şub','Mar','Nis','May','Haz',
                   'Tem','Ağu','Eyl','Eki','Kas','Ara']
  const data = months.map((month, i) => ({
    month,
    denetim: audits.filter((a) => a.createdAt.getMonth() === i).length,
    risk: audits.filter(
      (a) => a.createdAt.getMonth() === i &&
      ['high','critical'].includes(a.dominantLevel)
    ).length,
  }))

  return { data, loading }
}
