import { adminDb } from '@/lib/firebase-admin';
import { COLLECTIONS, Disco } from '@rasta/shared';
import Link from 'next/link';
import DiscosList from '@/components/disco/DiscosList';

async function getDiscos() {
  const snap = await adminDb
    .collection(COLLECTIONS.DISCOS)
    .orderBy('ordem', 'asc')
    .get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() })) as Disco[];
}

export default async function DiscosPage() {
  const discos = await getDiscos();

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-black text-3xl tracking-tight">Discos</h1>
          <p className="text-muted text-sm mt-1">{discos.length} disco{discos.length !== 1 ? 's' : ''} cadastrado{discos.length !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/discos/novo" className="btn-primary">
          + Novo Disco
        </Link>
      </div>

      <DiscosList initialDiscos={discos} />
    </div>
  );
}
