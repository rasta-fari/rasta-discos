import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { adminDb } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { verifyTotpToken, decryptSecret, encryptSecret } from '@/lib/totp';
import { COLLECTIONS } from '@rasta/shared';

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  const session = await getIronSession<SessionData>(req, res, sessionOptions);

  if (!session.uid) {
    return NextResponse.json({ error: 'Não autenticado.' }, { status: 401 });
  }

  const { token } = await req.json();
  const userRef = adminDb.collection(COLLECTIONS.ADMIN_USERS).doc(session.uid);
  const userDoc = await userRef.get();
  const userData = userDoc.data()!;

  // First-time setup: confirm pending secret
  if (!userData.totpEnabled && userData.totpSecretPending) {
    const secret = decryptSecret(userData.totpSecretPending);
    if (!verifyTotpToken(token, secret)) {
      return NextResponse.json({ error: 'Código inválido.' }, { status: 400 });
    }
    await userRef.update({
      totpEnabled: true,
      totpSecret: encryptSecret(secret),
      totpSecretPending: null,
    });
  } else {
    // Regular login: verify against stored secret
    const secret = decryptSecret(userData.totpSecret);
    if (!verifyTotpToken(token, secret)) {
      return NextResponse.json({ error: 'Código inválido.' }, { status: 400 });
    }
  }

  session.totpVerified = true;
  await session.save();

  return NextResponse.json({ ok: true });
}
