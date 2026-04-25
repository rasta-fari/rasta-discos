import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import sharp from 'sharp';
import { adminStorage } from '@/lib/firebase-admin';
import { sessionOptions, SessionData } from '@/lib/session';
import { randomUUID } from 'crypto';

const SIZES = {
  thumb: 400,
  medium: 800,
  original: null, // just convert to WebP, no resize
};

export async function POST(req: NextRequest) {
  const res = NextResponse.json({});
  const session = await getIronSession<SessionData>(req, res, sessionOptions);
  if (!session.uid || !session.totpVerified) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get('file') as File;
  const discoId = formData.get('discoId') as string;

  if (!file || !discoId) {
    return NextResponse.json({ error: 'Arquivo e discoId são obrigatórios.' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const imageId = randomUUID();
  const bucket = adminStorage.bucket();
  const urls: Record<string, string> = {};

  // Process each size
  for (const [size, px] of Object.entries(SIZES)) {
    let processed = sharp(buffer).webp({ quality: 85 });
    if (px) {
      processed = sharp(buffer)
        .resize(px, px, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 85 });
    }
    const webpBuffer = await processed.toBuffer();
    const path = `discos/${discoId}/${imageId}_${size}.webp`;
    const fileRef = bucket.file(path);

    await fileRef.save(webpBuffer, {
      metadata: { contentType: 'image/webp' },
    });
    await fileRef.makePublic();

    urls[size] = `https://storage.googleapis.com/${bucket.name}/${path}`;
  }

  return NextResponse.json({
    id: imageId,
    url: urls.original,
    urlWebp: urls.original,
    urlThumb: urls.thumb,
    urlMedium: urls.medium,
    nomeOriginal: file.name,
  });
}
