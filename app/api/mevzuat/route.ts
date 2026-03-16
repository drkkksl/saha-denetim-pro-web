import { NextResponse } from 'next/server'

// --- TİP TANIMLARI ---
interface RssItem {
  title: string
  link: string
  pubDate: string
  description: string
}

interface CacheData {
  items: RssItem[]
  timestamp: number
}

// --- SABİT DEĞERLER (CONSTANTS) ---
// Resmi Gazete RSS URL'sini rss2json API'sine parametre olarak veriyoruz
const RSS_TO_JSON_API = 'https://api.rss2json.com/v1/api.json?rss_url=https%3A%2F%2Fwww.resmigazete.gov.tr%2Frss%2Fgunluk.xml'
const CACHE_DURATION_MS = 15 * 60 * 1000 // 15 Dakika (Cache Süresi)
const MAX_RETRIES = 3 // Maksimum deneme sayısı
const TIMEOUT_MS = 5000 // Timeout süresi (rss2json biraz daha yavaş olabilir)

// --- FALLBACK İÇERİĞİ (SYSTEM MESSAGES) ---
const SYSTEM_MESSAGES: RssItem[] = [
  {
    title: "⚠️ Resmi Gazete Sunucusuna Erişilemedi",
    link: "https://www.resmigazete.gov.tr",
    pubDate: new Date().toISOString(),
    description: "Anlık veri çekilemedi. Güncel sayıyı görüntülemek için lütfen buraya tıklayarak siteye gidiniz."
  },
  {
    title: "Mevzuat Bilgi Sistemi (mevzuat.gov.tr)",
    link: "https://www.mevzuat.gov.tr",
    pubDate: new Date().toISOString(),
    description: "Yönetmelik ve kanunların tam metinlerine buradan ulaşabilirsiniz."
  },
  {
    title: "CSGB İş Sağlığı ve Güvenliği Duyuruları",
    link: "https://www.csgb.gov.tr/isggm/duyurular",
    pubDate: new Date().toISOString(),
    description: "Bakanlık tarafından yayınlanan son İSG duyurularını kontrol ediniz."
  }
]

// --- IN-MEMORY CACHE ---
let memoryCache: CacheData | null = null

// --- YARDIMCI FONKSİYONLAR ---

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<any> {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(url, {
      headers: { 
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      signal: controller.signal,
      cache: 'no-store'
    })
    clearTimeout(id)

    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (error) {
    clearTimeout(id)
    throw error
  }
}

async function fetchRssWithRetry(): Promise<RssItem[]> {
  let lastError: any

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      // console.log(`RSS Fetch Attempt ${attempt}/${MAX_RETRIES}`)
      const data = await fetchWithTimeout(RSS_TO_JSON_API, TIMEOUT_MS)
      
      if (data.status !== 'ok') {
        throw new Error(`RSS2JSON Error: ${data.message || 'Unknown error'}`)
      }

      if (!data.items || data.items.length === 0) {
        throw new Error('Empty RSS content')
      }

      // rss2json formatını bizim RssItem formatımıza dönüştür
      const items: RssItem[] = data.items.map((item: any) => ({
        title: item.title,
        link: item.link,
        pubDate: item.pubDate,
        description: item.description || item.content || ''
      }))
      
      return items
    } catch (error) {
      lastError = error
      // console.error(`RSS Fetch Error (Attempt ${attempt}):`, error)
      
      if (attempt < MAX_RETRIES) {
        const backoffMs = Math.pow(2, attempt - 1) * 1000
        await sleep(backoffMs)
      }
    }
  }

  throw lastError
}

// --- ANA API HANDLER ---

export async function GET() {
  const now = Date.now()

  // 1. Cache Kontrolü
  if (memoryCache && (now - memoryCache.timestamp < CACHE_DURATION_MS)) {
    return NextResponse.json({ items: filterIsgItems(memoryCache.items) })
  }

  try {
    // 2. Canlı Veri Çekme (rss2json üzerinden)
    const items = await fetchRssWithRetry()

    // 3. Cache Güncelleme
    memoryCache = {
      items: items,
      timestamp: now
    }

    return NextResponse.json({ items: filterIsgItems(items) })

  } catch (error) {
    console.error("RSS Critical Error (All Retries Failed):", error)

    if (memoryCache && memoryCache.items.length > 0) {
      console.warn("Serving STALE cache due to fetch error")
      return NextResponse.json({ items: filterIsgItems(memoryCache.items) })
    }

    return NextResponse.json(
      { items: SYSTEM_MESSAGES },
      { status: 200 } 
    )
  }
}

// ISG Filtreleme Yardımcısı
function filterIsgItems(items: RssItem[]): RssItem[] {
  const ISG_KEYWORDS = [
    'iş sağlığı', 'iş güvenliği', 'isg', 'kişisel koruyucu',
    'yangin', 'yangın', 'tehlikeli madde', 'hastane güvenliği',
    'sağlık', 'risk değerlendirme', 'iş kazası',
    'yönetmelik', 'tebliğ', 'genelge', 'kanun', 'karar'
  ]

  const filtered = items
    .filter((item) => {
      const text = (item.title + item.description).toLowerCase()
      return ISG_KEYWORDS.some((kw) => text.includes(kw))
    })
    .slice(0, 5)

  return filtered.length > 0 ? filtered : items.slice(0, 5)
}
