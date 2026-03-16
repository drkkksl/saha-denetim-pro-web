"use client";

import { useState, useEffect, useMemo } from "react";
import { collection, query, orderBy, onSnapshot, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

// Firestore'dan gelen ham veriyi temsil eder
export interface RiskRegisterEntry {
  id: string;
  hazardName: string;
  department: string;
  location: string;
  category: string;
  method: string;
  initialScore: number;
  initialLevelLabel: string;
  initialLevel: string;
  residualScore: number | null;
  residualLevelLabel: string | null;
  status: string;
  responsible: string;
  deadline: Date | null;
  dofId: string;
  source: string;
  detectionCount: number;
  updatedAt: Date;
}

export interface RiskStats {
  total: number;
  kritik: number;
  acikDof: number;
  kontrolOrani: number;
}

export function useRiskRegister() {
  const [risks, setRisks] = useState<RiskRegisterEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, "risk_register"),
      orderBy("updatedAt", "desc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => {
          const d = doc.data();
          const initialRisk = d.initialRisk || {};
          const residualRisk = d.residualRisk || null;
          const controls = d.controls || {};
          const lifecycle = d.lifecycle || {};

          return {
            id: doc.id,
            hazardName: d.hazardName || "",
            department: d.department || "",
            location: d.location || "",
            category: d.category || "",
            method: d.method || "L-Matris",
            initialScore: initialRisk.score ?? 0,
            initialLevelLabel: initialRisk.levelLabel || "Düşük",
            initialLevel: initialRisk.level || "low",
            residualScore: residualRisk?.score ?? null,
            residualLevelLabel: residualRisk?.levelLabel ?? null,
            status: lifecycle.status || "AÇIK",
            responsible: controls.responsible || "",
            deadline: controls.deadline instanceof Timestamp
              ? controls.deadline.toDate()
              : null,
            dofId: lifecycle.dofId || "",
            source: lifecycle.source || "audit",
            detectionCount: lifecycle.detectionCount ?? 1,
            updatedAt: d.updatedAt instanceof Timestamp
              ? d.updatedAt.toDate()
              : new Date(),
          } as RiskRegisterEntry;
        });

        setRisks(data);
        setLoading(false);
      },
      (error) => {
        console.error("Risk register dinleme hatası:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Hesaplanmış istatistikler
  const stats: RiskStats = useMemo(() => {
    const kritik = risks.filter((r) => {
      const level = r.initialLevel;
      return level === "critical" || level === "very_high";
    }).length;

    const acikDof = risks.filter(
      (r) => r.status === "AÇIK" || r.status === "ÖNLEM_BEKLİYOR"
    ).length;

    const kontrolAltinda = risks.filter(
      (r) => r.status === "KONTROL_ALTINDA" || r.status === "KABUL_EDİLEBİLİR"
    ).length;

    const kontrolOrani =
      risks.length > 0
        ? Math.round((kontrolAltinda / risks.length) * 100)
        : 0;

    return {
      total: risks.length,
      kritik,
      acikDof,
      kontrolOrani,
    };
  }, [risks]);

  return { risks, loading, stats };
}
