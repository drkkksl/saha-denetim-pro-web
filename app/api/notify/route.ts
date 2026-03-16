import { NextRequest, NextResponse } from 'next/server';
import type { App } from 'firebase-admin/app';

/**
 * POST /api/notify
 *
 * Firebase Admin SDK ile hedef kullanıcılara push bildirim gönderir.
 * FIREBASE_SERVICE_ACCOUNT env var gerektirir.
 * Yoksa 503 döner — uygulama kırılmaz.
 *
 * Body: { title: string, body: string, targetUids: string[], data?: Record<string,string> }
 * Header: x-gateway-secret (AI_GATEWAY_SECRET ile eşleşmeli)
 */

let adminApp: App | null = null;

async function getAdminApp(): Promise<App> {
  if (adminApp) return adminApp;

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT env var tanımlı değil. ' +
      'Vercel Dashboard → Settings → Environment Variables → ' +
      'Firebase Console → Project Settings → Service Accounts → Generate New Private Key → JSON içeriğini yapıştırın.'
    );
  }

  const { initializeApp, getApps, cert } = await import('firebase-admin/app');

  if (getApps().length > 0) {
    adminApp = getApps()[0];
  } else {
    adminApp = initializeApp({
      credential: cert(JSON.parse(raw)),
    });
  }

  return adminApp;
}

export async function POST(request: NextRequest) {
  try {
    // 1) Gateway secret doğrulama
    const secret = request.headers.get('x-gateway-secret') ?? '';
    const expected = process.env.AI_GATEWAY_SECRET ?? '';
    if (expected && secret !== expected) {
      return NextResponse.json(
        { success: false, error: 'Yetkisiz erişim' },
        { status: 401 },
      );
    }

    // 2) Body parse
    const { title, body, targetUids, data } = await request.json();
    if (!title || !body || !Array.isArray(targetUids) || targetUids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'title, body ve targetUids (dizi) zorunlu' },
        { status: 400 },
      );
    }

    // 3) Firebase Admin init
    const app = await getAdminApp();
    const { getFirestore } = await import('firebase-admin/firestore');
    const { getMessaging } = await import('firebase-admin/messaging');
    const db = getFirestore(app);

    // 4) Hedef kullanıcıların FCM token'larını al
    const tokens: string[] = [];
    for (const uid of targetUids) {
      try {
        const userDoc = await db.collection('users').doc(uid).get();
        const token = userDoc.data()?.fcmToken;
        if (typeof token === 'string' && token.length > 0) {
          tokens.push(token);
        }
      } catch {
        // Tek kullanıcı hata verirse diğerlerine devam et
      }
    }

    if (tokens.length === 0) {
      return NextResponse.json({
        success: true,
        sent: 0,
        message: 'Hedef kullanıcıların FCM token\'ı bulunamadı',
      });
    }

    // 5) Bildirim gönder
    const messaging = getMessaging(app);
    const result = await messaging.sendEachForMulticast({
      tokens,
      notification: { title, body },
      data: data ?? {},
      android: {
        priority: 'high',
        notification: {
          channelId: 'isg_alerts',
          sound: 'default',
        },
      },
    });

    return NextResponse.json({
      success: true,
      sent: result.successCount,
      failed: result.failureCount,
      total: tokens.length,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('Notify API hatası:', msg);

    // Service account yoksa 503 (kurulum gerekiyor)
    if (msg.includes('FIREBASE_SERVICE_ACCOUNT')) {
      return NextResponse.json(
        { success: false, error: msg, needsSetup: true },
        { status: 503 },
      );
    }

    return NextResponse.json(
      { success: false, error: msg },
      { status: 500 },
    );
  }
}
