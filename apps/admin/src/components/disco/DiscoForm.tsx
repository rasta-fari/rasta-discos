'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Disco, DiscoCat, DiscoOrigem, DiscoStatus, DiscoImagem } from '@rasta/shared';
import ImageUploader from './ImageUploader';
import { clsx } from 'clsx';

type Lang = 'pt' | 'en';

interface Props {
  disco?: Disco;
  mode: 'create' | 'edit';
}

const EMPTY_I18N = { artista: '', album: '', descricao: '', h1: '', h2: '', slug: '' };

function slugify(str: string) {
  return str
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export default function DiscoForm({ disco, mode }: Props) {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>('pt');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Global fields
  const [sku, setSku] = useState(disco?.sku ?? '');
  const [gravadora, setGravadora] = useState(disco?.gravadora ?? '');
  const [ano, setAno] = useState(disco?.ano ?? new Date().getFullYear());
  const [origem, setOrigem] = useState<DiscoOrigem>(disco?.origem ?? 'importado');
  const [categoria, setCategoria] = useState<DiscoCat>(disco?.categoria ?? '12"');
  const [status, setStatus] = useState<DiscoStatus>(disco?.status ?? 'rascunho');
  const [imagens, setImagens] = useState<DiscoImagem[]>(disco?.imagens ?? []);

  // i18n fields
  const [pt, setPt] = useState(disco?.pt ?? EMPTY_I18N);
  const [en, setEn] = useState(disco?.en ?? EMPTY_I18N);

  const current = lang === 'pt' ? pt : en;
  const setCurrent = lang === 'pt' ? setPt : setEn;

  function updateField(field: keyof typeof EMPTY_I18N, value: string) {
    setCurrent(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-generate slug from album if slug is empty or matches previous auto-slug
      if (field === 'album') {
        const autoSlug = slugify(`${current.artista} ${value}`);
        if (!prev.slug || prev.slug === slugify(`${current.artista} ${prev.album}`)) {
          updated.slug = autoSlug;
        }
        // Auto-generate H1/H2 if empty
        if (!prev.h1) updated.h1 = value;
        if (!prev.h2) updated.h2 = `${current.artista} — ${value}`;
      }
      if (field === 'artista') {
        const autoSlug = slugify(`${value} ${current.album}`);
        if (!prev.slug || prev.slug === slugify(`${current.artista} ${current.album}`)) {
          updated.slug = autoSlug;
        }
      }
      return updated;
    });
  }

  function replicatePtToEn() {
    setEn({ ...pt });
  }

  async function handleSave(publish?: boolean) {
    setSaving(true);
    setError('');

    const payload = {
      sku, gravadora, ano, origem, categoria,
      status: publish ? 'publicado' : status,
      imagens, pt, en,
    };

    try {
      let res: Response;
      if (mode === 'create') {
        res = await fetch('/api/discos', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch(`/api/discos/${disco!.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error('Erro ao salvar.');

      const data = await res.json();
      const id = mode === 'create' ? data.id : disco!.id;

      if (publish) {
        router.push('/discos');
      } else {
        router.push(`/discos/${id}/editar`);
      }
      router.refresh();
    } catch (e: any) {
      setError(e.message ?? 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  }

  const discoId = disco?.id ?? '';

  return (
    <div className="max-w-4xl">
      {/* Lang tabs */}
      <div className="flex gap-1 mb-8">
        {(['pt', 'en'] as Lang[]).map(l => (
          <button
            key={l}
            type="button"
            onClick={() => setLang(l)}
            className={clsx(
              'px-4 py-2 text-xs tracking-widest uppercase border transition-colors',
              lang === l
                ? 'bg-white text-black border-white'
                : 'bg-transparent text-muted border-border hover:text-white hover:border-light-muted'
            )}
          >
            {l === 'pt' ? '🇧🇷 PT-BR' : '🇺🇸 EN'}
          </button>
        ))}
        {lang === 'en' && (
          <button
            type="button"
            onClick={replicatePtToEn}
            className="ml-auto text-xs text-muted hover:text-white transition-colors uppercase tracking-wider"
          >
            ← Replicar campos PT-BR
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* LEFT — i18n fields */}
        <div className="space-y-5">
          <h2 className="text-xs tracking-widest uppercase text-muted border-b border-border pb-2">
            Conteúdo — {lang === 'pt' ? 'Português' : 'English'}
          </h2>

          <div>
            <label className="label">Artista</label>
            <input
              className="input-base"
              value={current.artista}
              onChange={e => updateField('artista', e.target.value)}
              placeholder="Ex: Burning Spear"
            />
          </div>

          <div>
            <label className="label">Álbum</label>
            <input
              className="input-base"
              value={current.album}
              onChange={e => updateField('album', e.target.value)}
              placeholder="Ex: Marcus Garvey"
            />
          </div>

          <div>
            <label className="label">Descrição</label>
            <textarea
              className="input-base resize-none"
              rows={5}
              value={current.descricao}
              onChange={e => updateField('descricao', e.target.value)}
              placeholder="Texto descritivo sobre o disco…"
            />
          </div>

          <div className="border-t border-border pt-4 space-y-4">
            <h3 className="text-xs tracking-widest uppercase text-muted">SEO</h3>
            <div>
              <label className="label">H1</label>
              <input
                className="input-base"
                value={current.h1}
                onChange={e => updateField('h1', e.target.value)}
                placeholder="Título principal da página"
              />
            </div>
            <div>
              <label className="label">H2</label>
              <input
                className="input-base"
                value={current.h2}
                onChange={e => updateField('h2', e.target.value)}
                placeholder="Subtítulo"
              />
            </div>
            <div>
              <label className="label">Slug (URL)</label>
              <div className="flex items-center gap-0">
                <span className="bg-dark border border-r-0 border-border text-muted text-xs px-3 py-2.5 whitespace-nowrap">
                  rasta.com.br/
                </span>
                <input
                  className="input-base rounded-l-none flex-1"
                  value={current.slug}
                  onChange={e => updateField('slug', slugify(e.target.value))}
                  placeholder="artista-nome-do-album"
                />
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — global fields */}
        <div className="space-y-5">
          <h2 className="text-xs tracking-widest uppercase text-muted border-b border-border pb-2">
            Dados Gerais
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">SKU</label>
              <input
                className="input-base font-mono"
                value={sku}
                onChange={e => setSku(e.target.value)}
                placeholder="Ex: BSP-001"
              />
            </div>
            <div>
              <label className="label">Ano</label>
              <input
                type="number"
                className="input-base"
                value={ano}
                onChange={e => setAno(Number(e.target.value))}
                min={1900}
                max={new Date().getFullYear()}
              />
            </div>
          </div>

          <div>
            <label className="label">Gravadora</label>
            <input
              className="input-base"
              value={gravadora}
              onChange={e => setGravadora(e.target.value)}
              placeholder="Ex: Island Records"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Categoria</label>
              <select
                className="input-base"
                value={categoria}
                onChange={e => setCategoria(e.target.value as DiscoCat)}
              >
                <option value='12"'>12"</option>
                <option value='10"'>10"</option>
                <option value='7"'>7"</option>
              </select>
            </div>
            <div>
              <label className="label">Origem</label>
              <select
                className="input-base"
                value={origem}
                onChange={e => setOrigem(e.target.value as DiscoOrigem)}
              >
                <option value="importado">Importado</option>
                <option value="nacional">Nacional</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Status</label>
            <div className="flex gap-2">
              {(['rascunho', 'publicado'] as DiscoStatus[]).map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={clsx(
                    'px-4 py-2 text-xs tracking-widest uppercase border transition-colors flex-1',
                    status === s
                      ? s === 'publicado'
                        ? 'bg-success border-success text-white'
                        : 'bg-warning border-warning text-black'
                      : 'bg-transparent border-border text-muted hover:text-white hover:border-light-muted'
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Images */}
      <div className="mt-8 border-t border-border pt-8">
        <h2 className="text-xs tracking-widest uppercase text-muted mb-4">Imagens</h2>
        <ImageUploader
          discoId={discoId}
          images={imagens}
          onChange={setImagens}
        />
        {!discoId && (
          <p className="text-xs text-muted mt-2">
            * Salve o disco primeiro para habilitar o upload de imagens.
          </p>
        )}
      </div>

      {/* Actions */}
      {error && <p className="text-danger text-sm mt-6">{error}</p>}

      <div className="flex items-center gap-4 mt-8 pt-6 border-t border-border">
        <button
          type="button"
          onClick={() => handleSave()}
          disabled={saving}
          className="btn-secondary"
        >
          {saving ? 'Salvando…' : 'Salvar rascunho'}
        </button>

        <button
          type="button"
          onClick={() => handleSave(true)}
          disabled={saving}
          className="btn-primary"
        >
          {saving ? 'Publicando…' : 'Publicar'}
        </button>

        {disco?.id && (
          <a
            href={`/discos/${disco.id}/preview`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-xs text-muted hover:text-white transition-colors uppercase tracking-wider"
          >
            Visualizar preview ↗
          </a>
        )}

        <button
          type="button"
          onClick={() => router.push('/discos')}
          className="text-xs text-muted hover:text-white transition-colors uppercase tracking-wider"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
