'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { MarkdownPreview } from '@/app/components/markdown-preview';
import { ImageUploadDropzone } from '@/components/image-upload-dropzone';

export default function WriteBlogPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: '', excerpt: '', category: '', featuredImage: '', content: '' });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch('/api/profile/blogs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || 'Could not submit your blog.');
      toast.success(result.message || 'Blog submitted for review.');
      router.push('/profile/written-blogs');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not submit your blog.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6">
        <p className="text-xs font-bold tracking-[.16em] text-indigo-600 uppercase">Share an idea</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Write a blog</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Your submission will be saved as a draft and sent to the admin team for review before publication.</p>
      </div>
      <form onSubmit={submit} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <label className="block text-sm font-semibold">Title<input required maxLength={200} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3 font-normal outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /></label>
        <label className="block text-sm font-semibold">Short summary<textarea required maxLength={500} rows={3} value={form.excerpt} onChange={(event) => setForm({ ...form, excerpt: event.target.value })} className="mt-2 w-full rounded-xl border p-3 font-normal outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /></label>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Category<input required value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-2 h-11 w-full rounded-xl border px-3 font-normal outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /></label>
          <ImageUploadDropzone label="Featured image" value={form.featuredImage} onChange={(featuredImage) => setForm((current) => ({ ...current, featuredImage }))} />
        </div>
        <ImageUploadDropzone label="Add images inside your article" multiple value={[]} onChange={(urls) => setForm((current) => ({ ...current, content: `${current.content}${current.content ? '\n\n' : ''}${urls.map((url) => `![Article image](${url})`).join('\n\n')}` }))} />
        <div className="grid gap-5 xl:grid-cols-2">
          <label className="block text-sm font-semibold">Article in Markdown<textarea required rows={18} value={form.content} onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))} placeholder="# Your article\n\nWrite using Markdown…" className="mt-2 w-full rounded-xl border p-3 font-mono text-sm leading-6 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" /></label>
          <div className="min-h-64 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <p className="mb-3 text-xs font-bold tracking-[.14em] text-indigo-600 uppercase">Live preview</p>
            <MarkdownPreview source={form.content} className="text-slate-800" />
          </div>
        </div>
        <button type="submit" disabled={saving} className="inline-flex h-11 items-center justify-center rounded-xl bg-indigo-600 px-5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60">{saving ? 'Submitting…' : 'Submit for review'}</button>
      </form>
    </section>
  );
}
