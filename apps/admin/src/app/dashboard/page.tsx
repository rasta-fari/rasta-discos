import { adminDb } from '@/lib/firebase-admin';
import { COLLECTIONS } from '@rasta/shared';
import Link from 'next/link';

async function getStats() {
  const [discosSnap, catSnap] = await Promise.all([
    adminDb.collection(COLLECTIONS.DISCOS).get(),
    adminDb.collection(COLLECTIONS.CATEGORIAS).get(),
  ]);

  const discos = discosSnap.docs.map(d => d.data());
  return {
    total: discos.length,
    publicados: discos.filter(d => d.status === 'publicado').length,
    rascunhos: discos.filter(d => d.status === 'rascunho').length,
    por12: discos.filter(d => d.categoria === '12"').length,
    por10: discos.filter(d => d.categoria === '10"').length,
    por7: discos.filter(d => d.categoria === '7"').length,
    categorias: catSnap.size,
  };
}

export default async function DashboardPage() {
  const stats = await getStats();

  const statCards = [
    { label: 'Total de Discos', value: stats.total, href: '/discos' },
    { label: 'Publicados',      value: stats.publicados, href: '/discos?status=publicado' },
    { label: 'Rascunhos',       value: stats.rascunhos,  href: '/discos?status=rascunho' },
    { label: '12"',             value: stats.por12,      href: '/discos?cat=12' },
    { label: '10"',             value: stats.por10,      href: '/discos?cat=10' },
    { label: '7"',              value: stats.por7,       href: '/discos?cat=7' },
  ];

  return (
    <div className="p-8 max-w-5xl">
      <div className="mb-8">
        <h1 className="font-display font-black text-3xl tracking-tight">Dashboard</h1>
        <p className="text-muted text-sm mt-1">Visão geral da coleção</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-px bg-border border border-border mb-8">
        {statCards.map(card => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-near-black p-6 hover:bg-dark transition-colors group"
          >
            <div className="font-display font-black text-4xl tracking-tight text-white group-hover:text-near-white">
              {card.value}
            </div>
            <div className="text-xs tracking-widest uppercase text-muted mt-1">
              {card.label}
            </div>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="flex gap-4">
        <Link href="/discos/novo" className="btn-primary">
          + Novo Disco
        </Link>
        <Link href="/config" className="btn-secondary">
          Configurações
        </Link>
      </div>
    </div>
  );
}
