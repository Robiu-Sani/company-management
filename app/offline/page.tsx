import Link from 'next/link';
import { ArrowLeft, CloudOff, Wifi } from 'lucide-react';

export default function OfflinePage() {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-150px)] items-center justify-center overflow-hidden bg-white px-5 py-16">
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-40 -right-32 h-96 w-96 rounded-full bg-indigo-100/70 blur-[110px]" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-blue-100/60 blur-[110px]" />
      </div>
      <div className="w-full max-w-lg rounded-3xl border border-slate-200/80 bg-white/90 p-8 text-center shadow-[0_30px_90px_-38px_rgba(30,41,59,0.28)] backdrop-blur sm:p-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <CloudOff size={30} />
        </div>
        <p className="mt-6 text-xs font-bold tracking-[0.18em] text-indigo-600 uppercase">
          Offline mode
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          You’re off the grid.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-slate-600">
          Previously opened public pages may still be available. Reconnect to
          load new pages or use account features.
        </p>
        <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-500">
          <Wifi size={15} />
          Waiting for a connection
        </div>
        <div className="mt-8">
          <Link
            href="/"
            className="group inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
          >
            <ArrowLeft
              size={16}
              className="transition-transform group-hover:-translate-x-1"
            />
            Try the home page
          </Link>
        </div>
      </div>
    </section>
  );
}
