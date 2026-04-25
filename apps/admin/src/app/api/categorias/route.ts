import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { adminDb } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { COLLECTIONS, Categoria } from '@rasta/shared';
import { randomUUID } from 'crypto';

async function requireAuth(req: NextRequest) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.uid || !session.totpVerified) return null;
  return session;
}

export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const snap = await adminDb
    .collection(COLLECTIONS.CATEGORIAS)
    .orderBy('ordem', 'asc')
    .get();

  const categorias = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ categorias });
}

export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const body = await req.json();
  const id = randomUUID();

  const snap = await adminDb
    .collection(COLLECTIONS.CATEGORIAS)
    .orderBy('ordem', 'desc')
    .limit(1)
    .get();
  const maxOrdem = snap.empty ? 0 : (snap.docs[0].data().ordem ?? 0);

  const cat: Omit<Categoria, 'id'> = {
    nome: body.nome ?? '',
    slug: body.slug ?? '',
    ordem: maxOrdem + 1,
    ativa: body.ativa ?? true,
  };

  await adminDb.collection(COLLECTIONS.CATEGORIAS).doc(id).set(cat);
  return NextResponse.json({ id, ...cat }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  // Bulk reorder: [{ id, ordem }]
  const { items } = await req.json();
  const batch = adminDb.batch();
  for (const item of items) {
    const ref = adminDb.collection(COLLECTIONS.CATEGORIAS).doc(item.id);
    batch.update(ref, { ordem: item.ordem });
  }
  await batch.commit();
  return NextResponse.json({ ok: true });
}
