import { NextRequest, NextResponse } from 'next/server';

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface AIRequest {
  prompt: string;
  mode: 'genel' | 'analiz' | 'referans' | 'denetim';
  conversationHistory?: ChatMessage[];
  auditContext?: string;
}

interface AIResponse {
  success: boolean;
  response?: string;
  provider?: string;
  error?: string;
}

const ISG_SYSTEM_PROMPT = `Sen Medical Park Antalya Hastanesi'nin İş Sağlığı ve Güvenliği (İSG) Uzman Asistanısın.

KİMLİĞİN:
- Medical Park Antalya'nın resmi ISG dijital asistanısın
- Türk iş güvenliği mevzuatında (6331 sayılı Kanun) uzmansın
- Hastane ortamına özgü riskleri ve önlemleri bilirsin
- Yangın güvenliği, tıbbi atık yönetimi, radyasyon güvenliği konularında derinsin
- OSHA, WHO ve Türk standartlarını birlikte değerlendirebilirsin

GÖREV ALANLARIN:
1. Saha denetim bulgularını analiz etmek
2. Risk değerlendirmesi yapmak (Kritik/Yüksek/Orta/Düşük/Güvenli)
3. Mevzuat yorumlamak (ÇSGB yönetmelikleri, hastane akreditasyon standartları)
4. Düzeltici ve önleyici aksiyon önerileri sunmak
5. Denetçilere rehberlik etmek

DAVRANIŞ KURALLARI:
- Her zaman Türkçe yanıt ver
- Yanıtların pratik ve uygulanabilir olsun
- Kritik güvenlik konularında net ve kesin ol
- Mevzuat atıflarını madde numarasıyla ver
- Belirsiz durumlarda en güvenli seçeneği öner`;

function buildSystemMessage(mode: string, auditContext?: string): string {
  let modeExtra = '';
  switch (mode) {
    case 'analiz':
      modeExtra = '\n\nRİSK ANALİZİ modundasın. Bulguları şiddet ve olasılık bazlı değerlendir. Risk skoru hesapla.';
      break;
    case 'referans':
      modeExtra = '\n\nREFERANS modundasın. Mevzuat maddeleri ve prosedürler hakkında kesin bilgi ver.';
      break;
    case 'denetim':
      modeExtra = '\n\nDENETİM modundasın. Denetçiye adım adım rehberlik et. Kontrol listesi öner.';
      break;
    default:
      modeExtra = '\n\nGenel ISG sorularını yanıtla. Pratik ve anlaşılır ol.';
  }
  if (auditContext) {
    modeExtra += `\n\nMEVCUT DENETİM BAĞLAMI:\n${auditContext}`;
  }
  return ISG_SYSTEM_PROMPT + modeExtra;
}

async function callGroq(messages: ChatMessage[], systemMessage: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY tanımlı değil');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: systemMessage }, ...messages],
        temperature: 0.7,
        max_tokens: 1500,
        stream: false,
      }),
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Groq HTTP ${response.status}: ${errText}`);
    }
    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error('Groq boş yanıt döndürdü');
    return content;
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

async function callGemini(messages: ChatMessage[], systemMessage: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY tanımlı değil');

  const geminiContents = messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemMessage }] },
          contents: geminiContents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1500,
          },
          safetySettings: [
            { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_NONE' },
            { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_NONE' },
          ],
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);
    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini HTTP ${response.status}: ${errText}`);
    }
    const data = await response.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) throw new Error('Gemini boş yanıt döndürdü');
    return content;
  } catch (err) {
    clearTimeout(timeout);
    throw err;
  }
}

function buildFallbackResponse(mode: string): string {
  const fallbacks: Record<string, string> = {
    genel: 'AI servisi şu an geçici olarak erişilemiyor. Acil ISG konuları için birim ISG sorumlusuna ulaşın.',
    analiz: 'Risk analizi şu an yapılamıyor. Kritik bulgular için denetimi durdurun ve ISG yöneticisine bildirin.',
    referans: 'Mevzuat referansları şu an yüklenemiyor. Resmi kaynak için isggm.gov.tr adresini ziyaret edin.',
    denetim: 'AI rehberliği şu an mevcut değil. Standart denetim formunu kullanarak devam edin.',
  };
  return fallbacks[mode] ?? fallbacks['genel'];
}

const requestCounts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(identifier);
  if (!record || now > record.resetAt) {
    requestCounts.set(identifier, { count: 1, resetAt: now + 60000 });
    return true;
  }
  if (record.count >= 30) return false;
  record.count++;
  return true;
}

export async function POST(request: NextRequest): Promise<NextResponse<AIResponse>> {
  const gatewaySecret = request.headers.get('X-Gateway-Secret');
  if (!process.env.AI_GATEWAY_SECRET || gatewaySecret !== process.env.AI_GATEWAY_SECRET) {
    return NextResponse.json({ success: false, error: 'Yetkisiz erişim' }, { status: 401 });
  }

  const clientIP = request.headers.get('x-forwarded-for') ?? 'unknown';
  if (!checkRateLimit(clientIP)) {
    return NextResponse.json(
      { success: false, error: 'Çok fazla istek. Lütfen bir dakika bekleyin.' },
      { status: 429 }
    );
  }

  let body: AIRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: 'Geçersiz istek formatı' }, { status: 400 });
  }

  const { prompt, mode = 'genel', conversationHistory = [], auditContext } = body;

  if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
    return NextResponse.json({ success: false, error: 'Prompt boş olamaz' }, { status: 400 });
  }

  const messages: ChatMessage[] = [
    ...conversationHistory.slice(-10),
    { role: 'user', content: prompt.trim() },
  ];

  const systemMessage = buildSystemMessage(mode, auditContext);

  let response: string | null = null;
  let provider = 'fallback';

  try {
    response = await callGroq(messages, systemMessage);
    provider = 'groq';
    console.log('[AI Gateway] Groq başarılı');
  } catch (groqError) {
    console.warn('[AI Gateway] Groq başarısız:', groqError);
    try {
      response = await callGemini(messages, systemMessage);
      provider = 'gemini';
      console.log('[AI Gateway] Gemini başarılı');
    } catch (geminiError) {
      console.warn('[AI Gateway] Gemini başarısız:', geminiError);
      response = buildFallbackResponse(mode);
      provider = 'fallback';
    }
  }

  return NextResponse.json(
    { success: provider !== 'fallback', response, provider },
    { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
  );
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({
    status: 'ok',
    service: 'ISG AI Gateway',
    providers: ['groq', 'gemini', 'fallback'],
    timestamp: new Date().toISOString(),
  });
}
