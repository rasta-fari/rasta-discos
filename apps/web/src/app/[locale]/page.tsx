import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { COLLECTIONS, Disco, SiteConfig, CONFIG_DOC_ID } from '@rasta/shared';
import { getTranslations } from 'next-intl/server';
import { doc, getDoc } from 'firebase/firestore';
import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import DiscoGrid from '@/components/disco/DiscoGrid';

async function getDiscos(): Promise<Disco[]> {
  const snap = await getDocs(
    query(
      collection(db, COLLECTIONS.DISCOS),
      where('status', '==', 'publicado'),
      orderBy('pt.artista', 'asc')
    )
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as Disco[];
}

async function getConfig(): Promise<SiteConfig | null> {
  const snap = await getDoc(doc(db, COLLECTIONS.CONFIG, CONFIG_DOC_ID));
  return snap.exists() ? (snap.data() as SiteConfig) : null;
}

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const config = await getConfig();
  const title = locale === 'pt-BR'
    ? config?.tituloPrincipal.pt ?? 'Coleção Pessoal de Discos de Reggae'
    : config?.tituloPrincipal.en ?? 'Personal Reggae Vinyl Collection';

  return {
    title,
    description: locale === 'pt-BR'
      ? config?.subtituloPrincipal.pt
      : config?.subtituloPrincipal.en,
    openGraph: { title, type: 'website' },
    alternates: {
      languages: {
        'pt-BR': '/pt-BR',
        'en': '/en',
      },
    },
  };
}

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const [discos, config, t] = await Promise.all([
    getDiscos(),
    getConfig(),
    getTranslations(),
  ]);

  const whatsappUrl = config?.whatsappUrl ?? 'https://wa.me/5551999999975';
  const title = locale === 'pt-BR'
    ? config?.tituloPrincipal.pt ?? t('hero.title')
    : config?.tituloPrincipal.en ?? t('hero.title');
  const subtitle = locale === 'pt-BR'
    ? config?.subtituloPrincipal.pt ?? t('hero.subtitle')
    : config?.subtituloPrincipal.en ?? t('hero.subtitle');
  const ctaLabel = locale === 'pt-BR'
    ? config?.ctaLabel.pt ?? t('nav.cta')
    : config?.ctaLabel.en ?? t('nav.cta');

  return (
    <>
      {/* JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: title,
            description: subtitle,
            url: `https://rasta.com.br/${locale}`,
          }),
        }}
      />

      <Header locale={locale} ctaLabel={ctaLabel} whatsappUrl={whatsappUrl} />

      <main>
        {/* Hero */}
        <section className="px-container py-16 md:py-24 border-b border-border grid md:grid-cols-[1fr_auto] gap-6 items-end">
          <div>
            <h1 className="font-display font-black text-4xl md:text-6xl lg:text-7xl tracking-tight leading-none">
              {title.split(' de ').map((part, i, arr) => (
                <span key={i}>{part}{i < arr.length - 1 ? ' de ' : ''}<br className="hidden md:block" /></span>
              ))}
            </h1>
            <p className="mt-5 text-light-muted text-sm md:text-base max-w-lg leading-relaxed">
              {subtitle}{' '}
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                className="text-white underline underline-offset-2 hover:no-underline">
                {t('hero.contact')}
              </a>
            </p>
          </div>
          <div className="hidden md:block text-right">
            <div className="font-display font-black text-8xl tracking-tight text-border leading-none">
              {discos.length}
            </div>
            <div className="text-xs tracking-widest uppercase text-muted mt-1">
              {t('hero.stat')}
            </div>
          </div>
        </section>

        {/* Grid with search + filters */}
        <DiscoGrid discos={discos} locale={locale} />
      </main>

      <Footer ctaLabel={ctaLabel} whatsappUrl={whatsappUrl} />
    </>
  );
}
