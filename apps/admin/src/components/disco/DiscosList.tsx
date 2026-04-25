'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Disco, DiscoCat, DiscoStatus } from '@rasta/shared';
import { clsx } from 'clsx';

const CATS: { label: string; value: DiscoCat | 'all' }[] = [
  { label: 'Todos', value: 'all' },
  { label: '12"',   value: '12"' },
  { label: '10"',   value: '10"' },
  { label: '7"',    value: '7"'  },
];

const STATUS: { label: string; value: DiscoStatus | 'all' }[] = [
  { label: 'Todos',      value: 'all'       },
  { label: 'Publicado',  value: 'publicado' },
  { label: 'Rascunho',   value: 'rascunho'  },
];

export default function DiscosList({ initialDiscos }: { initialDiscos: Disco[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [discos, setDiscos] = useState(initialDiscos);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<DiscoCat | 'all'>('all');
  const [status, setStatus] = useState<DiscoStatus | 'all'>('all');
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered = discos.filter(d => {
    const q = search.toLowerCase();
    const matchQ = !q ||
      d.pt.artista.toLowerCase().includes(q) ||
      d.pt.album.toLowerCase().includes(q) ||
      d.sku.toLowerCase().includes(q);
    const matchCat = cat === 'all' || d.categoria === cat;
    const matchStatus = status === 'all' || d.status === status;
    return matchQ && matchCat && matchStatus;
  });

  async function handleDelete(id: string, album: string) {
    if (!confirm(`Remover "${album}"? Esta ação não pode ser desfeita.`)) return;
    setDeleting(id);
    try {
      await fetch(`/api/discos/${id}`, { method: 'DELETE' });
      setDiscos(prev => prev.filter(d => d.id !== id));
    } finally {
      setDeleting(null);
    }
  }

  async function handleDuplicate(disco: Disco) {
    const res = await fetch('/api/discos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...disco,
        id: undefined,
        status: 'rascunho',
        pt: { ...disco.pt, slug: `${disco.pt.slug}-copia`, album: `${disco.pt.album} (cópia)` },
        en: { ...disco.en, slug: `${disco.en.slug}-copy`,  album: `${disco.en.album} (copy)`  },
        imagens: [],
      }),
    });
    const data = await res.json();
    setDiscos(prev => [...prev, data]);
    startTransition(() => router.push(`/discos/${data.id}/editar`));
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-4 mb-6">
        <input
          type="text"
          className="input-base max-w-xs"
          placeholder="Buscar por artista, álbum ou SKU…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="flex gap-1">
          {CATS.map(c => (
            <button
              key={c.value}
              onClick={() => setCat(c.value)}
              className={clsx(
                'px-3 py-2 text-xs tracking-widest uppercase border transition-colors',
                cat === c.value
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-muted border-border hover:text-white hover:border-light-muted'
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1">
          {STATUS.map(s => (
            <button
              key={s.value}
              onClick={() => setStatus(s.value)}
              className={clsx(
                'px-3 py-2 text-xs tracking-widest uppercase border transition-colors',
                status === s.value
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-muted border-border hover:text-white hover:border-light-muted'
              )}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Count */}
      <p className="text-xs text-muted tracking-widest uppercase mb-4">
        {filtered.length} resultado{filtered.length !== 1 ? 's' : ''}
      </p>

      {/* Table */}
      <div className="border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              {['Thumb', 'Artista', 'Álbum', 'SKU', 'Cat.', 'Origem', 'Status', 'Ações'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs tracking-widest uppercase text-muted font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-muted text-sm">
                  Nenhum disco encontrado.
                </td>
              </tr>
            )}
            {filtered.map(disco => {
              const thumb = disco.imagens.find(i => i.isPadrao) ?? disco.imagens[0];
              return (
                <tr key={disco.id} className="border-b border-border hover:bg-dark transition-colors">
                  {/* Thumb */}
                  <td className="px-4 py-3 w-14">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={thumb.urlThumb} alt="" className="w-10 h-10 object-cover" />
                    ) : (
                      <div className="w-10 h-10 bg-mid flex items-center justify-center text-muted text-xs">
                        —
                      </div>
                    )}
                  </td>

                  {/* Artista */}
                  <td className="px-4 py-3 text-light-muted text-xs uppercase tracking-wider">
                    {disco.pt.artista || '—'}
                  </td>

                  {/* Álbum */}
                  <td className="px-4 py-3 font-medium text-white">
                    {disco.pt.album || '—'}
                  </td>

                  {/* SKU */}
                  <td className="px-4 py-3 text-muted font-mono text-xs">
                    {disco.sku}
                  </td>

                  {/* Categoria */}
                  <td className="px-4 py-3 text-muted text-xs">
                    {disco.categoria}
                  </td>

                  {/* Origem */}
                  <td className="px-4 py-3">
                    <span className={clsx(
                      'badge text-xs',
                      disco.origem === 'nacional' ? 'badge-success' : 'badge-muted'
                    )}>
                      {disco.origem}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <span className={clsx(
                      'badge text-xs',
                      disco.status === 'publicado' ? 'badge-success' : 'badge-warning'
                    )}>
                      {disco.status}
                    </span>
                  </td>

                  {/* Ações */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/discos/${disco.id}/editar`}
                        className="text-xs text-light-muted hover:text-white transition-colors uppercase tracking-wider"
                      >
                        Editar
                      </Link>
                      <Link
                        href={`/discos/${disco.id}/preview`}
                        className="text-xs text-light-muted hover:text-white transition-colors uppercase tracking-wider"
                        target="_blank"
                      >
                        Preview
                      </Link>
                      <button
                        onClick={() => handleDuplicate(disco)}
                        className="text-xs text-light-muted hover:text-white transition-colors uppercase tracking-wider"
                      >
                        Duplicar
                      </button>
                      <button
                        onClick={() => handleDelete(disco.id, disco.pt.album)}
                        disabled={deleting === disco.id}
                        className="text-xs text-danger hover:text-red-400 transition-colors uppercase tracking-wider disabled:opacity-40"
                      >
                        {deleting === disco.id ? '…' : 'Remover'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
