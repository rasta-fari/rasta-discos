import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { adminDb } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { COLLECTIONS, Disco } from '@rasta/shared';
import { randomUUID } from 'crypto';

async function requireAuth(req: NextRequest) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.uid || !session.totpVerified) return null;
  return session;
}

// GET /api/discos — list all
export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const snap = await adminDb
    .collection(COLLECTIONS.DISCOS)
    .orderBy('ordem', 'asc')
    .get();

  const discos = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  return NextResponse.json({ discos });
}

// POST /api/discos — create
export async function POST(req: NextRequest) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const body = await req.json();
  const id = randomUUID();
  const now = Date.now();

  // Get current max ordem
  const snap = await adminDb
    .collection(COLLECTIONS.DISCOS)
    .orderBy('ordem', 'desc')
    .limit(1)
    .get();
  const maxOrdem = snap.empty ? 0 : (snap.docs[0].data().ordem ?? 0);

  const disco: Omit<Disco, 'id'> = {
    sku: body.sku ?? '',
    gravadora: body.gravadora ?? '',
    ano: body.ano ?? new Date().getFullYear(),
    origem: body.origem ?? 'importado',
    categoria: body.categoria ?? '12"',
    imagens: body.imagens ?? [],
    status: body.status ?? 'rascunho',
    ordem: maxOrdem + 1,
    criadoEm: now,
    atualizadoEm: now,
    pt: body.pt ?? { artista: '', album: '', descricao: '', h1: '', h2: '', slug: '' },
    en: body.en ?? { artista: '', album: '', descricao: '', h1: '', h2: '', slug: '' },
  };

  await adminDb.collection(COLLECTIONS.DISCOS).doc(id).set(disco);
  return NextResponse.json({ id, ...disco }, { status: 201 });
}
