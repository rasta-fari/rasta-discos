'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { clsx } from 'clsx';

interface Props {
  locale: string;
  ctaLabel: string;
  whatsappUrl: string;
}

const CATS = [
  { key: 'all', label_pt: 'Todos', label_en: 'All', value: '' },
  { key: '12',  label_pt: '12"',   label_en: '12"', value: '12"' },
  { key: '10',  label_pt: '10"',   label_en: '10"', value: '10"' },
  { key: '7',   label_pt: '7"',    label_en: '7"',  value: '7"'  },
];

export default function Header({ locale, ctaLabel, whatsappUrl }: Props) {
  const t = useTranslations('nav');
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCat = searchParams.get('cat') ?? '';

  function switchLocale(next: string) {
    const segments = pathname.split('/');
    segments[1] = next;
    router.push(segments.join('/') || '/');
  }

  function setFilter(val: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (val) params.set('cat', val);
    else params.delete('cat');
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <header className="sticky top-0 z-50 bg-black border-b border-border h-[60px] px-container flex items-center gap-4">
      {/* Logo */}
      <Link href={`/${locale}`} className="font-display font-black text-lg tracking-tight shrink-0">
        rasta<span className="text-muted font-light">.com.br</span>
      </Link>

      {/* Desktop filters */}
      <nav className="hidden md:flex items-center gap-1 flex-1 justify-center" aria-label="Filtrar por formato">
        {CATS.map(cat => (
          <button
            key={cat.key}
            onClick={() => setFilter(cat.value)}
            className={clsx(
              'px-3.5 py-1.5 text-xs tracking-widest uppercase border transition-colors rounded-sm',
              currentCat === cat.value
                ? 'bg-white text-black border-white'
                : 'text-muted border-transparent hover:text-white hover:border-border'
            )}
          >
            {locale === 'pt-BR' ? cat.label_pt : cat.label_en}
          </button>
        ))}
      </nav>

      {/* Right: lang + CTA */}
      <div className="flex items-center gap-3 ml-auto shrink-0">
        {/* Lang switcher */}
        <div className="flex border border-border overflow-hidden rounded-sm" role="group" aria-label="Idioma">
          {(['pt-BR', 'en'] as const).map(loc => (
            <button
              key={loc}
              onClick={() => switchLocale(loc)}
              aria-pressed={locale === loc}
              className={clsx(
                'flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium transition-colors',
                loc === 'pt-BR' ? 'border-r border-border' : '',
                locale === loc ? 'bg-white text-black' : 'text-muted hover:text-white hover:bg-dark'
              )}
            >
              <span>{loc === 'pt-BR' ? '🇧🇷' : '🇺🇸'}</span>
              <span className="hidden sm:inline tracking-widest uppercase">
                {loc === 'pt-BR' ? 'BR' : 'EN'}
              </span>
            </button>
          ))}
        </div>

        {/* CTA */}
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-block bg-white text-black text-xs font-medium tracking-widest uppercase px-4 py-2 hover:bg-near-white transition-colors"
        >
          {ctaLabel} ↗
        </a>
      </div>
    </header>
  );
}
