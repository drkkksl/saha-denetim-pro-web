# 🏥 SAHA DENETİM PRO — AI Agent Geliştirme Prompt'u
> **Bu doküman bir AI coding assistant'a (Antigravity, Windsurf, Cursor, Copilot vb.) verilmek üzere hazırlanmıştır.**
> **Amaç:** Projeyi mevcut durumdan alıp, yol haritasındaki kalan görevleri adım adım tamamlamak.

---

## 📌 PROJE KİMLİĞİ

| Alan | Değer |
|------|-------|
| Proje | Medical Park Antalya — Saha Denetim Pro |
| Amaç | Hastane İSG saha denetimlerini dijitalleştiren mobil + web sistemi |
| Mobil | Flutter 3.x (Dart), Android APK |
| Web | Next.js 14, TypeScript, Tailwind, shadcn/ui |
| Backend | Firebase (Firestore, Auth, Storage) |
| AI | Groq API (Vercel proxy üzerinden) |
| State | flutter_riverpod 2.5.1 |
| Offline | Hive (audit_drafts) + OfflineQueueService |
| Deploy | Web → Vercel (otomatik), Mobil → APK elle yükleniyor |

---

## 📂 PROJE DOSYA KONUMLARI

```
📱 Flutter Projesi:  C:\isg\saha_denetim_pro_fixed\
🌐 Web Projesi:      C:\Kullanıcılar\doruk\Masaüstü\Web_Tasarım\
🌐 Web URL:          https://denetim-kalesi.vercel.app
📊 Firebase:         https://console.firebase.google.com/project/doruk-f994c
🤖 AI Gateway:       https://denetim-kalesi.vercel.app/api/ai
📄 Rapor Linki:      https://denetim-kalesi.vercel.app/rapor/{auditId}
```

---

## 🔴 ALTIN KURALLAR — ASLA İHLAL ETME

```
1. YENİ denetimler → Firestore 'audits' koleksiyonu. ASLA 'inspections'a yazma.
2. dashboard_repository.dart → orgs/{orgId}/inspections kullanıyor → DOKUNMA.
3. Status standardı: 'AÇIK' | 'KAPALI'. Başka değer yazma.
4. Alan adları: locationName, departmentName, auditorName, riskScore, aiSuggestion, createdAt
5. image_painter: 0.7.0 → SABİT. Güncelleme API kırar.
6. printing: 5.14.2 → Güncelleme dikkatli.
7. APK boyutu 80 MB altında kalmalı.
8. Tek seferde TEK özellik değiştir, test et, sonra diğerine geç.
9. Her büyük değişiklik öncesi yedek al.
10. AI Service: .collection('audits').orderBy('createdAt', descending: true) — DOĞRU
```

---

## ✅ TAMAMLANAN GÖREVLER (YAPMA — BUNLAR BİTTİ)

Aşağıdaki görevler test edildi ve çalışıyor. Tekrar dokunma:

- [x] **G1-A**: `useAudits.ts` — computeDominantLevel, fallback'ler, status mapping
- [x] **G1-B**: `audit_model.dart` — fromJson() locationName/location, createdAt/created_at fallback
- [x] **G2-A**: Mobil kapama mekanizması — closeAuditAction çalışıyor
- [x] **G2-B**: Web kapama butonu — archive-table.tsx updateDoc ile "Kapat" butonu
- [x] **G3-A**: Share link — Share.share ile web URL paylaşımı
- [x] **G4-A**: `header.tsx` — "Baş Denetçi", bildirim dropdown, ayarlar modal
- [x] **G4-B**: `welcome-banner.tsx` — Tüm Türkçe karakterler
- [x] **G5-A**: `app_config.dart` — URL doğru
- [x] **G5-B**: `ai_service.dart` — collection('audits') düzeltildi
- [x] **G6-A**: `analytics_dashboard_screen.dart` — auditsProvider bağlı
- [x] **G6-B**: `stat-cards.tsx` + `activity-chart.tsx` — gerçek Firestore verisi kullanıyor
- [x] **G7-A**: `isg_colors.dart` — Lacivert/krem palette güncellendi
- [x] **Web Türkçe**: header, welcome-banner, risk-score-widget, hospital-info, team-widget, weather-widget
- [x] **DÖF Temeli**: Flutter dof/ klasörü (model, repository, provider, list+wizard screens) + Web dof/page.tsx + dof-section.tsx mevcut
- [x] **Risk Hesaplama Merkezi**: RHM-1 ile RHM-4 tamamlandı (3 hesaplayıcı + 10 metot rehberi)
- [x] **ISG Kütüphanesi**: 38 belge, 5 kategori, offline çalışıyor
- [x] **Dark mode**: Kaldırıldı, sadece light tema aktif

---

## 🔧 KALAN GÖREVLER — ÖNCELİK SIRASINA GÖRE

Her görevi sırayla yap. Bir görevi bitirmeden diğerine geçme.

---

### 📋 GRUP A — KÜÇÜK FIX'LER (Hemen Yap)

#### A-1: Sidebar Nav — Pasif Menülere "Yakında" Tooltip
**Dosya:** `Web_Tasarım/components/dashboard/sidebar-nav.tsx`
**Mevcut durum:** Tüm menü öğeleri tıklanabilir, pasif olanlar boş sayfalara gidiyor.
**Yapılacak:**
- Personel (`/personel`) menü öğesi şimdilik işlevsel değil
- Bu öğeye `cursor-not-allowed opacity-50` class ekle
- Hover'da "Yakında" tooltip göster
- Link'i devre dışı bırak (href kaldır veya onClick preventDefault)
- Diğer tüm sayfalar (`/`, `/hastane`, `/arsiv`, `/mevzuat`, `/ai`, `/dof`) çalışır durumda kalsın
**Test:** Personel'e tıklayınca sayfa değişmemeli, "Yakında" tooltip görünmeli.

#### A-2: Rapor Sayfası Kontrol
**Dosya:** `Web_Tasarım/app/rapor/[id]/page.tsx`
**Mevcut durum:** 138 satır, çalışıyor olması lazım ama tam test edilmedi.
**Yapılacak:**
- Firestore'dan `audits/{id}` dokümanını çektiğini doğrula
- `createdAt` ve `created_at` fallback'in çalıştığını doğrula
- Fotoğraf alanı (`photoUrls`) varsa göster, yoksa gizle
- Responsive kontrol (mobil ve desktop)
**Test:** Flutter'dan paylaşılan link (`/rapor/{uuid}`) tarayıcıda açıldığında denetim detayları görünmeli.

#### A-3: Vercel Environment Variables Kontrolü
**Yapılacak (elle kontrol):**
- Vercel Dashboard → Settings → Environment Variables
- `GROQ_API_KEY` var mı?
- `GATEWAY_SECRET` değeri = `ISG2024MedicalParkAntalya!` (app_config.dart ile aynı) mı?
- Firebase env değişkenleri (`NEXT_PUBLIC_FIREBASE_*`) hepsi dolu mu?
**Test:** Mobil uygulamada denetim yap → AI önerisi "Bağlantı hatası" yerine gerçek öneri geliyorsa OK.

---

### 📋 GRUP B — FLUTTER UI TEMİZLİK

#### B-1: Unit Settings Sayfası Kontrol
**Dosya:** `lib/features/unit_settings/presentation/unit_settings_page.dart`
**Mevcut durum:** 328 satır, zaten içerik var (kurum bilgisi, versiyon, web portal linki, çıkış butonu).
**Yapılacak:**
- Kontrol et: "Medical Park Antalya" kartı görünüyor mu?
- Web portal linki (`https://denetim-kalesi.vercel.app`) tıklanabiliyor mu?
- Çıkış butonu `FirebaseAuth.instance.signOut()` çağırıyor mu?
- Versiyon bilgisi: "v1.3 — Saha Denetim Pro" olarak güncelle
**Test:** Ayarlar sayfasını aç → Bilgiler görünüyor mu? Çıkış yapınca login'e dönüyor mu?

---

### 📋 GRUP C — FAZ 2.5: RİSK HESAPLAMA MERKEZİ GENİŞLETME

#### C-1: Sektör Şablon Sistemi (RHM-5)
**Süre tahmini:** 2-3 gün
**Amaç:** Uygulama sadece hastaneye özgü olmaktan çıkacak, çoklu sektör desteği gelecek.

**Yeni dosyalar oluştur:**
```
assets/risk_data/sector_templates/
├── hospital.json     (15 hazır tehlike şablonu)
├── construction.json (20 hazır tehlike şablonu)
├── factory.json      (18 hazır tehlike şablonu)
├── warehouse.json    (12 hazır tehlike şablonu)
└── office.json       (10 hazır tehlike şablonu)
```

**Her şablon JSON formatı:**
```json
{
  "sector": "hospital",
  "label": "Hastane / Sağlık",
  "hazards": [
    {
      "id": "h001",
      "name": "Hasta Kaldırma / Transfer",
      "category": "Ergonomik",
      "suggestedProbability": 3,
      "suggestedSeverity": 4,
      "controls": ["Hasta taşıma ekipmanı", "Ergonomi eğitimi"],
      "legalRef": "İSG K.6331 Md.10"
    }
  ]
}
```

**Değiştirilecek dosya:** `lib/features/isg_assistant/widgets/audit_assistant_panel.dart`
- Hesap makinesi sekmesinin üstüne bir sektör dropdown ekle
- Sektör seçilince hazır tehlike listesi göster
- Tehlike seçilince olasılık/şiddet önerilerini form'a otomatik doldur

**pubspec.yaml'a ekle:**
```yaml
assets:
  - assets/risk_data/sector_templates/
```

**Test:** "Hastane" seç → 15 hazır tehlike görünsün. "İnşaat" seç → 20 farklı tehlike görünsün.

#### C-2: Risk Hesaplayıcı → Denetim Akışı Entegrasyonu (RHM-6)
**Süre tahmini:** 3-4 gün
**Amaç:** Hesap makinesi ve denetim formu arasındaki kopukluğu kaldır.

**İş akışı:**
```
audit_wizard_screen.dart (Adım 3 — Risk Analizi)
    ↓
"+ Tehlike Ekle" butonu
    ↓
Sektör Seç dropdown (sector_templates'den)
    ↓
Hazır tehlike önerileri listesi
    ↓
Risk Hesaplama Modal (L-Matris / Fine-Kinney / FMEA)
    ↓
"Bu tehlikeyi denetime ekle" butonu
    ↓
Form otomatik dolar: tehlikeAdı, probability, severity, riskScore, controls
```

**Yeni model — HazardEntry:**
```dart
class HazardEntry {
  final String name;
  final String category;
  final int probability;
  final int severity;
  final int riskScore;    // probability × severity
  final String method;    // 'L-Matris' | 'Fine-Kinney' | 'FMEA'
  final String controls;  // Önerilen önlemler
}
```

**Değiştirilecek dosyalar:**
- `lib/features/audit/presentation/audit_wizard_screen.dart` → Adım 3'e "Tehlike Ekle" butonu
- `lib/features/audit/data/models/audit_model.dart` → `hazards: List<HazardEntry>` ekle (Hive'a kayıt için HiveField da ekle)
- `lib/features/isg_assistant/widgets/audit_assistant_panel.dart` → callback ile seçilen tehlikeyi geri döndür
- `audit_model.g.dart` → build_runner çalıştır: `dart run build_runner build`

**⚠️ DİKKAT:** audit_model.dart Hive tipi. Yeni HiveField eklerken mevcut field numaralarına DOKUNMA. Yeni field'ı mevcut son numaradan sonra ekle (şu an son: `@HiveField(18)`). Yeni field → `@HiveField(19)`.

**Test:** Denetimde "Hasta Kaldırma" tehlikesini seç → Hesapla → Ekle → PDF'de görünsün mü?

#### C-3: Digital Risk Analizi Oluşturucu (RHM-7) ⭐ ANA ÜRÜN
**Süre tahmini:** 4-5 gün
**Amaç:** Denetim akışından bağımsız, profesyonel risk analizi belgesi oluşturan modül. Ana menüde kendi sekmesi olacak.

**Yeni Flutter klasörü:**
```
lib/features/risk_creator/
├── presentation/
│   ├── risk_creator_screen.dart          ← Ana ekran (stepper, 7 adım)
│   ├── risk_creator_result_page.dart     ← Sonuç + export
│   └── widgets/
│       ├── hazard_row_widget.dart        ← Tek tehlike satırı
│       ├── sector_picker_widget.dart     ← Sektör seçici
│       └── risk_summary_widget.dart      ← Özet kart
├── data/
│   ├── models/risk_analysis_model.dart   ← Tüm analiz verisi
│   └── services/risk_export_service.dart ← Excel + PDF üretimi
└── domain/
    └── risk_creator_service.dart
```

**7 adımlı akış:**
1. Firma / Birim adı gir
2. Sektör seç (5 seçenek — C-1'deki şablonlardan)
3. Hazır tehlikeler listele
4. Her tehlike için hesap yap (hesap makinesi entegre)
5. Önlem alındı / alınmadı işaretle
6. Sorumlu + deadline ata
7. Özet → Excel + PDF export

**pubspec.yaml'a ekle:**
```yaml
excel: ^4.0.0
```

**main_scaffold.dart'a "Risk Analizi" sekmesi ekle.**

**PDF çıktısı:** Mevcut `pdf` paketi kullanılır. Kapak sayfası + firma bilgileri + tehlike tablosu + risk matrisi görseli + istatistik özeti.

**Excel çıktısı (F0502 benzeri):**
```
Sütunlar: No | Tehlike | Kategori | Mevcut Önlemler | O | Ş | Skor | Seviye | Alınacak Önlemler | Sorumlu | Deadline
```

**Test:**
- [ ] "Yeni Risk Analizi" → Hastane seç → 5 tehlike ekle
- [ ] Her tehlike için farklı metotla hesap yap
- [ ] Excel indir → Açılıyor mu? Sütunlar doğru mu?
- [ ] PDF indir → Kapak + tablo + matris görünüyor mu?

#### C-4: Web Portal — Risk Üssü Dashboard (RHM-8)
**Süre tahmini:** 2-3 gün

**Yeni web sayfası:** `Web_Tasarım/app/risk-analizi/page.tsx`
**sidebar-nav.tsx'e ekle:** "Risk Üssü" menü öğesi (`/risk-analizi` href)

**İçerik:**
- Canlı risk haritası → `live-heatmap.tsx` genişletilir (bölüm bazlı ısı haritası)
- "En kritik 10 tehlike" → Firestore audits gerçek zamanlı
- Öncesi/sonrası karşılaştırma → önlem alınan tehlikelerin trend grafiği
- Sektör filtresi

**Test:** Web'de "Risk Üssü" sekmesi çalışıyor mu? Gerçek veriler görünüyor mu?

---

### 📋 GRUP D — FAZ 2: AKILLI SİSTEM

#### D-1: Push Bildirim (FCM)
**Süre tahmini:** 3-4 gün

**Flutter:**
```yaml
# pubspec.yaml'a ekle:
firebase_messaging: ^15.0.0
```

**Senaryolar:**
1. Yüksek riskli denetim kaydedildi → Yönetici bildirimi
2. DÖF deadline 48 saat kaldı → Sorumlu bildirimi

**Teknik:**
- Flutter: firebase_messaging paketi + izin isteme
- Firestore: `users/{uid}/fcmToken` alanı ekle
- Vercel: `/api/notify` endpoint (FCM Admin SDK) — yeni route.ts

**Test:** Yüksek riskli denetim gir → Yönetici telefonuna bildirim geldi mi?

#### D-2: Fotoğraf Galerisi
**Süre tahmini:** 2-3 gün

**Yapılacak:**
- Yeni widget: `lib/features/audit/presentation/widgets/photo_gallery_widget.dart`
- Denetim detay ekranı → fotoğraf carousel (horizontal scroll)
- Tam ekran görüntüleme (pinch-to-zoom)
- Firebase Storage'dan `photoUrls[]` ile fotoğrafları çek
- Web: `rapor/[id]/page.tsx` → fotoğraf grid gösterimi

**Test:** Denetimde fotoğraf çek → Web'de görünüyor mu? Tam ekran açılıyor mu?

#### D-3: Denetim Takvimi
**Süre tahmini:** 3-4 gün

```yaml
# pubspec.yaml'a ekle:
table_calendar: ^3.1.0
```

**Yeni Firestore koleksiyonu:**
```
scheduled_audits/
└── {uuid}/
    ├── title: string
    ├── departmentName: string
    ├── auditorUid: string
    ├── scheduledDate: Timestamp
    └── status: 'PLANLI' | 'TAMAMLANDI' | 'İPTAL'
```

**Test:** Denetim planla → Takvimde görünüyor mu? Geçen tarih kırmızı oluyor mu?

---

### 📋 GRUP E — FAZ 3: ANALİTİK & KÜTÜPHANE v2

#### E-1: Karşılaştırmalı Rapor
**Süre tahmini:** 4-5 gün
**Gereksinim:** Firestore'da yeterli veri birikmiş olmalı.

**Özellikler:**
- Ay / çeyrek / yıl bazlı karşılaştırma
- Bölüm bazlı 6 aylık trend grafiği (fl_chart zaten var)
- "Bu bölüm geçen aya göre %12 iyileşti" otomatik mesajı
- En riskli 5 bölüm sıralaması
- PDF export (mevcut pdf altyapısı)
- Web: yeni "Analizler" sayfası

#### E-2: AI Risk Tahmini
**Süre tahmini:** 3-4 gün

**Özellikler:**
- Geçmiş Firestore verileri → AI Gateway → tahmin
- "Bu bölümde önümüzdeki 30 günde risk artabilir"
- Dashboard: "AI Tahmin" widget'ı

#### E-3: Kütüphane v2 — ISG El Kitabı
**Süre tahmini:** ~3 hafta (4 aşamalı)
**Amaç:** 38 .txt belgesi → tamamen offline, interaktif, kitap formatında ISG el kitabı.

**Aşama 1 — Altyapı (~3 gün):**
```yaml
# pubspec.yaml'a ekle:
webview_flutter: ^4.4.0
```
- `quick_reference_panel.dart` → HTML viewer'a geçiş altyapısı
- Mevcut .txt belgeler fallback olarak korunur

**Aşama 2 — HTML Dönüşümü (~1 hafta):**
- 38 .txt → .html. Her kategoriye özel şablon
- İçerik kutuları: Önemli madde (sarı), Tanım (gri), Ceza (kırmızı), İpucu (yeşil), Formül (mor)

**Aşama 3 — SVG Şemalar (~1 hafta):**
```
assets/library_assets/
├── fine_kinney_matrix.svg
├── iso45001_pdca.svg
├── evacuation_signs.svg
├── ppe_categories.svg
└── risk_matrix_5x5.svg
```

**Aşama 4 — Kitap Arayüzü (~3 gün):**
- `quick_reference_panel.dart` tam yeniden yaz
- Kapak sayfası (kategori kartları grid) → Kategori → Belge → HTML + SVG
- Mevcut arama, favoriler, son okunanlar korunacak
- Tüm içerik tamamen offline (CDN yok)
- APK boyut etkisi: +8-12 MB → hedef 80 MB altında kal

#### E-4: Çok Kullanıcı & Rol Yönetimi
**Süre tahmini:** ~1 hafta

**Roller:**
```
👑 Yönetici     → Tüm erişim, kullanıcı yönetimi
🔍 Baş Denetçi → Tüm denetimler + raporlar
👷 Denetçi      → Sadece kendi denetimleri
👁️ Gözlemci     → Sadece okuma
```

**Teknik:**
- Firebase Auth Custom Claims
- Firestore Security Rules güncelleme
- `users/{uid}/role` alanı
- Web: kullanıcı yönetim sayfası

---

### 📋 GRUP F — FAZ 4: v2.0 GELİŞMİŞ (Mayıs ve Sonrası)

#### F-1: Sesli Denetim Modu
- `speech_to_text: ^7.0.0` zaten pubspec'te var
- Denetim ekranına mikrofon butonu ekle
- Sesli komut → AI transkript → form alanı dolsun

#### F-2: PWA (Denetim Kalesi Mobil)
- next-pwa paketi ile web portalı PWA yap
- "Ana ekrana ekle" özelliği
- Temel sayfalarda offline cache

#### F-3: Çoklu Hastane (Multi-Tenant)
- Firestore: `hospitals/{hospitalId}/audits/...`
- Her hastane sadece kendi verisini görür
- Security Rules tamamen yeniden yazılır

---

## 🗄️ FİRESTORE VERİ MODELİ

```
firestore root/
├── audits/{uuid}              ← ANA KOLEKSİYON (tüm yeni denetimler buraya)
│   ├── id: string
│   ├── locationName: string
│   ├── departmentName: string
│   ├── medicalUnit: string
│   ├── auditorName: string
│   ├── auditorUid: string
│   ├── description: string
│   ├── riskScore: number (1-25)
│   ├── probability: number (1-5)
│   ├── severity: number (1-5)
│   ├── aiSuggestion: string
│   ├── status: 'AÇIK' | 'KAPALI'
│   ├── imagePath: string
│   ├── photoUrls: string[]
│   ├── pdfUrl: string
│   ├── createdAt: Timestamp
│   └── deadline: Timestamp?
│
├── inspections/{docId}        ← ESKİ — DOKUNMA
├── dof_actions/{uuid}         ← DÖF kayıtları (mevcut)
├── departments/               ← Bölüm listesi
├── locations/                 ← Lokasyon listesi
├── medical_units/             ← Tıbbi birim listesi
├── users/{uid}                ← Kullanıcı profilleri
├── settings/                  ← Uygulama ayarları
├── system_analytics/          ← Sistem istatistikleri
└── groq_analysis_cache/       ← AI analiz önbelleği
```

**Risk Skoru Hesaplama:**
```
riskScore = probability × severity
1-4   → 🟢 DÜŞÜK
5-9   → 🟡 OLASI
10-14 → 🟠 ORTA
15-19 → 🔴 ÖNEMLİ
20-24 → 🔴 YÜKSEK
25    → 💀 KRİTİK
```

---

## 🏗️ MİMARİ

```
Kullanıcı Eylemi
       ↓
Presentation (Widget / Screen)
       ↓
Riverpod Provider
       ↓
Repository / Service
       ├── Online → Firestore (audits)
       └── Offline → Hive (audit_drafts) → OfflineQueueService → Firestore
```

---

## ⚠️ TEKNİK TUZAKLAR

```
⛔ DraggableScrollableSheet + showModalBottomSheet(isScrollControlled:true)
   → İç içe KULLANMA. Container + SingleChildScrollView kullan.

⛔ CustomPainter'da stroke taşması:
   → radius = min(w/2, h/2) - strokeWidth/2

⛔ Row içinde height: double.infinity:
   → IntrinsicHeight ile sar.

⛔ image_painter: 0.7.0 → GÜNCELLEMEYİ DENEME.

⛔ Hive field numaraları → Mevcut numaraları DEĞİŞTİRME, sadece sonuna ekle.

⛔ fixTr() fonksiyonu → Top-level tanımla, widget içinde değil.
```

---

## 🧪 TEST PLANI — HER BUILD SONRASI

```
□ Online denetim → Firestore 'audits' koleksiyonuna düştü mü?
□ Firestore kayıt: locationName, departmentName alanları dolu mu?
□ AI önerisi "Bağlantı hatası" değil, gerçek öneri mi?
□ Uçak modu → Denetim → Bekleyenler listesine düştü mü?
□ İnternet aç → Gönder → Firestore'a gitti mi?
□ Derin Arşiv → "Lokasyon belirtilmemiş" sayısı azaldı mı?
□ Web rapor linki açılıyor mu?
□ Web dashboard sayıları gerçek mi? (0 değil)
□ Share sheet açılıyor mu?
□ PDF'de Türkçe karakterler bozulmuyor mu?
□ APK boyutu 80 MB altında mı?
```

---

## 📝 AI PROMPT ŞABLONU

Her görev için AI agent'a bu formatta sor:

```
Proje: Saha Denetim Pro + Denetim Kalesi
Stack: Flutter + Next.js + Firebase
Değiştirilecek dosya: [tam yol]
Mevcut davranış: [ne oluyor şu an]
İstenen sonuç: [ne olmasını istiyorum]
Teknik kısıtlar: [paket adları, dosya yolları, versiyon sabitleri]
Önceki başarısız denemeler: [varsa belirt]
Test beklentisi: [ne test edeceğim]
⚠️ Çalışan kodu bozma. Sadece belirtilen dosyayı değiştir.
```

---

## 🗓️ TAKVİM

```
HAFTA 1 (Şimdi)   → Grup A (küçük fix'ler) + Grup B (UI temizlik)
HAFTA 2            → C-1 (sektör şablonları) + C-2 (denetim entegrasyonu)
HAFTA 3            → C-3 (risk analizi oluşturucu) + D-1 (push bildirim)
HAFTA 4-5          → C-4 (web risk üssü) + D-2 (fotoğraf) + D-3 (takvim)
HAFTA 6-8 (Nisan)  → E-1 (karşılaştırmalı rapor) + E-2 (AI tahmin) + E-3 (kütüphane v2)
Nisan sonu         → E-4 (rol yönetimi)
Mayıs              → F-1 (sesli) + F-2 (PWA) + F-3 (multi-tenant)
```

---

> **SON NOT:** Bu dosyayı her büyük değişiklikten sonra güncelle. Tamamlanan görevleri "TAMAMLANAN" bölümüne taşı. Versiyon: Agent Prompt v1.0 | 13 Mart 2026
