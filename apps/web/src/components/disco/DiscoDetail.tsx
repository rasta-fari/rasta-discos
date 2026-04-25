'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import {
  FacebookShareButton, TwitterShareButton,
  WhatsappShareButton, FacebookIcon, XIcon, WhatsappIcon,
} from 'react-share';
import { Disco } from '@rasta/shared';
import { clsx } from 'clsx';

interface Props {
  disco: Disco;
  locale: string;
}

export default function DiscoDetail({ disco, locale }: Props) {
  const t = useTranslations('disc');
  const f = locale === 'pt-BR' ? disco.pt : disco.en;

  const [activeIdx, setActiveIdx] = useState(
    disco.imagens.findIndex(i => i.isPadrao) >= 0
      ? disco.imagens.findIndex(i => i.isPadrao)
      : 0
  );
  const [lightbox, setLightbox] = useState(false);
  const [copied, setCopied] = useState(false);

  const activeImg = disco.imagens[activeIdx];
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  function copyLink() {
    navigator.clipboard?.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <>
      {/* Back */}
      <Link
        href={`/${locale}`}
        className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-muted hover:text-white transition-colors mb-10"
      >
        ← {t('back')}
      </Link>

      <div className="grid md:grid-cols-2 gap-12 lg:gap-20">
        {/* ── Gallery ── */}
        <div className="space-y-3">
          {/* Main image */}
          <div
            className="aspect-square overflow-hidden relative bg-dark cursor-zoom-in"
            onClick={() => disco.imagens.length > 0 && setLightbox(true)}
          >
            {activeImg ? (
              <Image
                src={activeImg.urlMedium}
                alt={f.album}
                fill
                priority
                sizes="(max-width:768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-border font-display font-black text-5xl">
                {f.artista?.split(' ').map((w: string) => w[0]).join('').slice(0, 3)}
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {disco.imagens.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {disco.imagens.map((img, idx) => (
                <button
                  key={img.id}
                  onClick={() => setActiveIdx(idx)}
                  className={clsx(
                    'w-16 h-16 overflow-hidden border-2 transition-all shrink-0',
                    idx === activeIdx ? 'border-white' : 'border-transparent opacity-50 hover:opacity-100'
                  )}
                >
                  <Image
                    src={img.urlThumb}
                    alt=""
                    width={64}
                    height={64}
                    className="object-cover w-full h-full"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Info ── */}
        <div>
          {/* Tags */}
          <div className="flex gap-2 mb-6 flex-wrap">
            <span className={clsx(
              'text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 border',
              disco.origem === 'nacional'
                ? 'border-success text-success'
                : 'border-border text-muted'
            )}>
              {disco.origem === 'nacional' ? t('nacional') : t('importado')}
            </span>
            <span className="text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 border border-border text-muted">
              {disco.categoria}
            </span>
          </div>

          {/* Artist + Title */}
          <p className="text-xs tracking-widest uppercase text-muted mb-2">{f.artista}</p>
          <h1 className="font-display font-black text-3xl md:text-4xl lg:text-5xl tracking-tight leading-tight mb-2">
            {f.h1 || f.album}
          </h1>
          {f.h2 && (
            <h2 className="text-light-muted text-lg font-light mb-8">{f.h2}</h2>
          )}

          {/* Details table */}
          <div className="border-t border-border mb-6">
            {[
              { label: t('sku'),    value: disco.sku       },
              { label: t('label'),  value: disco.gravadora },
              { label: t('year'),   value: disco.ano       },
              { label: t('format'), value: disco.categoria },
            ].map(row => (
              <div key={row.label} className="flex justify-between items-center py-3 border-b border-border">
                <span className="text-[11px] tracking-widest uppercase text-muted">{row.label}</span>
                <span className="text-sm text-near-white">{row.value || '—'}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          {f.descricao && (
            <p className="text-sm text-light-muted leading-relaxed mb-8">{f.descricao}</p>
          )}

          {/* Share */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs tracking-widest uppercase text-muted">{t('share')}</span>

            <FacebookShareButton url={shareUrl} className="hover:opacity-70 transition-opacity">
              <FacebookIcon size={32} round bgStyle={{ fill: '#1E1E1E' }} iconFillColor="#888" />
            </FacebookShareButton>

            <TwitterShareButton url={shareUrl} title={`${f.artista} — ${f.album}`} className="hover:opacity-70 transition-opacity">
              <XIcon size={32} round bgStyle={{ fill: '#1E1E1E' }} iconFillColor="#888" />
            </TwitterShareButton>

            <WhatsappShareButton url={shareUrl} title={`${f.artista} — ${f.album}`} className="hover:opacity-70 transition-opacity">
              <WhatsappIcon size={32} round bgStyle={{ fill: '#1E1E1E' }} iconFillColor="#888" />
            </WhatsappShareButton>

            <button
              onClick={copyLink}
              className="w-8 h-8 rounded-full bg-dark flex items-center justify-center text-muted hover:text-white transition-colors text-sm"
              title="Copiar link"
            >
              {copied ? '✓' : '⎘'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Lightbox ── */}
      {lightbox && activeImg && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setLightbox(false)}
        >
          <button
            className="absolute top-5 right-5 text-white/60 hover:text-white text-2xl transition-colors"
            onClick={() => setLightbox(false)}
          >
            ✕
          </button>

          {/* Prev / Next */}
          {disco.imagens.length > 1 && (
            <>
              <button
                className="absolute left-5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white text-3xl transition-colors px-3"
                onClick={e => { e.stopPropagation(); setActiveIdx(i => (i - 1 + disco.imagens.length) % disco.imagens.length); }}
              >
                ‹
              </button>
              <button
                className="absolute right-5 top-1/2 -translate-y-1/2 text-white/60 hover:text-white text-3xl transition-colors px-3"
                onClick={e => { e.stopPropagation(); setActiveIdx(i => (i + 1) % disco.imagens.length); }}
              >
                ›
              </button>
            </>
          )}

          <div
            className="relative max-w-3xl max-h-[90vh] w-full h-full"
            onClick={e => e.stopPropagation()}
          >
            <Image
              src={activeImg.url}
              alt={f.album}
              fill
              className="object-contain"
              sizes="90vw"
            />
          </div>
        </div>
      )}
    </>
  );
}
