import { adminDb } from '@/lib/firebase-admin';
import { COLLECTIONS, Disco } from '@rasta/shared';
import { notFound } from 'next/navigation';
import DiscoForm from '@/components/disco/DiscoForm';
import Link from 'next/link';

async function getDisco(id: string): Promise<Disco | null> {
  const doc = await adminDb.collection(COLLECTIONS.DISCOS).doc(id).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() } as Disco;
}

export default async function EditarDiscoPage({ params }: { params: { id: string } }) {
  const disco = await getDisco(params.id);
  if (!disco) notFound();

  return (
    <div className="p-8">
      <div className="flex items-start justify-between mb-8">
        <div>
          <p className="text-xs text-muted tracking-widest uppercase mb-1">
            <Link href="/discos" className="hover:text-white transition-colors">Discos</Link>
            {' / '}Editar
          </p>
          <h1 className="font-display font-black text-3xl tracking-tight">
            {disco.pt.album || 'Sem título'}
          </h1>
          <p className="text-muted text-sm mt-1">{disco.pt.artista}</p>
        </div>
        <span className={`badge text-xs ${disco.status === 'publicado' ? 'badge-success' : 'badge-warning'}`}>
          {disco.status}
        </span>
      </div>

      <DiscoForm disco={disco} mode="edit" />
    </div>
  );
}
