'use client';

import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { toast } from 'sonner';
import {
  removeSavedBlog,
  listSavedBlogs,
  saveBlogLocally,
  type SavedBlog,
} from '@/app/utils/saved-blogs-store';

type SaveableBlog = Omit<SavedBlog, 'savedAt'> & { content?: string };

export function SaveBlogButton({ blog }: { blog: SaveableBlog }) {
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    void listSavedBlogs()
      .then((items) => {
        if (active) setSaved(items.some((item) => item.id === blog.id));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [blog.id]);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      if (saved) {
        await removeSavedBlog(blog.id);
        setSaved(false);
        toast.success('Removed from saved blogs');
      } else {
        await saveBlogLocally(blog);
        setSaved(true);
        toast.success('Saved for later');
      }
    } catch {
      toast.error('Could not update saved blogs');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void toggle()}
      disabled={busy}
      aria-label={saved ? `Remove ${blog.title} from saved blogs` : `Save ${blog.title}`}
      aria-pressed={saved}
      title={saved ? 'Remove from saved blogs' : 'Save blog'}
      className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background/95 text-foreground shadow-sm transition hover:border-primary/40 hover:text-primary disabled:opacity-50"
    >
      {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
    </button>
  );
}
