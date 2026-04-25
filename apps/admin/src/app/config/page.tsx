'use client';

import { useState, useEffect } from 'react';
import { SiteConfig } from '@rasta/shared';

const DEFAULT: SiteConfig = {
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

export default function ConfigPage() {
  const [config, setConfig] = useState<SiteConfig>(DEFAULT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/config')
      .then(r => r.json())
      .then(d => { setConfig({ ...DEFAULT, ...d }); setLoading(false); });
  }, []);

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    await fetch('/api/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function set(path: string, value: string) {
    setConfig(prev => {
      const keys = path.split('.');
      const next = { ...prev } as any;
      let cur = next;
      for (let i = 0; i < keys.length - 1; i++) {
        cur[keys[i]] = { ...cur[keys[i]] };
        cur = cur[keys[i]];
      }
      cur[keys[keys.length - 1]] = value;
      return next;
    });
  }

  if (loading) return <div className="p-8 text-muted text-sm">Carregando…</div>;

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="font-display font-black text-3xl tracking-tight">Configurações</h1>
        <p className="text-muted text-sm mt-1">Parâmetros gerais do site</p>
      </div>

      <div className="space-y-8">
        {/* WhatsApp */}
        <section className="card p-6 space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-muted">WhatsApp</h2>
          <div>
            <label className="label">URL de destino do CTA</label>
            <input
              className="input-base font-mono text-xs"
              value={config.whatsappUrl}
              onChange={e => set('whatsappUrl', e.target.value)}
              placeholder="https://wa.me/55..."
            />
            <p className="text-xs text-muted mt-1">
              Usado em todos os botões "Compro seu Vinil" do site.
            </p>
          </div>
        </section>

        {/* GA4 */}
        <section className="card p-6 space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-muted">Google Analytics 4</h2>
          <div>
            <label className="label">ID de Medição</label>
            <input
              className="input-base font-mono"
              value={config.gaTag}
              onChange={e => set('gaTag', e.target.value)}
              placeholder="G-XXXXXXXXXX"
            />
            <p className="text-xs text-muted mt-1">
              Deixe vazio para desativar o GA4.
            </p>
          </div>
        </section>

        {/* Título principal */}
        <section className="card p-6 space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-muted">Título Principal (H1)</h2>
          <div>
            <label className="label">🇧🇷 PT-BR</label>
            <input className="input-base" value={config.tituloPrincipal.pt}
              onChange={e => set('tituloPrincipal.pt', e.target.value)} />
          </div>
          <div>
            <label className="label">🇺🇸 EN</label>
            <input className="input-base" value={config.tituloPrincipal.en}
              onChange={e => set('tituloPrincipal.en', e.target.value)} />
          </div>
        </section>

        {/* Subtítulo */}
        <section className="card p-6 space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-muted">Subtítulo / Chamada</h2>
          <div>
            <label className="label">🇧🇷 PT-BR</label>
            <textarea className="input-base resize-none" rows={2}
              value={config.subtituloPrincipal.pt}
              onChange={e => set('subtituloPrincipal.pt', e.target.value)} />
          </div>
          <div>
            <label className="label">🇺🇸 EN</label>
            <textarea className="input-base resize-none" rows={2}
              value={config.subtituloPrincipal.en}
              onChange={e => set('subtituloPrincipal.en', e.target.value)} />
          </div>
        </section>

        {/* CTA label */}
        <section className="card p-6 space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-muted">Label do CTA</h2>
          <div>
            <label className="label">🇧🇷 PT-BR</label>
            <input className="input-base" value={config.ctaLabel.pt}
              onChange={e => set('ctaLabel.pt', e.target.value)} />
          </div>
          <div>
            <label className="label">🇺🇸 EN</label>
            <input className="input-base" value={config.ctaLabel.en}
              onChange={e => set('ctaLabel.en', e.target.value)} />
          </div>
        </section>
      </div>

      {/* Save */}
      <div className="flex items-center gap-4 mt-8 pt-6 border-t border-border">
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'Salvando…' : 'Salvar configurações'}
        </button>
        {saved && <span className="text-success text-sm">✓ Salvo com sucesso</span>}
      </div>
    </div>
  );
}
