import DiscoForm from '@/components/disco/DiscoForm';

export default function NovoDiscoPage() {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display font-black text-3xl tracking-tight">Novo Disco</h1>
        <p className="text-muted text-sm mt-1">Preencha os campos e publique quando estiver pronto.</p>
      </div>
      <DiscoForm mode="create" />
    </div>
  );
}
