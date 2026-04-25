import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { COLLECTIONS, Disco, SiteConfig, CONFIG_DOC_ID } from '@rasta/shared';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import DiscoDetail from '@/components/disco/DiscoDetail';

interface Props {
  params: { locale: string; slug: string };
}

async function getDiscoBySlug(slug: string, locale: string): Promise<Disco | null> {
  const field = locale === 'pt-BR' ? 'pt.slug' : 'en.slug';
  const snap = await getDocs(
    query(
      collection(db, COLLECTIONS.DISCOS),
      where(field, '==', slug),
      where('status', '==', 'publicado')
    )
  );
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() } as Disco;
}

async function getConfig(): Promise<SiteConfig | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.CONFIG, CONFIG_DOC_ID));
  return snap.exists() ? (snap.data() as SiteConfig) : null;
}

// Static params for SSG
export async function generateStaticParams() {
  const snap = await getDocs(
    query(collection(db, COLLECTIONS.DISCOS), where('status', '==', 'publicado'))
  );
  const params: { locale: string; slug: string }[] = [];
  snap.docs.forEach(d => {
    const data = d.data() as Disco;
    params.push({ locale: 'pt-BR', slug: data.pt.slug });
    params.push({ locale: 'en',    slug: data.en.slug });
  });
  return params;
}

export async function generateMetadata({ params: { locale, slug } }: Props): Promise<Metadata> {
  const disco = await getDiscoBySlug(slug, locale);
  if (!disco) return {};

  const f = locale === 'pt-BR' ? disco.pt : disco.en;
  const thumb = disco.imagens.find(i => i.isPadrao) ?? disco.imagens[0];

  return {
    title: `${f.artista} — ${f.album} | Rasta Discos`,
    description: f.descricao,
    openGraph: {
      title: `${f.artista} — ${f.album}`,
      description: f.descricao,
      images: thumb ? [{ url: thumb.urlMedium, width: 800, height: 800 }] : [],
      type: 'website',
    },
    alternates: {
      canonical: `https://rasta.com.br/${locale}/${slug}`,
      languages: {
        'pt-BR': `/pt-BR/${disco.pt.slug}`,
        'en': `/en/${disco.en.slug}`,
      },
    },
  };
}

export default async function DiscoPage({ params: { locale, slug } }: Props) {
  const [disco, config] = await Promise.all([
    getDiscoBySlug(slug, locale),
    getConfig(),
  ]);

  if (!disco) notFound();

  const f = locale === 'pt-BR' ? disco.pt : disco.en;
  const whatsappUrl = config?.whatsappUrl ?? 'https://wa.me/5551999999975';
  const ctaLabel = locale === 'pt-BR'
    ? config?.ctaLabel.pt ?? 'Compro seu Vinil de Reggae'
    : config?.ctaLabel.en ?? 'Sell your Reggae Record';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MusicAlbum',
    name: f.album,
    byArtist: { '@type': 'MusicGroup', name: f.artista },
    datePublished: disco.ano?.toString(),
    recordLabel: disco.gravadora,
    description: f.descricao,
    image: disco.imagens.find(i => i.isPadrao)?.urlMedium,
    url: `https://rasta.com.br/${locale}/${slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header locale={locale} ctaLabel={ctaLabel} whatsappUrl={whatsappUrl} />
      <main className="px-container py-12 max-w-6xl mx-auto">
        <DiscoDetail disco={disco} locale={locale} />
      </main>
      <Footer ctaLabel={ctaLabel} whatsappUrl={whatsappUrl} />
    </>
  );
}
