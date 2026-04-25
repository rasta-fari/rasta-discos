import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { adminDb } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { COLLECTIONS, CONFIG_DOC_ID, SiteConfig } from '@rasta/shared';

async function requireAuth(req: NextRequest) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.uid || !session.totpVerified) return null;
  return session;
}

const defaultConfig: SiteConfig = {
  whatsappUrl: 'https://wa.me/5551999999975?text=Olá, tenho um disco de reggae e quero vender.',
  gaTag: '',
  tituloPrincipal: {
    pt: 'Coleção Pessoal de Discos de Reggae',
    en: 'Personal Reggae Vinyl Collection',
  },
  subtituloPrincipal: {
    pt: 'Você tem um disco de reggae e quer vendê-lo? Entre em contato comigo.',
    en: 'Do you have a reggae record and want to sell it? Get in touch.',
  },
  ctaLabel: {
    pt: 'Compro seu Vinil de Reggae',
    en: 'Sell your Reggae Record',
  },
};

export async function GET(req: NextRequest) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const doc = await adminDb.collection(COLLECTIONS.CONFIG).doc(CONFIG_DOC_ID).get();
  const config = doc.exists ? doc.data() : defaultConfig;
  return NextResponse.json(config);
}

export async function PATCH(req: NextRequest) {
  const session = await requireAuth(req);
  if (!session) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });

  const body = await req.json();
  await adminDb
    .collection(COLLECTIONS.CONFIG)
    .doc(CONFIG_DOC_ID)
    .set(body, { merge: true });
  return NextResponse.json({ ok: true });
}
