'use client';
import { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { WeatherWidget } from '@/components/dashboard/weather-widget';

export default function RightPanel() {
  const [audits, setAudits] = useState<any[]>([]);
  const [dofs, setDofs] = useState<any[]>([]);

  useEffect(() => {
    const unsub1 = onSnapshot(
      query(collection(db, 'audits'), orderBy('createdAt', 'desc'), limit(20)),
      (snap) => setAudits(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
    const unsub2 = onSnapshot(
      collection(db, 'dof_actions'),
      (snap) => setDofs(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
    return () => { unsub1(); unsub2(); };
  }, []);

  const isgScore = Math.max(0, 100 - (audits.filter(a => a.riskScore >= 10).length * 3));
  // ✅ FIX: status karşılaştırması büyük/küçük harf bağımsız
  const critical = audits.filter(a =>
    a.riskScore >= 17 && (a.status || '').toUpperCase() !== 'KAPALI'
  );
  const overdue = dofs.filter((d: any) => {
    if (!d.deadline || d.stage === 'kapali') return false;
    return new Date() > d.deadline.toDate?.();
  });
  const todayAudits = audits.filter(a => {
    const d = a.createdAt?.toDate?.();
    if (!d) return false;
    return d.toDateString() === new Date().toDateString();
  });
  const openDofs   = dofs.filter((d: any) => d.stage !== 'kapali');
  const closedDofs = dofs.filter((d: any) => d.stage === 'kapali');

  const scoreColor     = isgScore >= 80 ? '#22c55e' : isgScore >= 60 ? '#f59e0b' : '#ef4444';
  const circumference  = 2 * Math.PI * 36;
  const dashOffset     = circumference - (isgScore / 100) * circumference;

  // ✅ FIX: konum adını güvenli şekilde göster — regex replace kaldırıldı
  const safeLabel = (a: any) =>
    (a.locationName || a.departmentName || 'Bilinmeyen Konum') as string;

  return (
    <div className="flex flex-col gap-4">
      {/* Hava Durumu */}
      <WeatherWidget />

      {/* ISG Güvenlik Skoru */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          🛡️ ISG Güvenlik Skoru
        </div>
        <div className="flex items-center gap-4">
          <svg width="88" height="88" viewBox="0 0 88 88">
            <circle cx="44" cy="44" r="36" fill="none" stroke="#f1f5f9" strokeWidth="8"/>
            <circle
              cx="44" cy="44" r="36" fill="none"
              stroke={scoreColor} strokeWidth="8"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              transform="rotate(-90 44 44)"
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
            <text x="44" y="44" textAnchor="middle" dy="0.35em"
              fontSize="18" fontWeight="bold" fill={scoreColor}>
              {isgScore}
            </text>
          </svg>
          <div>
            <div className="text-2xl font-bold" style={{ color: scoreColor }}>
              {isgScore >= 80 ? 'İYİ' : isgScore >= 60 ? 'ORTA' : 'KRİTİK'}
            </div>
            <div className="text-xs text-gray-400 mt-1">100 üzerinden</div>
            <div className="text-xs text-gray-500 mt-1">
              {audits.filter(a => a.riskScore >= 10).length} aktif yüksek risk
            </div>
          </div>
        </div>
      </div>

      {/* Canlı Uyarılar */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          ⚡ Canlı Uyarılar
        </div>
        <div className="flex flex-col gap-2">
          {critical.length > 0 ? critical.slice(0, 3).map((a, i) => (
            <div key={i} className="flex items-center gap-2 bg-red-50 rounded-lg px-3 py-2">
              <span className="animate-pulse w-2 h-2 rounded-full bg-red-500 shrink-0"/>
              {/* ✅ FIX: replace regex yok, doğrudan string kullan */}
              <span className="text-xs text-red-700 font-medium truncate">
                🔴 {safeLabel(a)} — {a.riskScore} puan
              </span>
            </div>
          )) : (
            <div className="flex items-center gap-2 bg-green-50 rounded-lg px-3 py-2">
              <span className="w-2 h-2 rounded-full bg-green-500 shrink-0"/>
              <span className="text-xs text-green-700 font-medium">✅ Kritik risk yok</span>
            </div>
          )}
          {overdue.length > 0 && (
            <div className="flex items-center gap-2 bg-orange-50 rounded-lg px-3 py-2">
              <span className="animate-pulse w-2 h-2 rounded-full bg-orange-500 shrink-0"/>
              <span className="text-xs text-orange-700 font-medium">
                🟡 {overdue.length} gecikmiş DÖF var
              </span>
            </div>
          )}
          {todayAudits.length > 0 && (
            <div className="flex items-center gap-2 bg-blue-50 rounded-lg px-3 py-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0"/>
              <span className="text-xs text-blue-700 font-medium">
                🔵 Bugün {todayAudits.length} denetim yapıldı
              </span>
            </div>
          )}
        </div>
      </div>

      {/* DÖF Özeti */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
          📋 DÖF Özeti
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-red-50 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-red-600">{openDofs.length}</div>
            <div className="text-xs text-red-500 mt-0.5">Açık</div>
          </div>
          <div className="bg-green-50 rounded-xl p-3 text-center">
            <div className="text-2xl font-bold text-green-600">{closedDofs.length}</div>
            <div className="text-xs text-green-500 mt-0.5">Kapandı</div>
          </div>
        </div>
        <a href="/dof" className="block mt-3 text-center text-xs text-teal-600 hover:text-teal-800 font-medium">
          Tüm DÖF'leri Gör →
        </a>
      </div>

      {/* Bugünün Planı */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 shadow-sm">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          📅 Bugünün Planı
        </div>
        <div className="text-3xl font-bold text-white">{todayAudits.length}</div>
        <div className="text-slate-400 text-sm mt-1">denetim tamamlandı</div>
        <div className="mt-3 h-1.5 bg-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-teal-500 rounded-full transition-all duration-1000"
            style={{ width: `${Math.min(100, todayAudits.length * 10)}%` }}
          />
        </div>
        <div className="text-xs text-slate-500 mt-1">Günlük hedef: 10 denetim</div>
      </div>
    </div>
  );
}
