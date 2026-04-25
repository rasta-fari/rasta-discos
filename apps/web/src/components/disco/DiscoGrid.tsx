'use client';

import { useState, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Fuse from 'fuse.js';
import { useTranslations } from 'next-intl';
import { Disco, DiscoCat } from '@rasta/shared';
import { clsx } from 'clsx';

const PER_PAGE = 20;

const CATS: { label: string; value: DiscoCat | '' }[] = [
  { label: 'all', value: '' },
  { label: '12"', value: '12"' },
  { label: '10"', value: '10"' },
  { label: '7"',  value: '7"'  },
];

interface Props {
  discos: Disco[];
  locale: string;
}

export default function DiscoGrid({ discos, locale }: Props) {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showSearch, setShowSearch] = useState(false);

  const catParam = (searchParams.get('cat') ?? '') as DiscoCat | '';

  // Fuse search index
  const fuse = useMemo(
    () =>
      new Fuse(discos, {
        keys: [
          { name: 'pt.artista', weight: 2 },
          { name: 'pt.album',   weight: 2 },
          { name: 'en.artista', weight: 1 },
          { name: 'en.album',   weight: 1 },
        ],
        threshold: 0.3,
      }),
    [discos]
  );

  const filtered = useMemo(() => {
    let base = search
      ? fuse.search(search).map(r => r.item)
      : [...discos];

    if (catParam) base = base.filter(d => d.categoria === catParam);

    return base;
  }, [search, catParam, discos, fuse]);

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const pageItems = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  function goPage(n: number) {
    setPage(n);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Autocomplete suggestions
  const suggestions = useMemo(() => {
    if (!search || search.length < 2) return [];
    return fuse.search(search, { limit: 6 }).map(r => r.item);
  }, [search, fuse]);

  const i18nField = (d: Disco) => locale === 'pt-BR' ? d.pt : d.en;

  return (
    <section className="px-container py-8">
      {/* Search + mobile filters row */}
      <div className="flex flex-col gap-4 mb-6">
        {/* Search */}
        <div className="relative max-w-md">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm pointer-events-none">⌕</span>
          <input
            type="text"
            className="w-full bg-near-black border border-border text-white text-sm pl-9 pr-4 py-2.5 outline-none placeholder:text-muted focus:border-light-muted transition-colors"
            placeholder={t('search.placeholder')}
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />

          {/* Autocomplete dropdown */}
          {suggestions.length > 0 && search && (
            <div className="absolute top-full left-0 w-full bg-near-black border border-border border-t-0 z-30">
              {suggestions.map(d => {
                const f = i18nField(d);
                const thumb = d.imagens.find(i => i.isPadrao) ?? d.imagens[0];
                return (
                  <Link
                    key={d.id}
                    href={`/${locale}/${f.slug}`}
                    onClick={() => setSearch('')}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-dark transition-colors"
                  >
                    <div className="w-9 h-9 bg-mid shrink-0 overflow-hidden">
                      {thumb && (
                        <Image src={thumb.urlThumb} alt="" width={36} height={36} className="object-cover w-full h-full" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] uppercase tracking-widest text-muted">{f.artista}</div>
                      <div className="text-xs text-white truncate">{f.album}</div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Mobile filter bar */}
        <div className="flex md:hidden gap-2 overflow-x-auto pb-1 scrollbar-hide">
          {CATS.map(cat => (
            <Link
              key={cat.value}
              href={cat.value ? `?cat=${encodeURIComponent(cat.value)}` : '?'}
              replace
              className={clsx(
                'shrink-0 px-4 py-2 text-xs tracking-widest uppercase border rounded-sm transition-colors whitespace-nowrap',
                catParam === cat.value
                  ? 'bg-white text-black border-white'
                  : 'text-muted border-border hover:text-white hover:border-light-muted'
              )}
            >
              {cat.label === 'all' ? t('nav.all') : cat.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Count */}
      <p className="text-xs text-muted tracking-widest uppercase mb-6">
        {filtered.length} {locale === 'pt-BR'
          ? `disco${filtered.length !== 1 ? 's' : ''}`
          : `record${filtered.length !== 1 ? 's' : ''}`}
      </p>

      {/* Grid */}
      {pageItems.length === 0 ? (
        <p className="text-muted text-sm py-16 text-center">{t('grid.empty')}</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border">
          {pageItems.map(disco => {
            const f = i18nField(disco);
            const thumb = disco.imagens.find(i => i.isPadrao) ?? disco.imagens[0];
            return (
              <Link
                key={disco.id}
                href={`/${locale}/${f.slug}`}
                className="group bg-black hover:bg-near-black transition-colors"
              >
                {/* Thumb */}
                <div className="aspect-square overflow-hidden relative bg-dark">
                  {thumb ? (
                    <Image
                      src={thumb.urlMedium}
                      alt={f.album}
                      fill
                      sizes="(max-width:768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-border font-display font-black text-2xl">
                      {f.artista?.split(' ').map((w: string) => w[0]).join('').slice(0, 3)}
                    </div>
                  )}
                  <span className="absolute top-2 right-2 bg-black/80 text-muted text-[10px] font-medium tracking-widest uppercase px-2 py-0.5 border border-border">
                    {disco.categoria}
                  </span>
                </div>

                {/* Info */}
                <div className="p-4 border-t border-border">
                  <p className="text-[10px] tracking-widest uppercase text-muted mb-1 truncate">{f.artista}</p>
                  <p className="font-display font-bold text-sm text-near-white leading-snug line-clamp-2 mb-3">
                    {f.album}
                  </p>
                  <span className="text-[10px] tracking-widest uppercase text-muted group-hover:text-white transition-colors inline-flex items-center gap-1.5">
                    {t('grid.seeMore')}
                    <span className="transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-10">
          <button
            onClick={() => goPage(page - 1)}
            disabled={page === 1}
            className="w-9 h-9 flex items-center justify-center border border-border text-muted hover:text-white hover:border-light-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ‹
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
            <button
              key={n}
              onClick={() => goPage(n)}
              className={clsx(
                'w-9 h-9 flex items-center justify-center border text-sm transition-colors',
                n === page
                  ? 'bg-white text-black border-white'
                  : 'border-border text-muted hover:text-white hover:border-light-muted'
              )}
            >
              {n}
            </button>
          ))}
          <button
            onClick={() => goPage(page + 1)}
            disabled={page === totalPages}
            className="w-9 h-9 flex items-center justify-center border border-border text-muted hover:text-white hover:border-light-muted transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
