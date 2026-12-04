'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDays,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FilePlus2,
  Link2,
  NotebookPen,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';

type Entry = {
  id: string;
  date: string;
  title: string;
  body: string;
  link: string;
  updatedAt: number;
};
type Mode = 'note' | 'calender';
const DB_NAME = 'webcraftr-workspace';
const STORE_NAME = 'daily-entries';
const openDatabase = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME))
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
const allEntries = async () => {
  const db = await openDatabase();
  return new Promise<Entry[]>((resolve, reject) => {
    const request = db
      .transaction(STORE_NAME, 'readonly')
      .objectStore(STORE_NAME)
      .getAll();
    request.onsuccess = () => resolve(request.result as Entry[]);
    request.onerror = () => reject(request.error);
  });
};
const putEntry = async (entry: Entry) => {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const request = db
      .transaction(STORE_NAME, 'readwrite')
      .objectStore(STORE_NAME)
      .put(entry);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};
const deleteEntry = async (id: string) => {
  const db = await openDatabase();
  return new Promise<void>((resolve, reject) => {
    const request = db
      .transaction(STORE_NAME, 'readwrite')
      .objectStore(STORE_NAME)
      .delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};
const todayKey = () => format(new Date(), 'yyyy-MM-dd');
const makeEntry = (date: string): Entry => ({
  id: crypto.randomUUID(),
  date,
  title: '',
  body: '',
  link: '',
  updatedAt: Date.now(),
});

export function ProductivityWorkspace({ mode }: { mode: Mode }) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [month, setMonth] = useState(new Date());
  const [activeId, setActiveId] = useState('');
  const [search, setSearch] = useState('');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const refresh = useCallback(async () => {
    try {
      setEntries(
        (await allEntries()).sort((a, b) => b.updatedAt - a.updatedAt),
      );
      setReady(true);
      setError('');
    } catch {
      setError(
        'Your browser could not open local storage. Try a modern browser with site storage enabled.',
      );
      setReady(true);
    }
  }, []);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  const selected = entries.find(
    (entry) => entry.id === activeId && entry.date === selectedDate,
  );
  const datedEntries = entries.filter((entry) => entry.date === selectedDate);
  const filtered = entries.filter((entry) =>
    `${entry.title} ${entry.body} ${entry.link}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const days = useMemo(() => {
    const first = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const last = endOfMonth(month);
    const count =
      Math.ceil((last.getTime() - first.getTime() + 1) / 86400000 / 7) * 7;
    return Array.from({ length: count }, (_, i) => addDays(first, i));
  }, [month]);
  async function save(entry: Entry) {
    try {
      const next = { ...entry, updatedAt: Date.now() };
      await putEntry(next);
      setActiveId(next.id);
      setSaved(true);
      await refresh();
      window.setTimeout(() => setSaved(false), 1800);
    } catch {
      setError(
        'Could not save this entry. Check that browser storage is available and try again.',
      );
    }
  }
  async function remove(entry: Entry) {
    if (!window.confirm('Delete this entry from this browser?')) return;
    try {
      await deleteEntry(entry.id);
      if (activeId === entry.id) setActiveId('');
      await refresh();
    } catch {
      setError('Could not delete this entry. Please try again.');
    }
  }
  function startNew() {
    const entry = makeEntry(selectedDate);
    setActiveId(entry.id);
    void save(entry);
  }
  function chooseDate(date: string) {
    setSelectedDate(date);
    setActiveId('');
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="bg-card relative overflow-hidden rounded-[2rem] border p-6 sm:p-8">
        <div className="bg-primary/10 pointer-events-none absolute -top-28 -right-12 size-72 rounded-full blur-3xl" />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-primary flex items-center gap-2 text-sm">
              <Sparkles className="size-4" />
              Your private workbench
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
              {mode === 'note' ? 'Notes' : 'Calendar'}
            </h1>
            <p className="text-muted-foreground mt-2 max-w-xl text-sm leading-6">
              {mode === 'note'
                ? 'Capture the small things that keep your day moving. Entries stay on this device.'
                : 'Give every idea a day. Save notes, links, plans, and reminders to your local calendar.'}
            </p>
          </div>
          <div className="bg-background text-muted-foreground flex items-center gap-2 rounded-xl border px-3 py-2 text-xs">
            <span className="size-2 rounded-full bg-emerald-500" />
            Stored on this device
          </div>
        </div>
      </header>
      {error && (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive rounded-xl border p-4 text-sm"
        >
          {error}
        </p>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(360px,.8fr)]">
        <section className="bg-card overflow-hidden rounded-3xl border shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4 sm:p-5">
            <div>
              <h2 className="font-semibold">
                {mode === 'note' ? 'Your notes' : 'Plan by date'}
              </h2>
              <p className="text-muted-foreground mt-1 text-xs">
                {format(
                  new Date(`${selectedDate}T12:00:00`),
                  'EEEE, MMMM d, yyyy',
                )}
              </p>
            </div>
            {mode === 'calender' && (
              <div className="flex items-center gap-2">
                <button
                  aria-label="Previous month"
                  onClick={() =>
                    setMonth(
                      (value) =>
                        new Date(value.getFullYear(), value.getMonth() - 1, 1),
                    )
                  }
                  className="grid size-9 place-items-center rounded-lg border"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <p className="min-w-32 text-center text-sm font-medium">
                  {format(month, 'MMMM yyyy')}
                </p>
                <button
                  aria-label="Next month"
                  onClick={() =>
                    setMonth(
                      (value) =>
                        new Date(value.getFullYear(), value.getMonth() + 1, 1),
                    )
                  }
                  className="grid size-9 place-items-center rounded-lg border"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>
          {mode === 'calender' ? (
            <div className="p-3 sm:p-5">
              <div className="text-muted-foreground grid grid-cols-7 text-center text-[11px] font-medium tracking-wide uppercase">
                {'Sun Mon Tue Wed Thu Fri Sat'.split(' ').map((day) => (
                  <div key={day} className="py-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {days.map((day) => {
                  const key = format(day, 'yyyy-MM-dd');
                  const count = entries.filter(
                    (entry) => entry.date === key,
                  ).length;
                  return (
                    <button
                      key={key}
                      onClick={() => chooseDate(key)}
                      className={`relative flex min-h-14 flex-col items-center rounded-xl p-2 text-sm transition sm:min-h-[76px] ${!isSameMonth(day, month) ? 'text-muted-foreground/40' : 'hover:bg-muted'} ${key === selectedDate ? 'bg-primary text-primary-foreground hover:bg-primary' : ''}`}
                    >
                      <span
                        className={
                          isSameDay(day, new Date()) && key !== selectedDate
                            ? 'bg-primary/10 text-primary grid size-7 place-items-center rounded-full'
                            : 'grid size-7 place-items-center'
                        }
                      >
                        {format(day, 'd')}
                      </span>
                      {count > 0 && (
                        <span
                          className={`mt-1 rounded-full px-1.5 text-[10px] ${key === selectedDate ? 'bg-white/20' : 'bg-primary/10 text-primary'}`}
                        >
                          {count} {count === 1 ? 'item' : 'items'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-4">
                <button
                  onClick={() => {
                    const today = todayKey();
                    chooseDate(today);
                    setMonth(new Date());
                  }}
                  className="rounded-lg border px-3 py-2 text-xs"
                >
                  Today
                </button>
                <span className="text-muted-foreground text-xs">
                  {entries.length} saved{' '}
                  {entries.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-5">
              <label className="relative block">
                <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find a note, link, or idea…"
                  className="bg-background h-10 w-full rounded-xl border pr-3 pl-9 text-sm"
                />
              </label>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                {Array.from(new Set(filtered.map((entry) => entry.date)))
                  .sort((a, b) => b.localeCompare(a))
                  .map((date) => (
                    <button
                      key={date}
                      onClick={() => chooseDate(date)}
                      className={`shrink-0 rounded-xl border px-3 py-2 text-xs ${selectedDate === date ? 'border-primary bg-primary/5 text-primary' : ''}`}
                    >
                      {format(new Date(`${date}T12:00:00`), 'MMM d, yyyy')}
                    </button>
                  ))}
                {!filtered.length && (
                  <p className="text-muted-foreground py-3 text-sm">
                    {search
                      ? 'No entries match that search.'
                      : 'Your notes will appear here.'}
                  </p>
                )}
              </div>
              <div className="mt-3 divide-y rounded-2xl border">
                {filtered
                  .filter((entry) => entry.date === selectedDate)
                  .map((entry) => (
                    <button
                      key={entry.id}
                      onClick={() => setActiveId(entry.id)}
                      className={`hover:bg-muted/40 block w-full p-4 text-left ${entry.id === activeId ? 'bg-primary/5' : ''}`}
                    >
                      <p className="truncate text-sm font-medium">
                        {entry.title || 'Untitled note'}
                      </p>
                      <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">
                        {entry.body || entry.link || 'No details yet'}
                      </p>
                    </button>
                  ))}
                {!datedEntries.length && (
                  <p className="text-muted-foreground p-5 text-sm">
                    Nothing saved for this day yet. Start with a fresh entry.
                  </p>
                )}
              </div>
              <button
                onClick={startNew}
                className="bg-primary text-primary-foreground mt-4 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium"
              >
                <FilePlus2 className="size-4" />
                New entry
              </button>
            </div>
          )}
        </section>
        <section className="bg-card rounded-3xl border p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="bg-primary/10 text-primary grid size-10 place-items-center rounded-xl">
                {mode === 'note' ? (
                  <NotebookPen className="size-5" />
                ) : (
                  <CalendarDays className="size-5" />
                )}
              </span>
              <div>
                <h2 className="font-semibold">
                  {selected ? 'Edit entry' : 'Daily entry'}
                </h2>
                <p className="text-muted-foreground text-xs">
                  {format(new Date(`${selectedDate}T12:00:00`), 'MMM d, yyyy')}
                </p>
              </div>
            </div>
            {selected && (
              <button
                onClick={() => void remove(selected)}
                className="text-destructive hover:bg-destructive/10 grid size-9 place-items-center rounded-lg"
                aria-label="Delete entry"
              >
                <Trash2 className="size-4" />
              </button>
            )}
          </div>
          {ready ? (
            <EntryEditor
              key={`${selected?.id || 'new'}-${selectedDate}`}
              entry={selected || makeEntry(selectedDate)}
              onSave={save}
              saved={saved}
              onCreate={startNew}
            />
          ) : (
            <div className="bg-muted mt-5 h-64 animate-pulse rounded-2xl" />
          )}
        </section>
      </div>
      <footer className="bg-muted/30 text-muted-foreground flex flex-col gap-2 rounded-2xl border p-4 text-xs leading-5 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Notes and calendar entries are saved in this browser using IndexedDB.
          They are not synced to other devices.
        </p>
        {mode === 'note' && (
          <a
            href="/dashboard/calender"
            className="text-primary inline-flex items-center gap-1"
          >
            Open calendar <ArrowRight className="size-3.5" />
          </a>
        )}
        {mode === 'calender' && (
          <a
            href="/dashboard/note"
            className="text-primary inline-flex items-center gap-1"
          >
            <ArrowLeft className="size-3.5" />
            Open notes
          </a>
        )}
      </footer>
    </main>
  );
}

function EntryEditor({
  entry,
  onSave,
  saved,
  onCreate,
}: {
  entry: Entry;
  onSave: (entry: Entry) => Promise<void>;
  saved: boolean;
  onCreate: () => void;
}) {
  const [draft, setDraft] = useState(entry);
  useEffect(() => setDraft(entry), [entry]);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void onSave(draft);
      }}
      className="mt-5 space-y-4"
    >
      <label className="block space-y-1.5 text-sm font-medium">
        Title
        <input
          maxLength={140}
          value={draft.title}
          onChange={(e) =>
            setDraft((current) => ({ ...current, title: e.target.value }))
          }
          placeholder="A thought worth keeping"
          className="bg-background h-11 w-full rounded-xl border px-3 font-normal"
        />
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        <span className="flex items-center gap-2">
          <NotebookPen className="text-muted-foreground size-4" />
          Your note
        </span>
        <textarea
          maxLength={20000}
          rows={11}
          value={draft.body}
          onChange={(e) =>
            setDraft((current) => ({ ...current, body: e.target.value }))
          }
          placeholder="Write a to-do, meeting notes, a useful snippet, or whatever you need to remember…"
          className="bg-background w-full resize-y rounded-xl border px-3 py-3 text-sm leading-6 font-normal"
        />
      </label>
      <label className="block space-y-1.5 text-sm font-medium">
        <span className="flex items-center gap-2">
          <Link2 className="text-muted-foreground size-4" />
          Link{' '}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </span>
        <input
          type="url"
          value={draft.link}
          onChange={(e) =>
            setDraft((current) => ({ ...current, link: e.target.value }))
          }
          placeholder="https://…"
          className="bg-background h-11 w-full rounded-xl border px-3 font-normal"
        />
      </label>
      {draft.link && (
        <a
          href={draft.link}
          target="_blank"
          rel="noreferrer"
          className="text-primary inline-flex items-center gap-1.5 text-xs"
        >
          Open saved link <ExternalLink className="size-3.5" />
        </a>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <button
          type="button"
          onClick={() => void onSave(draft).then(onCreate)}
          className="h-10 rounded-xl border px-3 text-sm"
        >
          Add another
        </button>
        <button className="bg-primary text-primary-foreground inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium">
          <Check className="size-4" />
          {saved ? 'Saved' : 'Save entry'}
        </button>
      </div>
    </form>
  );
}
