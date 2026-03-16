'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { StatCards }     from '@/components/dashboard/stat-cards';
import { LiveHeatmap }   from '@/components/dashboard/live-heatmap';
import { ArchiveTable }  from '@/components/dashboard/archive-table';
import { ActivityChart } from '@/components/dashboard/activity-chart';
import DofSection        from '@/components/dashboard/dof-section';
import { MapPin, Phone, Award, ExternalLink,
         Map, ClipboardList, Archive,
         BrainCircuit, CheckCircle2,
         AlertTriangle, Clock, TrendingUp } from 'lucide-react';

const FAYDALI_LINKLER = [
  { label: 'ÇSGB Mevzuat', url: 'https://www.csgb.gov.tr',         icon: '⚖️' },
  { label: 'ISG Akademi',  url: 'https://isgakademi.com',           icon: '🎓' },
  { label: 'KKB Portalı',  url: 'https://kkb.csgb.gov.tr',         icon: '🏛️' },
  { label: 'OSGB Rehberi', url: 'https://osgb.csgb.gov.tr',        icon: '📋' },
  { label: 'Resmi Gazete', url: 'https://www.resmigazete.gov.tr',   icon: '📰' },
  { label: 'Acil: 112',   url: 'tel:112',                          icon: '🚨' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [activePanel, setActivePanel] = useState<string | null>(null);
  const [audits, setAudits] = useState<any[]>([]);
  const [dofs,   setDofs]   = useState<any[]>([]);
  const [time,   setTime]   = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const u1 = onSnapshot(
      query(collection(db, 'audits'), orderBy('createdAt', 'desc'), limit(100)),
      s => setAudits(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      err => console.error('Audits yüklenemedi:', err)
    );
    const u2 = onSnapshot(
      collection(db, 'dof_actions'),
      s => setDofs(s.docs.map(d => ({ id: d.id, ...d.data() }))),
      err => console.error('DÖF yüklenemedi:', err)
    );
    return () => { u1(); u2(); };
  }, []);

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // ✅ FIX: null date'ler hariç tutuldu + status büyük/küçük harf bağımsız
  const criticalCount = audits.filter(a => {
    const date = a.createdAt?.toDate?.();
    if (!date) return false;                             // tarihi olmayan kayıtlar sayılmaz
    const status = (a.status ?? '').toUpperCase();
    return (a.riskScore ?? 0) >= 17
      && status !== 'KAPALI'
      && date > thirtyDaysAgo;
  }).length;

  const highCount       = audits.filter(a => (a.riskScore ?? 0) >= 10 && (a.riskScore ?? 0) < 17 && (a.status ?? '').toUpperCase() !== 'KAPALI').length;
  const totalAudits     = audits.length;
  const completedAudits = audits.filter(a => (a.status ?? '').toUpperCase() === 'KAPALI').length;
  const openDofCount    = dofs.filter((d: any) => d.stage !== 'kapali').length;
  const closedDofCount  = dofs.filter((d: any) => d.stage === 'kapali').length;
  const overdueCount    = dofs.filter((d: any) => {
    if (!d.deadline || d.stage === 'kapali') return false;
    return new Date() > (d.deadline?.toDate?.() ?? new Date(9999, 0));
  }).length;
  const todayCount = audits.filter(a => {
    const d = a.createdAt?.toDate?.();
    return d && d.toDateString() === new Date().toDateString();
  }).length;
  const weekCount = audits.filter(a => {
    const d = a.createdAt?.toDate?.();
    if (!d) return false;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return d > weekAgo;
  }).length;

  const timeStr = time.toLocaleTimeString('tr-TR');
  const dateStr = time.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });

  const tabs = [
    {
      id: 'heatmap',
      label: 'Risk Haritası',
      icon: <Map className="w-4 h-4" />,
      color: 'from-red-500 to-orange-400',
      activeClass: 'bg-red-50 text-red-700 border-red-200',
      badge: criticalCount > 0 ? criticalCount : null,
      badgeCls: 'bg-red-500 text-white',
      component: <LiveHeatmap />,
    },
    {
      id: 'dof',
      label: 'DÖF Takip',
      icon: <ClipboardList className="w-4 h-4" />,
      color: 'from-violet-500 to-purple-500',
      activeClass: 'bg-violet-50 text-violet-700 border-violet-200',
      badge: overdueCount > 0 ? overdueCount : null,
      badgeCls: 'bg-orange-500 text-white',
      component: <DofSection />,
    },
    {
      id: 'archive',
      label: 'Denetim Arşivi',
      icon: <Archive className="w-4 h-4" />,
      color: 'from-blue-500 to-teal-400',
      activeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      badge: null,
      badgeCls: '',
      component: <ArchiveTable />,
    },
    {
      id: 'ai',
      label: 'AI Analiz',
      icon: <BrainCircuit className="w-4 h-4" />,
      color: 'from-emerald-500 to-green-400',
      activeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badge: null,
      badgeCls: '',
      component: <ActivityChart />,
    },
  ];

  const activeTab = tabs.find(t => t.id === activePanel);

  return (
    // ✅ FIX: max-w-5xl kaldırıldı → tam genişlik
    <div className="p-5 space-y-4 w-full">

      {/* ── Kritik Banner ── */}
      {criticalCount > 0 && (
        <div className="rounded-xl px-4 py-3 flex items-center gap-3 bg-red-600 shadow-lg shadow-red-100">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute h-full w-full rounded-full bg-red-200 opacity-75"/>
            <span className="relative rounded-full h-2.5 w-2.5 bg-white"/>
          </span>
          <span className="text-white font-semibold text-sm flex-1">
            {criticalCount} KRİTİK RİSK AKTİF — Acil müdahale gerekebilir
          </span>
          <span className="text-xs bg-white/20 text-white px-3 py-1 rounded-full border border-white/30 font-medium">
            ● CANLI
          </span>
        </div>
      )}

      {/* ── Hoşgeldin Banner ── */}
      <div className="rounded-2xl overflow-hidden shadow-sm"
        style={{ background: 'linear-gradient(135deg,#0F766E,#115E59 50%,#1E293B)' }}>
        <div className="px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-300 animate-pulse"/>
              <span className="text-teal-300 text-xs font-semibold tracking-widest uppercase">
                Sistem Otomatik Tanıdı
              </span>
            </div>
            <div className="text-2xl font-bold text-white">Hoş Geldiniz, Doruk</div>
            <div className="text-teal-200/80 text-xs mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>Medical Park Antalya · Baş Denetçi</span>
              <span className="text-teal-300/40">|</span>
              <span className="font-mono">{timeStr}</span>
              <span className="text-teal-300/40">|</span>
              <span className="capitalize">{dateStr}</span>
            </div>
          </div>
          <button
            onClick={() => router.push('/arsiv')}
            className="shrink-0 text-sm font-medium text-white px-4 py-2 rounded-xl border border-white/20 hover:bg-white/10 transition-all whitespace-nowrap"
          >
            Günlük Özet Raporu →
          </button>
        </div>
      </div>

      {/* ── Modül Tab Bar ── */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-2">
        <div className="flex gap-2">
          {tabs.map(tab => {
            const isActive = activePanel === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActivePanel(isActive ? null : tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-medium border transition-all duration-200 relative
                  ${isActive
                    ? tab.activeClass
                    : 'border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-700'}`}
              >
                {tab.icon}
                <span className="hidden sm:inline">{tab.label}</span>
                {tab.badge && (
                  <span className={`absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] text-[10px] font-bold rounded-full flex items-center justify-center px-1 ${tab.badgeCls}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Açılan Modül Paneli ── */}
      {activeTab && (
        <div className="bg-white rounded-2xl overflow-hidden shadow-md border border-slate-100">
          <div className={`bg-gradient-to-r ${activeTab.color} px-5 py-3 flex items-center justify-between`}>
            <div className="flex items-center gap-2 text-white">
              {activeTab.icon}
              <span className="font-bold text-sm">{activeTab.label}</span>
            </div>
            <button
              onClick={() => setActivePanel(null)}
              className="text-white/70 hover:text-white w-7 h-7 rounded-lg hover:bg-white/20 flex items-center justify-center transition-all"
            >✕</button>
          </div>
          <div className="p-5">{activeTab.component}</div>
        </div>
      )}

      {/* ── Stat Kartları ── */}
      <StatCards />

      {/* ── Günlük Özet ── */}
      <div>
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Günlük & Haftalık Özet
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: <CheckCircle2 className="w-5 h-5 text-teal-600"/>,   val: todayCount,    label: 'Bugün Yapılan', sub: 'denetim',  bg: 'bg-teal-50',   border: 'border-teal-100' },
            { icon: <TrendingUp   className="w-5 h-5 text-blue-600"/>,   val: weekCount,     label: 'Bu Hafta',      sub: 'denetim',  bg: 'bg-blue-50',   border: 'border-blue-100' },
            { icon: <AlertTriangle className="w-5 h-5 text-red-600"/>,   val: criticalCount, label: 'Kritik Risk',   sub: 'açık',     bg: 'bg-red-50',    border: 'border-red-100' },
            { icon: <Clock        className="w-5 h-5 text-orange-500"/>, val: openDofCount,  label: 'Açık DÖF',      sub: 'bekliyor', bg: 'bg-orange-50', border: 'border-orange-100' },
          ].map((item, i) => (
            <div key={i} className={`${item.bg} border ${item.border} rounded-2xl p-4`}>
              <div className="flex items-center gap-2 mb-2">
                {item.icon}
                <span className="text-xs font-semibold text-slate-600">{item.label}</span>
              </div>
              <div className="text-3xl font-bold text-slate-800">{item.val}</div>
              <div className="text-xs text-slate-500 mt-0.5">{item.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Alt İkili: Hastane Bilgisi + Faydalı Linkler ── */}
      <div className="grid grid-cols-2 gap-4">

        {/* Hastane Bilgisi */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-teal-700 to-teal-900 px-5 py-4 flex items-center gap-3">
            <Award className="w-5 h-5 text-teal-200"/>
            <div>
              <div className="text-white font-bold text-sm">Medical Park Antalya</div>
              <div className="text-teal-300 text-xs">JCI Akreditasyonlu Hastane</div>
            </div>
          </div>
          <div className="p-4 space-y-3">
            <p className="text-xs text-slate-500 leading-relaxed">
              Bölgenin en kapsamlı sağlık kompleksi. ISG birimi hedefi:{' '}
              <strong className="text-teal-700">sıfır iş kazası</strong>.
            </p>
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                Muratpaşa, Antalya
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Phone className="w-3.5 h-3.5 text-teal-600 shrink-0"/>
                0242 314 34 34
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
              {[
                { val: '17',                    label: 'Aktif Bölüm' },
                { val: totalAudits.toString(),  label: 'Denetim' },
                { val: '64',                    label: 'ISG Skoru' },
              ].map((s, i) => (
                <div key={i} className="text-center">
                  <div className="text-lg font-bold text-teal-700">{s.val}</div>
                  <div className="text-[10px] text-slate-400">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Faydalı Linkler */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100">
            <div className="font-semibold text-slate-700 text-sm">🔗 Faydalı Linkler</div>
            <div className="text-xs text-slate-400 mt-0.5">Hızlı erişim kaynakları</div>
          </div>
          <div className="p-3 grid grid-cols-2 gap-2">
            {FAYDALI_LINKLER.map((link, i) => (
              <a
                key={i}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 p-2.5 rounded-xl hover:bg-slate-50 border border-slate-100 hover:border-teal-200 transition-all group"
              >
                <span className="text-base">{link.icon}</span>
                <span className="text-xs font-medium text-slate-600 group-hover:text-teal-700 flex-1 truncate">
                  {link.label}
                </span>
                <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-teal-500 shrink-0"/>
              </a>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
