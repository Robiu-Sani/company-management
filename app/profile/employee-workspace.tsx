'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { BriefcaseBusiness, Clock3, Pause, Play, Square } from 'lucide-react';
import { toast } from 'sonner';

type Work = {
  _id: string;
  title: string;
  description?: string;
  project?: string;
  status: string;
  durationMinutes: number;
  estimatedMinutes?: number;
  targetDate?: string;
};
type Presence = { availability?: string; statusMessage?: string };
const minutes = (value = 0) => `${Math.floor(value / 60)}h ${value % 60}m`;

export function EmployeeWorkspace() {
  const [works, setWorks] = useState<Work[]>([]);
  const [presence, setPresence] = useState<Presence>({});
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [estimate, setEstimate] = useState<Record<string, string>>({});
  const active = works.find((work) =>
    ['in-progress', 'on-break'].includes(work.status),
  );

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/employee-work?view=my-work', {
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not load your work');
      setWorks(result.data?.work || []);
      setPresence(result.data?.presence || {});
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not load work',
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  async function perform(path: string, body: unknown) {
    try {
      const response =
        path === '/api/employee-work'
          ? await fetch(path, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            })
          : await fetch(path, {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || 'Could not update work');
      toast.success(result.message || 'Work updated');
      await load();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not update work',
      );
    }
  }
  async function begin(event: FormEvent) {
    event.preventDefault();
    if (title.trim().length < 2) return;
    await perform('/api/employee-work', {
      action: 'start_work',
      title,
      description,
    });
    setTitle('');
    setDescription('');
  }
  async function setAvailability(availability: string) {
    await perform('/api/employee-work', {
      action: 'availability',
      availability,
      statusMessage,
    });
  }

  return (
    <section className="mt-6 rounded-3xl border border-slate-200/80 bg-white/95 p-5 shadow-sm sm:p-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
            <BriefcaseBusiness className="size-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">My work</h2>
            <p className="mt-1 text-sm text-slate-500">
              Accept assignments, track focused work time, and update
              availability.
            </p>
          </div>
        </div>
        <select
          disabled={Boolean(active)}
          value={presence.availability || 'available'}
          onChange={(e) => void setAvailability(e.target.value)}
          className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm disabled:opacity-50"
        >
          <option value="available">Available</option>
          <option value="on-break">On break</option>
          <option value="offline">Offline</option>
        </select>
      </div>
      <div className="mt-5 flex flex-col gap-2 sm:flex-row">
        <input
          disabled={Boolean(active)}
          value={statusMessage}
          onChange={(e) => setStatusMessage(e.target.value)}
          placeholder="What are you working on? (optional status note)"
          className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-sm disabled:opacity-50"
        />
        <button
          disabled={Boolean(active)}
          onClick={() =>
            void setAvailability(presence.availability || 'available')
          }
          className="h-10 rounded-xl border px-4 text-sm disabled:opacity-50"
        >
          Update status
        </button>
      </div>
      {!active && (
        <form
          onSubmit={begin}
          className="mt-4 grid gap-2 rounded-2xl bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto]"
        >
          <input
            required
            minLength={2}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Start a task title"
            className="h-10 rounded-xl border bg-white px-3 text-sm"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What are you doing?"
            className="h-10 rounded-xl border bg-white px-3 text-sm"
          />
          <button className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white">
            <Play className="size-4" />
            Start work
          </button>
        </form>
      )}
      {active && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-indigo-50 p-4">
          <div>
            <p className="text-sm font-semibold text-indigo-950">
              {active.title}
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs text-indigo-800">
              <Clock3 className="size-3.5" />
              {active.status === 'on-break' ? 'Paused' : 'Timer running'} ·{' '}
              {minutes(active.durationMinutes)} recorded
            </p>
          </div>
          <div className="flex gap-2">
            {active.status === 'in-progress' ? (
              <button
                onClick={() =>
                  void perform(`/api/employee-work/${active._id}`, {
                    action: 'pause',
                  })
                }
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-indigo-200 bg-white px-3 text-sm"
              >
                <Pause className="size-4" />
                Pause
              </button>
            ) : (
              <button
                onClick={() =>
                  void perform(`/api/employee-work/${active._id}`, {
                    action: 'resume',
                  })
                }
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-indigo-200 bg-white px-3 text-sm"
              >
                <Play className="size-4" />
                Resume
              </button>
            )}
            <button
              onClick={() =>
                void perform(`/api/employee-work/${active._id}`, {
                  action: 'complete',
                })
              }
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-indigo-600 px-3 text-sm text-white"
            >
              <Square className="size-3.5" />
              Complete
            </button>
          </div>
        </div>
      )}
      <div className="mt-5">
        <h3 className="text-sm font-bold text-slate-800">
          Assignments and recent work
        </h3>
        <div className="mt-2 divide-y rounded-2xl border border-slate-200">
          {loading ? (
            <p className="p-5 text-sm text-slate-500">Loading…</p>
          ) : works.length ? (
            works.map((work) => (
              <article
                key={work._id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">
                      {work.title}
                    </p>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                      {work.status.replaceAll('-', ' ')}
                    </span>
                  </div>
                  {work.description && (
                    <p className="mt-1 max-w-2xl text-xs text-slate-500">
                      {work.description}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    {minutes(work.durationMinutes)} recorded
                    {work.estimatedMinutes
                      ? ` · Estimate ${minutes(work.estimatedMinutes)}`
                      : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {work.status === 'assigned' && (
                    <>
                      <input
                        type="number"
                        min={1}
                        max={525600}
                        placeholder="Estimate (minutes)"
                        value={estimate[work._id] || ''}
                        onChange={(e) =>
                          setEstimate((s) => ({
                            ...s,
                            [work._id]: e.target.value,
                          }))
                        }
                        className="h-9 w-36 rounded-lg border px-2 text-sm"
                      />
                      <button
                        onClick={() =>
                          void perform(`/api/employee-work/${work._id}`, {
                            action: 'accept',
                            estimatedMinutes: Number(estimate[work._id]),
                          })
                        }
                        className="h-9 rounded-lg bg-indigo-600 px-3 text-sm text-white"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() =>
                          void perform(`/api/employee-work/${work._id}`, {
                            action: 'decline',
                          })
                        }
                        className="h-9 rounded-lg border px-3 text-sm"
                      >
                        Decline
                      </button>
                    </>
                  )}
                  {work.status === 'accepted' && (
                    <button
                      disabled={Boolean(active)}
                      onClick={() =>
                        void perform(`/api/employee-work/${work._id}`, {
                          action: 'start',
                        })
                      }
                      className="h-9 rounded-lg bg-indigo-600 px-3 text-sm text-white disabled:opacity-50"
                    >
                      Start accepted task
                    </button>
                  )}
                </div>
              </article>
            ))
          ) : (
            <p className="p-5 text-sm text-slate-500">
              No assignments or work yet.
            </p>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">
        Work history is automatically removed after one year.
      </p>
    </section>
  );
}
