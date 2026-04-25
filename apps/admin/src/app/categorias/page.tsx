'use client';

import { useState, useEffect } from 'react';
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext, useSortable, verticalListSortingStrategy, arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Categoria } from '@rasta/shared';
import { clsx } from 'clsx';

function SortableRow({ cat, onEdit, onDelete, onToggle }: {
  cat: Categoria;
  onEdit: (cat: Categoria) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: cat.id });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={clsx(
        'flex items-center gap-4 px-4 py-3 border-b border-border',
        isDragging ? 'bg-mid opacity-80' : 'bg-near-black hover:bg-dark'
      )}
    >
      {/* Drag handle */}
      <span
        {...attributes}
        {...listeners}
        className="text-muted cursor-grab active:cursor-grabbing text-lg select-none"
      >
        ⠿
      </span>

      <span className="flex-1 text-sm text-white">{cat.nome}</span>
      <span className="text-xs text-muted font-mono">{cat.slug}</span>

      <span className={clsx('badge text-xs', cat.ativa ? 'badge-success' : 'badge-muted')}>
        {cat.ativa ? 'Ativa' : 'Inativa'}
      </span>

      <div className="flex gap-3 ml-2">
        <button onClick={() => onToggle(cat.id)} className="text-xs text-muted hover:text-white transition-colors uppercase tracking-wider">
          {cat.ativa ? 'Desativar' : 'Ativar'}
        </button>
        <button onClick={() => onEdit(cat)} className="text-xs text-muted hover:text-white transition-colors uppercase tracking-wider">
          Editar
        </button>
        <button onClick={() => onDelete(cat.id)} className="text-xs text-danger hover:text-red-400 transition-colors uppercase tracking-wider">
          Remover
        </button>
      </div>
    </div>
  );
}

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Categoria | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [nome, setNome] = useState('');
  const [slug, setSlug] = useState('');

  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    fetch('/api/categorias')
      .then(r => r.json())
      .then(d => { setCategorias(d.categorias ?? []); setLoading(false); });
  }, []);

  function slugify(s: string) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
  }

  async function handleSave() {
    if (!nome.trim()) return;
    const body = { nome, slug: slug || slugify(nome), ativa: true };

    if (editing) {
      await fetch(`/api/categorias`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: [{ id: editing.id, ...body }] }),
      });
      setCategorias(prev => prev.map(c => c.id === editing.id ? { ...c, ...body } : c));
    } else {
      const res = await fetch('/api/categorias', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      setCategorias(prev => [...prev, data]);
    }
    setNome(''); setSlug(''); setEditing(null); setShowForm(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover categoria?')) return;
    await fetch(`/api/categorias`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id, _delete: true }] }),
    });
    setCategorias(prev => prev.filter(c => c.id !== id));
  }

  async function handleToggle(id: string) {
    const cat = categorias.find(c => c.id === id)!;
    await fetch(`/api/categorias`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id, ativa: !cat.ativa }] }),
    });
    setCategorias(prev => prev.map(c => c.id === id ? { ...c, ativa: !c.ativa } : c));
  }

  function handleEdit(cat: Categoria) {
    setEditing(cat); setNome(cat.nome); setSlug(cat.slug); setShowForm(true);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = categorias.findIndex(c => c.id === active.id);
    const newIdx = categorias.findIndex(c => c.id === over.id);
    const reordered = arrayMove(categorias, oldIdx, newIdx).map((c, i) => ({ ...c, ordem: i }));
    setCategorias(reordered);
    await fetch('/api/categorias', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: reordered.map(c => ({ id: c.id, ordem: c.ordem })) }),
    });
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-black text-3xl tracking-tight">Categorias</h1>
          <p className="text-muted text-sm mt-1">Arraste para reordenar</p>
        </div>
        <button onClick={() => { setEditing(null); setNome(''); setSlug(''); setShowForm(true); }} className="btn-primary">
          + Nova Categoria
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="card p-6 mb-6 space-y-4">
          <h2 className="text-xs tracking-widest uppercase text-muted">
            {editing ? 'Editar Categoria' : 'Nova Categoria'}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Nome</label>
              <input
                className="input-base"
                value={nome}
                onChange={e => { setNome(e.target.value); if (!editing) setSlug(slugify(e.target.value)); }}
                placeholder="Ex: Roots Reggae"
              />
            </div>
            <div>
              <label className="label">Slug</label>
              <input
                className="input-base font-mono"
                value={slug}
                onChange={e => setSlug(slugify(e.target.value))}
                placeholder="roots-reggae"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} className="btn-primary">{editing ? 'Salvar' : 'Criar'}</button>
            <button onClick={() => { setShowForm(false); setEditing(null); }} className="btn-secondary">Cancelar</button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <p className="text-muted text-sm">Carregando…</p>
      ) : (
        <div className="border border-border">
          <div className="flex items-center gap-4 px-4 py-2 border-b border-border bg-dark">
            <span className="w-4" />
            <span className="flex-1 text-xs tracking-widest uppercase text-muted">Nome</span>
            <span className="text-xs tracking-widest uppercase text-muted">Slug</span>
            <span className="text-xs tracking-widest uppercase text-muted w-16 text-center">Status</span>
            <span className="w-40" />
          </div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={categorias.map(c => c.id)} strategy={verticalListSortingStrategy}>
              {categorias.map(cat => (
                <SortableRow key={cat.id} cat={cat} onEdit={handleEdit} onDelete={handleDelete} onToggle={handleToggle} />
              ))}
            </SortableContext>
          </DndContext>
          {categorias.length === 0 && (
            <div className="px-4 py-10 text-center text-muted text-sm">Nenhuma categoria cadastrada.</div>
          )}
        </div>
      )}
    </div>
  );
}
