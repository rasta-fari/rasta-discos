import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import QRCode from 'qrcode';
import { adminDb } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { generateTotpSecret, encryptSecret } from '@/lib/totp';
import { COLLECTIONS } from '@rasta/shared';

export async function GET(req: NextRequest) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);

  if (!session.uid) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  }

  const { secret, otpauthUrl } = generateTotpSecret(session.email);
  const qrDataUrl = await QRCode.toDataURL(otpauthUrl);

  // Store encrypted secret temporarily (not yet confirmed)
  await adminDb.collection(COLLECTIONS.ADMIN_USERS).doc(session.uid).update({
    totpSecretPending: encryptSecret(secret),
  });

  return NextResponse.json({ qrDataUrl, secret });
}
