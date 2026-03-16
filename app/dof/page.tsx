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
  acik:      '🔴 Açık',
  analiz:    '🔵 Analiz',
  planlandi: '🟡 Planlandı',
  uygulandi: '🟠 Uygulandı',
  kapali:    '✅ Kapandı',
};

const STAGE_COLORS: Record<DofStage, string> = {
  acik:      'bg-red-50 text-red-700 border-red-200',
  analiz:    'bg-blue-50 text-blue-700 border-blue-200',
  planlandi: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  uygulandi: 'bg-orange-50 text-orange-700 border-orange-200',
  kapali:    'bg-green-50 text-green-700 border-green-200',
};

const RISK_COLORS: Record<string, string> = {
  'KRİTİK': 'bg-red-100 text-red-700 border-red-300',
  'YÜKSEK': 'bg-orange-100 text-orange-700 border-orange-300',
  'ORTA':   'bg-yellow-100 text-yellow-700 border-yellow-300',
  'DÜŞÜK':  'bg-green-100 text-green-700 border-green-300',
};

export default function DofPage() {
  const [dofs,    setDofs]    = useState<DofItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [filter,  setFilter]  = useState<DofStage | 'all'>('all');

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, 'dof_actions'),
      (snap) => {
        const items: DofItem[] = snap.docs.map((d) => {
          const data = d.data();
          const deadline  = data.deadline ? (data.deadline as Timestamp).toDate() : undefined;
          const stage: DofStage = data.stage ?? 'acik';
          return {
            id:             d.id,
            title:          data.title          ?? '',
            locationName:   data.locationName   ?? '',
            departmentName: data.departmentName ?? '',
            riskScore:      data.riskScore      ?? 0,
            riskLevel:      data.riskLevel      ?? 'DÜŞÜK',
            aiSuggestion:   data.aiSuggestion   ?? '',
            assignedTo:     data.assignedTo     ?? '',
            deadline,
            stage,
            createdAt: data.createdAt ? (data.createdAt as Timestamp).toDate() : new Date(),
            isOverdue: deadline ? new Date() > deadline && stage !== 'kapali' : false,
          };
        });
        items.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        setDofs(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('DÖF yüklenemedi:', err);
        setError('Veriler yüklenirken hata oluştu.');
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const updateStage = async (id: string, stage: DofStage) => {
    try {
      await updateDoc(doc(db, 'dof_actions', id), { stage });
    } catch (e) {
      console.error('Aşama güncellenemedi:', e);
    }
  };

  const stats = {
    kritik:   dofs.filter(d => d.riskLevel === 'KRİTİK' && d.stage !== 'kapali').length,
    gecikmus: dofs.filter(d => d.isOverdue).length,
    devam:    dofs.filter(d => d.stage !== 'kapali' && !d.isOverdue).length,
    kapali:   dofs.filter(d => d.stage === 'kapali').length,
  };

  const filtered = filter === 'all' ? dofs : dofs.filter(d => d.stage === filter);

  return (
    <div className="p-6 space-y-6">

      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Aksiyon Takip & DÖF</h1>
          <p className="text-sm text-slate-500 mt-0.5">Düzeltici ve Önleyici Faaliyet Yönetimi</p>
        </div>
      </div>

      {/* İstatistik Kartları */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Kritik',   value: stats.kritik,   cls: 'text-red-600 bg-red-50 border-red-200' },
          { label: 'Gecikmiş', value: stats.gecikmus, cls: 'text-orange-600 bg-orange-50 border-orange-200' },
          { label: 'Devam',    value: stats.devam,    cls: 'text-blue-600 bg-blue-50 border-blue-200' },
          { label: 'Kapandı',  value: stats.kapali,   cls: 'text-green-600 bg-green-50 border-green-200' },
        ].map((s) => (
          <div key={s.label} className={`rounded-2xl border p-4 ${s.cls}`}>
            <div className={`text-3xl font-bold`}>{s.value}</div>
            <div className="text-sm mt-1 font-medium">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filtre Sekmeleri */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'acik', 'analiz', 'planlandi', 'uygulandi', 'kapali'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
              filter === s
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
            }`}
          >
            {s === 'all' ? '📋 Tümü' : STAGE_LABELS[s]}
          </button>
        ))}
      </div>

      {/* İçerik */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"/>
            <p className="text-slate-500 text-sm">DÖF kayıtları yükleniyor...</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <p className="text-red-600 font-medium">{error}</p>
            <p className="text-slate-400 text-sm mt-1">Lütfen internet bağlantınızı kontrol edin.</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📋</span>
            </div>
            <p className="text-slate-600 font-medium">
              {filter === 'all' ? 'Henüz DÖF kaydı yok' : 'Bu filtreye ait kayıt yok'}
            </p>
            <p className="text-slate-400 text-sm mt-1">
              {filter === 'all' ? 'Flutter uygulamasından DÖF oluşturabilirsiniz.' : 'Farklı bir filtre deneyin.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((dof) => (
            <div
              key={dof.id}
              className={`bg-white rounded-2xl border-l-4 shadow-sm p-5 ${
                dof.riskScore >= 17 ? 'border-l-red-500' :
                dof.riskScore >= 10 ? 'border-l-orange-500' :
                dof.riskScore >= 5  ? 'border-l-yellow-500' :
                                      'border-l-green-500'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-bold text-slate-900">{dof.locationName}</span>
                    {dof.departmentName && (
                      <>
                        <span className="text-slate-300">•</span>
                        <span className="text-slate-500 text-sm">{dof.departmentName}</span>
                      </>
                    )}
                    {dof.isOverdue && (
                      <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
                        ⚠️ GECİKTİ
                      </span>
                    )}
                  </div>
                  {dof.title && (
                    <p className="text-slate-700 text-sm font-medium mb-2">{dof.title}</p>
                  )}
                  {dof.aiSuggestion && (
                    <p className="text-xs text-slate-500 bg-slate-50 rounded-xl p-2.5 mb-2 line-clamp-2">
                      🤖 {dof.aiSuggestion}
                    </p>
                  )}
                  <div className="flex items-center gap-4 text-xs text-slate-500 flex-wrap">
                    {dof.assignedTo && <span>👤 {dof.assignedTo}</span>}
                    {dof.deadline && (
                      <span className={dof.isOverdue ? 'text-red-600 font-bold' : ''}>
                        📅 {dof.deadline.toLocaleDateString('tr-TR')}
                      </span>
                    )}
                    <span className="text-slate-300">
                      {dof.createdAt.toLocaleDateString('tr-TR')}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={`text-xs px-2.5 py-1 rounded-full border font-bold ${RISK_COLORS[dof.riskLevel] ?? 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                    {dof.riskLevel} — {dof.riskScore}
                  </span>
                  <span className={`text-xs px-3 py-1 rounded-full border ${STAGE_COLORS[dof.stage]}`}>
                    {STAGE_LABELS[dof.stage]}
                  </span>
                </div>
              </div>
              {dof.stage !== 'kapali' && (
                <div className="mt-4 pt-4 border-t border-slate-100 flex gap-2 flex-wrap">
                  <button
                    onClick={() => updateStage(dof.id, 'kapali')}
                    className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 font-medium transition-colors"
                  >✅ Kapat</button>
                  {dof.stage === 'acik' && (
                    <button
                      onClick={() => updateStage(dof.id, 'analiz')}
                      className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 font-medium transition-colors"
                    >🔍 Analize Al</button>
                  )}
                  {dof.stage === 'analiz' && (
                    <button
                      onClick={() => updateStage(dof.id, 'planlandi')}
                      className="text-xs bg-yellow-600 text-white px-3 py-1.5 rounded-lg hover:bg-yellow-700 font-medium transition-colors"
                    >📋 Planla</button>
                  )}
                  {dof.stage === 'planlandi' && (
                    <button
                      onClick={() => updateStage(dof.id, 'uygulandi')}
                      className="text-xs bg-orange-600 text-white px-3 py-1.5 rounded-lg hover:bg-orange-700 font-medium transition-colors"
                    >🔧 Uygula</button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
