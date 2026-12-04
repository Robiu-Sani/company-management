'use client';

import { ChangeEvent, DragEvent, useRef, useState } from 'react';
import { ImagePlus, LoaderCircle, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';

type SingleProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiple?: false;
};
type MultipleProps = {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  multiple: true;
};
type Props = SingleProps | MultipleProps;

export function ImageUploadDropzone(props: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const current = Array.isArray(props.value) ? props.value : props.value ? [props.value] : [];

  async function upload(files: FileList | File[]) {
    const selected = Array.from(files).filter((file) => file.type.startsWith('image/'));
    if (!selected.length) {
      toast.error('Choose an image file.');
      return;
    }
    if (!props.multiple && selected.length > 1) selected.splice(1);

    setUploading(true);
    try {
      const uploaded = await Promise.all(selected.map(async (file) => {
        const body = new FormData();
        body.set('file', file);
        const response = await fetch('/api/upload', { method: 'POST', body });
        const result = await response.json();
        if (!response.ok || !result.success)
          throw new Error(result.message || `Could not upload ${file.name}.`);
        return result.data.url as string;
      }));
      if (props.multiple) props.onChange([...current, ...uploaded]);
      else props.onChange(uploaded[0] || '');
      toast.success(uploaded.length === 1 ? 'Image uploaded' : `${uploaded.length} images uploaded`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  function onInput(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files?.length) void upload(event.target.files);
  }
  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files.length) void upload(event.dataTransfer.files);
  }
  function remove(index: number) {
    const next = current.filter((_, itemIndex) => itemIndex !== index);
    if (props.multiple) props.onChange(next);
    else props.onChange('');
  }

  return (
    <div className="min-w-0 space-y-2">
      <p className="text-sm font-medium">{props.label}</p>
      <div
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false); }}
        onDrop={onDrop}
        className={`rounded-2xl border-2 border-dashed p-3 transition ${dragging ? 'border-primary bg-primary/5' : 'border-border bg-muted/20'}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple={props.multiple}
          onChange={onInput}
          className="sr-only"
          aria-label={`Upload ${props.label.toLowerCase()}`}
        />
        {current.length ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {current.map((url, index) => (
              <div key={`${url}-${index}`} className="relative overflow-hidden rounded-xl border bg-background">
                <img src={url} alt={`${props.label} preview ${index + 1}`} className="h-36 w-full object-cover" />
                <button type="button" onClick={() => remove(index)} aria-label={`Remove ${props.label} image ${index + 1}`} className="absolute top-2 right-2 grid size-8 place-items-center rounded-lg bg-white/95 text-slate-700 shadow hover:text-red-600">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
            {(props.multiple || current.length === 0) && (
              <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="flex min-h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-muted-foreground hover:bg-muted/50 disabled:opacity-60">
                {uploading ? <LoaderCircle className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
                Add image
              </button>
            )}
          </div>
        ) : (
          <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="flex min-h-32 w-full flex-col items-center justify-center gap-2 rounded-xl px-3 text-center text-sm text-muted-foreground transition hover:bg-background/70 disabled:opacity-60">
            {uploading ? <LoaderCircle className="text-primary size-6 animate-spin" /> : <Upload className="text-primary size-6" />}
            <span className="font-semibold text-foreground">{uploading ? 'Uploading…' : 'Drop images here or browse'}</span>
            <span className="text-xs">JPEG, PNG, WEBP, or AVIF · up to 5 MB each</span>
          </button>
        )}
        {current.length > 0 && (
          <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold disabled:opacity-60">
            {uploading ? <LoaderCircle className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            Drop more or browse
          </button>
        )}
      </div>
    </div>
  );
}
