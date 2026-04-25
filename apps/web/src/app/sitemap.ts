import { MetadataRoute } from 'next';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { COLLECTIONS, Disco } from '@rasta/shared';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE = 'https://rasta.com.br';

  const snap = await getDocs(
    query(collection(db, COLLECTIONS.DISCOS), where('status', '==', 'publicado'))
  );

  const discoUrls: MetadataRoute.Sitemap = [];

  snap.docs.forEach(d => {
    const disco = d.data() as Disco;
    const ts = disco.atualizadoEm
      ? new Date(disco.atualizadoEm).toISOString()
      : new Date().toISOString();

    discoUrls.push({
      url: `${BASE}/pt-BR/${disco.pt.slug}`,
      lastModified: ts,
      alternates: {
        languages: {
          'pt-BR': `${BASE}/pt-BR/${disco.pt.slug}`,
          'en':    `${BASE}/en/${disco.en.slug}`,
        },
      },
    });
  });

  return [
    {
      url: `${BASE}/pt-BR`,
      lastModified: new Date().toISOString(),
      alternates: { languages: { 'pt-BR': `${BASE}/pt-BR`, en: `${BASE}/en` } },
    },
    {
      url: `${BASE}/en`,
      lastModified: new Date().toISOString(),
      alternates: { languages: { 'pt-BR': `${BASE}/pt-BR`, en: `${BASE}/en` } },
    },
    ...discoUrls,
  ];
}
