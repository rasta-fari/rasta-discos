import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { COLLECTIONS } from '@rasta/shared';

export async function POST(req: NextRequest) {
  const res = NextResponse.json({ ok: true });

  try {
    const { idToken } = await req.json();

    // Verify Firebase ID token (client signs in with Firebase SDK, sends idToken)
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;
    const email = decoded.email ?? '';

    // Check user exists in adminUsers collection
    const userDoc = await adminDb.collection(COLLECTIONS.ADMIN_USERS).doc(uid).get();
    if (!userDoc.exists) {
      return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 403 });
    }

    const userData = userDoc.data()!;
    const session = await getIronSession<SessionData>(req, res, sessionOptions);
    session.uid = uid;
    session.email = email;
    session.totpVerified = false; // TOTP step still required

    await session.save();

    return NextResponse.json({
      ok: true,
      totpEnabled: userData.totpEnabled ?? false,
    });
  } catch (err) {
    console.error('[login]', err);
    return NextResponse.json({ error: 'Credenciais inválidas.' }, { status: 401 });
  }
}
