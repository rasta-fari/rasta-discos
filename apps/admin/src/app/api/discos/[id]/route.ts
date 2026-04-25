import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { adminDb } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { COLLECTIONS } from '@rasta/shared';

async function requireAuth(req: NextRequest) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.uid || !session.totpVerified) return null;
  return session;
}

// GET /api/discos/[id]
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const doc = await adminDb.collection(COLLECTIONS.DISCOS).doc(params.id).get();
  if (!doc.exists) return NextResponse.json({ error: 'Não encontrado.' }, { status: 404 });

  return NextResponse.json({ id: doc.id, ...doc.data() });
}

// PATCH /api/discos/[id]
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const body = await req.json();
  const updates = { ...body, atualizadoEm: Date.now() };

  await adminDb.collection(COLLECTIONS.DISCOS).doc(params.id).update(updates);
  return NextResponse.json({ ok: true });
}

// DELETE /api/discos/[id]
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  await adminDb.collection(COLLECTIONS.DISCOS).doc(params.id).delete();
  return NextResponse.json({ ok: true });
}
