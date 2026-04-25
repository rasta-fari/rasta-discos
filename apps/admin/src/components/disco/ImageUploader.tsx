'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  horizontalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DiscoImagem } from '@rasta/shared';
import { clsx } from 'clsx';

interface Props {
  discoId: string;
  images: DiscoImagem[];
  onChange: (images: DiscoImagem[]) => void;
}

function SortableImage({
  img,
  onSetDefault,
  onRemove,
}: {
  img: DiscoImagem;
  onSetDefault: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: img.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={clsx(
        'relative group w-28 h-28 shrink-0 border',
        isDragging ? 'opacity-50 border-light-muted' : 'border-border',
        img.isPadrao ? 'border-white' : ''
      )}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute inset-0 cursor-grab active:cursor-grabbing z-10"
      />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={img.urlThumb}
        alt=""
        className="w-full h-full object-cover"
      />

      {/* Default badge */}
      {img.isPadrao && (
        <span className="absolute top-1 left-1 bg-white text-black text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 z-20">
          Capa
        </span>
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity z-20 flex flex-col items-center justify-center gap-1.5">
        {!img.isPadrao && (
          <button
            type="button"
            onClick={onSetDefault}
            className="text-[10px] text-white uppercase tracking-wider hover:text-near-white"
          >
            Definir capa
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          className="text-[10px] text-danger uppercase tracking-wider hover:text-red-400"
        >
          Remover
        </button>
      </div>
    </div>
  );
}

export default function ImageUploader({ discoId, images, onChange }: Props) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const sensors = useSensors(useSensor(PointerSensor));

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (!discoId) {
        setUploadError('Salve o disco antes de fazer upload de imagens.');
        return;
      }
      setUploading(true);
      setUploadError('');

      const newImages: DiscoImagem[] = [];

      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('discoId', discoId);

        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!res.ok) {
          setUploadError('Erro ao fazer upload de uma ou mais imagens.');
          continue;
        }
        const data = await res.json();
        newImages.push({
          ...data,
          ordem: images.length + newImages.length,
          isPadrao: images.length === 0 && newImages.length === 0,
        });
      }

      onChange([...images, ...newImages]);
      setUploading(false);
    },
    [discoId, images, onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp', '.gif'] },
    multiple: true,
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = images.findIndex(i => i.id === active.id);
    const newIndex = images.findIndex(i => i.id === over.id);
    const reordered = arrayMove(images, oldIndex, newIndex).map((img, idx) => ({
      ...img,
      ordem: idx,
    }));
    onChange(reordered);
  }

  function setDefault(id: string) {
    onChange(images.map(img => ({ ...img, isPadrao: img.id === id })));
  }

  function removeImage(id: string) {
    const updated = images
      .filter(img => img.id !== id)
      .map((img, idx) => ({ ...img, ordem: idx }));
    // if removed was default, set first as default
    if (updated.length > 0 && !updated.some(i => i.isPadrao)) {
      updated[0].isPadrao = true;
    }
    onChange(updated);
  }

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={clsx(
          'border-2 border-dashed rounded-sm p-8 text-center cursor-pointer transition-colors',
          isDragActive ? 'border-white bg-dark' : 'border-border hover:border-light-muted'
        )}
      >
        <input {...getInputProps()} />
        {uploading ? (
          <p className="text-muted text-sm">Enviando e processando imagens…</p>
        ) : isDragActive ? (
          <p className="text-white text-sm">Solte as imagens aqui…</p>
        ) : (
          <>
            <p className="text-muted text-sm">
              Arraste imagens aqui ou <span className="text-white underline">clique para selecionar</span>
            </p>
            <p className="text-xs text-muted mt-1">
              JPG, PNG, WebP — convertidas automaticamente para WebP
            </p>
          </>
        )}
      </div>

      {uploadError && <p className="text-danger text-sm">{uploadError}</p>}

      {/* Sortable grid */}
      {images.length > 0 && (
        <div>
          <p className="label mb-2">
            Imagens — arraste para reordenar · clique para opções
          </p>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={images.map(i => i.id)}
              strategy={horizontalListSortingStrategy}
            >
              <div className="flex flex-wrap gap-2">
                {images.map(img => (
                  <SortableImage
                    key={img.id}
                    img={img}
                    onSetDefault={() => setDefault(img.id)}
                    onRemove={() => removeImage(img.id)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>
      )}
    </div>
  );
}
