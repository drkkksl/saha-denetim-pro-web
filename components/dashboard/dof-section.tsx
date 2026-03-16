'use client';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';

type DofStage = 'acik' | 'analiz' | 'planlandi' | 'uygulandi' | 'kapali';

interface DofItem {
  id: string;
  title: string;
  locationName: string;
  departmentName: string;
  riskScore: number;
  riskLevel: string;
  aiSuggestion: string;
  assignedTo: string;
  deadline?: Date;
  stage: DofStage;
  createdAt: Date;
  isOverdue: boolean;
}

const STAGE_LABELS: Record<DofStage, string> = {
  acik:       '🔴 Açık',
  analiz:     '🔵 Analiz',
  planlandi:  '🟡 Planlandı',
  uygulandi:  '🟠 Uygulandı',
  kapali:     '✅ Kapandı',
};

const STAGE_COLORS: Record<DofStage, string> = {
  acik:       'bg-red-50 border-red-200',
  analiz:     'bg-blue-50 border-blue-200',
  planlandi:  'bg-yellow-50 border-yellow-200',
  uygulandi:  'bg-orange-50 border-orange-200',
  kapali:     'bg-green-50 border-green-200',
};

const RISK_COLORS: Record<string, string> = {
  'KRİTİK': 'bg-red-100 text-red-700 border-red-300',
  'YÜKSEK': 'bg-orange-100 text-orange-700 border-orange-300',
  'ORTA':   'bg-yellow-100 text-yellow-700 border-yellow-300',
  'DÜŞÜK':  'bg-green-100 text-green-700 border-green-300',
};

export default function DofSection() {
  const [dofs, setDofs] = useState<DofItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<DofStage | 'all'>('all');

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'dof_actions'), (snap) => {
      const items: DofItem[] = snap.docs.map((d) => {
        const data = d.data();
        const deadline = data.deadline ? (data.deadline as Timestamp).toDate() : undefined;
        const stage: DofStage = data.stage ?? 'acik';
        return {
          id:             d.id,
          title:          data.title ?? '',
          locationName:   data.locationName ?? '',
          departmentName: data.departmentName ?? '',
          riskScore:      data.riskScore ?? 0,
          riskLevel:      data.riskLevel ?? 'DÜŞÜK',
          aiSuggestion:   data.aiSuggestion ?? '',
          assignedTo:     data.assignedTo ?? '',
          deadline,
          stage,
          createdAt:      data.createdAt ? (data.createdAt as Timestamp).toDate() : new Date(),
          isOverdue:      deadline ? new Date() > deadline && stage !== 'kapali' : false,
        };
      });
      items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      setDofs(items);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const updateStage = async (id: string, stage: DofStage) => {
    await updateDoc(doc(db, 'dof_actions', id), { stage });
  };

  const stats = {
    kritik:   dofs.filter(d => d.riskLevel === 'KRİTİK' && d.stage !== 'kapali').length,
    gecikmus: dofs.filter(d => d.isOverdue).length,
    devam:    dofs.filter(d => d.stage !== 'kapali' && !d.isOverdue).length,
    kapali:   dofs.filter(d => d.stage === 'kapali').length,
  };

  const filtered = filter === 'all' ? dofs : dofs.filter(d => d.stage === filter);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Başlık */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Aksiyon Takip & DÖF</h1>
        <p className="text-gray-500 text-sm mt-1">Düzeltici ve Önleyici Faaliyet Yönetimi</p>
      </div>

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Kritik',    value: stats.kritik,   color: 'text-red-600 bg-red-50 border-red-200' },
          { label: 'Gecikmiş',  value: stats.gecikmus, color: 'text-orange-600 bg-orange-50 border-orange-200' },
          { label: 'Devam',     value: stats.devam,    color: 'text-blue-600 bg-blue-50 border-blue-200' },
          { label: 'Kapandı',   value: stats.kapali,   color: 'text-green-600 bg-green-50 border-green-200' },
        ].map((s) => (
          <div key={s.label} className={`rounded-xl border p-4 ${s.color}`}>
            <div className={`text-3xl font-bold ${s.color.split(' ')[0]}`}>{s.value}</div>
            <div className="text-sm mt-1 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filtre Sekmeleri */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {(['all', 'acik', 'analiz', 'planlandi', 'uygulandi', 'kapali'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
              filter === s
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-gray-200 hover:border-gray-400'
            }`}
          >
            {s === 'all' ? '📋 Tümü' : STAGE_LABELS[s]}
          </button>
        ))}
      </div>

      {/* DÖF Listesi */}
      {loading ? (
        <div className="text-center text-gray-400 py-20">Yükleniyor...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-gray-400 py-20">
          <div className="text-5xl mb-4">📋</div>
          <div className="font-medium">Kayıt bulunamadı</div>
        </div>
      ) : (
        <div className="grid gap-4">
          {filtered.map((dof) => (
            <div
              key={dof.id}
              className={`bg-white rounded-xl border-l-4 shadow-sm p-5 ${
                dof.riskScore >= 17 ? 'border-l-red-500' :
                dof.riskScore >= 10 ? 'border-l-orange-500' :
                dof.riskScore >= 5  ? 'border-l-yellow-500' :
                                      'border-l-green-500'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold text-gray-900">{dof.locationName}</span>
                    <span className="text-gray-400 text-sm">•</span>
                    <span className="text-gray-500 text-sm">{dof.departmentName}</span>
                    {dof.isOverdue && (
                      <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                        ⚠️ GECİKTİ
                      </span>
                    )}
                  </div>
                  <p className="text-gray-700 text-sm font-medium mb-2">{dof.title}</p>
                  {dof.aiSuggestion && (
                    <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-2 mb-2 line-clamp-2">
                      🤖 {dof.aiSuggestion}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                    {dof.assignedTo && <span>👤 {dof.assignedTo}</span>}
                    {dof.deadline && (
                      <span className={dof.isOverdue ? 'text-red-600 font-bold' : ''}>
                        📅 {dof.deadline.toLocaleDateString('tr-TR')}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs px-2 py-1 rounded-full border font-bold ${RISK_COLORS[dof.riskLevel] ?? 'bg-gray-100 text-gray-600'}`}>
                    {dof.riskLevel} {dof.riskScore}
                  </span>
                  <span className={`text-xs px-3 py-1 rounded-full border ${STAGE_COLORS[dof.stage]}`}>
                    {STAGE_LABELS[dof.stage]}
                  </span>
                </div>
              </div>
              {/* Aşama İlerleme */}
              {dof.stage !== 'kapali' && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex gap-2 flex-wrap">
                    <button
                      onClick={() => updateStage(dof.id, 'kapali')}
                      className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 font-medium"
                    >
                      ✅ Kapat
                    </button>
                    {dof.stage === 'acik' && (
                      <button
                        onClick={() => updateStage(dof.id, 'analiz')}
                        className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 font-medium"
                      >
                        🔍 Analize Al
                      </button>
                    )}
                    {dof.stage === 'analiz' && (
                      <button
                        onClick={() => updateStage(dof.id, 'planlandi')}
                        className="text-xs bg-yellow-600 text-white px-3 py-1.5 rounded-lg hover:bg-yellow-700 font-medium"
                      >
                        📋 Planla
                      </button>
                    )}
                    {dof.stage === 'planlandi' && (
                      <button
                        onClick={() => updateStage(dof.id, 'uygulandi')}
                        className="text-xs bg-orange-600 text-white px-3 py-1.5 rounded-lg hover:bg-orange-700 font-medium"
                      >
                        🔧 Uygula
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
