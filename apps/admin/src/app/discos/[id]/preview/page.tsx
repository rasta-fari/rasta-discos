import { adminDb } from '@/lib/firebase-admin';
import { COLLECTIONS, Disco } from '@rasta/shared';
import { notFound } from 'next/navigation';
import Link from 'next/link';

async function getDisco(id: string): Promise<Disco | null> {
  const doc = await adminDb.collection(COLLECTIONS.DISCOS).doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Disco;
}

export default async function PreviewPage({ params }: { params: { id: string } }) {
  const disco = await getDisco(params.id);
  if (!disco) notFound();

  const thumb = disco.imagens.find(i => i.isPadrao) ?? disco.imagens[0];
  const d = disco.pt;

  return (
    <>
      {/* Preview banner */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-warning text-black text-xs font-bold tracking-widest uppercase text-center py-2 flex items-center justify-center gap-4">
        <span>Modo Preview — {disco.status === 'publicado' ? 'publicado' : 'não publicado'}</span>
        <Link
          href={`/discos/${disco.id}/editar`}
          className="underline hover:no-underline"
        >
          Editar
        </Link>
      </div>

      {/* Public site layout simulation */}
      <div className="min-h-screen bg-black text-white pt-10" style={{ fontFamily: 'DM Sans, sans-serif' }}>
        {/* Fake header */}
        <header className="sticky top-10 z-40 bg-black border-b border-[#333] px-8 h-[60px] flex items-center justify-between">
          <span className="font-black text-lg" style={{ fontFamily: 'Epilogue, sans-serif' }}>
            rasta<span className="text-[#666] font-light">.com.br</span>
          </span>
        </header>

        <div className="max-w-5xl mx-auto px-8 py-16">
          {/* Back */}
          <Link
            href={`/discos/${disco.id}/editar`}
            className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-[#666] hover:text-white transition-colors mb-10"
          >
            ← Voltar ao CMS
          </Link>

          <div className="grid grid-cols-2 gap-16">
            {/* Gallery */}
            <div className="space-y-3">
              <div className="aspect-square bg-[#1e1e1e] overflow-hidden">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb.urlMedium} alt={d.album} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#444] text-sm">
                    Sem imagem
                  </div>
                )}
              </div>
              {disco.imagens.length > 1 && (
                <div className="flex gap-2">
                  {disco.imagens.map(img => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={img.id}
                      src={img.urlThumb}
                      alt=""
                      className={`w-16 h-16 object-cover cursor-pointer ${img.isPadrao ? 'border border-white' : 'border border-[#333] opacity-60'}`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div>
              <div className="flex gap-2 mb-6">
                <span className={`text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 border ${disco.origem === 'nacional' ? 'border-[#2A9D2A] text-[#2A9D2A]' : 'border-[#333] text-[#666]'}`}>
                  {disco.origem}
                </span>
                <span className="text-[10px] font-medium tracking-widest uppercase px-2.5 py-1 border border-[#333] text-[#666]">
                  {disco.categoria}
                </span>
              </div>

              <p className="text-xs tracking-widest uppercase text-[#666] mb-2">{d.artista}</p>
              <h1 className="font-black text-4xl tracking-tight leading-tight mb-2" style={{ fontFamily: 'Epilogue, sans-serif' }}>
                {d.h1 || d.album}
              </h1>
              {d.h2 && (
                <h2 className="text-[#888] text-lg font-light mb-8">{d.h2}</h2>
              )}

              <div className="border-t border-[#333] mb-6">
                {[
                  { label: 'SKU',       value: disco.sku        },
                  { label: 'Gravadora', value: disco.gravadora  },
                  { label: 'Ano',       value: disco.ano        },
                  { label: 'Formato',   value: disco.categoria  },
                ].map(row => (
                  <div key={row.label} className="flex justify-between py-3 border-b border-[#333]">
                    <span className="text-[11px] tracking-widest uppercase text-[#666]">{row.label}</span>
                    <span className="text-sm text-[#ebebeb]">{row.value || '—'}</span>
                  </div>
                ))}
              </div>

              {d.descricao && (
                <p className="text-sm text-[#888] leading-relaxed">{d.descricao}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
