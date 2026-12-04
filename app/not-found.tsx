import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  House,
  Layers3,
  MapPin,
  Sparkles,
} from 'lucide-react';

const destinations = [
  {
    href: '/',
    label: 'Back to home',
    description: 'Start fresh from the homepage.',
    icon: House,
  },
  {
    href: '/templates',
    label: 'Browse templates',
    description: 'Find a design for your next idea.',
    icon: Layers3,
  },
];

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[calc(100vh-150px)] items-center overflow-hidden bg-white">
      <div
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -top-40 -right-36 h-[480px] w-[480px] rounded-full bg-indigo-100/70 blur-[120px]" />
        <div className="absolute -bottom-48 -left-36 h-[460px] w-[460px] rounded-full bg-blue-100/60 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'linear-gradient(to bottom, black, transparent 90%)',
          }}
        />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.95fr] lg:gap-16 lg:px-10 lg:py-24">
        <div className="mx-auto w-full max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur sm:text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
              <Sparkles size={13} />
            </span>
            A little off the map
          </div>

          <p className="bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 bg-clip-text text-[clamp(5rem,16vw,9rem)] leading-[0.85] font-black tracking-[-0.08em] text-transparent">
            404
          </p>
          <h1 className="mt-6 text-3xl leading-tight font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
            This page took a wrong turn.
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
            The link may be outdated, or this page may have moved. Let’s get you
            back to something worth building.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-600/25"
            >
              Take me home
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/templates"
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:bg-indigo-50/50"
            >
              Explore templates
              <ArrowUpRight
                size={16}
                className="text-indigo-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>

          <div className="mt-10 border-t border-slate-200/80 pt-6">
            <p className="mb-3 text-xs font-bold tracking-[0.16em] text-slate-400 uppercase">
              A few good places to go
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {destinations.map(({ href, label, description, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-white/80"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100">
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-800">
                      {label}
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                      {description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div
          className="relative mx-auto w-full max-w-[560px]"
          aria-hidden="true"
        >
          <div className="absolute top-1/2 left-1/2 -z-10 h-[75%] w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-200/50 blur-[90px]" />
          <div className="absolute top-10 -left-2 z-10 hidden rounded-2xl border border-white bg-white p-4 shadow-xl shadow-slate-900/10 sm:block lg:-left-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Compass size={20} />
              </span>
              <span>
                <span className="block text-xs font-bold text-slate-900">
                  Finding your way
                </span>
                <span className="mt-0.5 block text-[10px] text-slate-500">
                  New paths, same big ideas
                </span>
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_30px_100px_-30px_rgba(30,41,59,0.25)] sm:rounded-3xl">
            <div className="flex h-12 items-center justify-between border-b border-slate-100 bg-slate-50/90 px-4 sm:h-14 sm:px-6">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="flex h-7 w-[58%] items-center justify-center rounded-md border border-slate-200 bg-white text-[9px] font-medium text-slate-400 sm:h-8 sm:text-xs">
                webcraftr.com / lost-page
              </div>
              <Compass size={16} className="text-indigo-500" />
            </div>

            <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden bg-[#F7F8FC] p-6 sm:min-h-[390px] sm:p-10">
              <div
                className="absolute inset-0 opacity-50"
                style={{
                  backgroundImage:
                    'radial-gradient(#c7d2fe 1px, transparent 1px)',
                  backgroundSize: '22px 22px',
                }}
              />
              <div className="absolute top-[16%] left-[12%] h-24 w-24 rounded-full border border-indigo-200/70 sm:h-40 sm:w-40" />
              <div className="absolute right-[8%] bottom-[12%] h-32 w-32 rounded-full border border-blue-200/70 sm:h-52 sm:w-52" />

              <svg
                viewBox="0 0 440 270"
                fill="none"
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="xMidYMid meet"
              >
                <path
                  d="M58 206C104 206 92 91 170 110C232 125 216 215 284 183C342 156 331 67 390 68"
                  stroke="#A5B4FC"
                  strokeWidth="3"
                  strokeDasharray="8 9"
                  strokeLinecap="round"
                />
                <circle
                  cx="58"
                  cy="206"
                  r="8"
                  fill="white"
                  stroke="#6366F1"
                  strokeWidth="4"
                />
                <circle
                  cx="390"
                  cy="68"
                  r="8"
                  fill="white"
                  stroke="#6366F1"
                  strokeWidth="4"
                />
              </svg>

              <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-[2rem] border border-white bg-white/90 shadow-[0_20px_60px_-20px_rgba(79,70,229,0.35)] backdrop-blur sm:h-56 sm:w-56 sm:rounded-[2.5rem]">
                <div className="absolute -top-4 -right-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-600/25 sm:-top-5 sm:-right-5 sm:h-14 sm:w-14">
                  <MapPin size={23} />
                </div>
                <Compass size={30} className="mb-2 text-indigo-500" />
                <span className="bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-5xl font-black tracking-tighter text-transparent sm:text-6xl">
                  404
                </span>
                <span className="mt-2 rounded-full bg-indigo-50 px-3 py-1 text-[9px] font-bold tracking-[0.18em] text-indigo-600 uppercase sm:text-[10px]">
                  Page not found
                </span>
              </div>

              <div className="absolute bottom-5 left-5 rounded-xl border border-white bg-white/90 px-3 py-2 shadow-lg backdrop-blur sm:bottom-8 sm:left-8">
                <span className="flex items-center gap-2 text-[10px] font-semibold text-slate-600 sm:text-xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Your next stop is just ahead
                </span>
              </div>
            </div>
          </div>
          <div className="absolute -right-2 -bottom-5 hidden rotate-3 rounded-2xl border border-white bg-white p-4 shadow-xl shadow-slate-900/10 sm:block lg:-right-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Layers3 size={20} />
              </span>
              <span>
                <span className="block text-xs font-bold text-slate-900">
                  Ready-made designs
                </span>
                <span className="mt-0.5 block text-[10px] text-slate-500">
                  A better direction starts here
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
