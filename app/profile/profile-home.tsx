'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpenText,
  Bookmark,
  BriefcaseBusiness,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  FileText,
  House,
  MessageCircle,
  NotebookPen,
  PenLine,
  Sun,
  UserRound,
  UsersRound,
  Wind,
} from 'lucide-react';
import useContextData from '@/app/default/custom-hook/useContextData';

type Weather = { temperature: number; code: number };
function weatherLabel(code: number) {
  if (code === 0) return 'Clear sky';
  if (code <= 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';
  if (code <= 48) return 'Foggy';
  if (code <= 67 || (code >= 80 && code <= 82)) return 'Rain';
  if (code <= 77 || code === 85 || code === 86) return 'Snow';
  return 'Thunderstorm';
}
function WeatherIcon({ code }: { code: number }) {
  if (code === 0) return <Sun className="size-6" />;
  if (code <= 2) return <CloudSun className="size-6" />;
  if (code === 3) return <Cloud className="size-6" />;
  if (code <= 48) return <CloudFog className="size-6" />;
  if (code <= 67 || (code >= 80 && code <= 82)) return <CloudRain className="size-6" />;
  if (code <= 77 || code === 85 || code === 86) return <CloudDrizzle className="size-6" />;
  return <CloudLightning className="size-6" />;
}

export function ProfileHome() {
  const { UserData: user } = useContextData();
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const carousel = useRef<HTMLDivElement>(null);
  const isEmployee = Boolean(user?.isEmployee && user?.isEmployeeApproved);

  useEffect(() => {
    const update = () => setNow(new Date());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('https://api.open-meteo.com/v1/forecast?latitude=23.8103&longitude=90.4125&current=temperature_2m,weather_code&timezone=Asia%2FDhaka')
      .then((response) => response.json())
      .then((result) => {
        if (!active || !result.current) return;
        setWeather({ temperature: Math.round(result.current.temperature_2m), code: result.current.weather_code });
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const profileLinks = [
    { label: 'Own profile', description: 'Your account details', href: '/profile/own-profile', icon: UserRound, tint: 'bg-violet-100 text-violet-700' },
    { label: 'Read blogs', description: 'Browse the journal', href: '/profile/read-blogs', icon: BookOpenText, tint: 'bg-sky-100 text-sky-700' },
    { label: 'Saved blogs', description: 'Your reading list', href: '/profile/saved-blogs', icon: Bookmark, tint: 'bg-amber-100 text-amber-700' },
    { label: 'Written blogs', description: 'Track your submissions', href: '/profile/written-blogs', icon: FileText, tint: 'bg-emerald-100 text-emerald-700' },
    { label: 'Write a blog', description: 'Submit a new story', href: '/profile/write-blog', icon: PenLine, tint: 'bg-rose-100 text-rose-700' },
    { label: 'Messages', description: 'Open your inbox', href: '/profile/messages', icon: MessageCircle, tint: 'bg-teal-100 text-teal-700' },
    { label: 'Personal notes', description: 'Private notes on this device', href: '/profile/personal-notes', icon: NotebookPen, tint: 'bg-orange-100 text-orange-700' },
    { label: 'Calendar', description: 'Plan your days', href: '/profile/calendar', icon: CalendarDays, tint: 'bg-indigo-100 text-indigo-700' },
    ...(isEmployee ? [
      { label: 'Work', description: 'Tasks and time reports', href: '/work', icon: BriefcaseBusiness, tint: 'bg-cyan-100 text-cyan-700' },
      { label: 'Lead data', description: 'View and update all leads', href: '/lead-data', icon: UsersRound, tint: 'bg-lime-100 text-lime-700' },
    ] : []),
  ];
  const carouselCards = [
    { title: 'Personal notes', description: 'Keep quick thoughts and useful details close, saved privately in this browser.', href: '/profile/personal-notes', icon: NotebookPen, eyebrow: 'YOUR NOTEBOOK', colors: 'from-violet-600 to-indigo-700' },
    { title: 'Calendar', description: 'See your dates at a glance and keep your plans in one simple view.', href: '/profile/calendar', icon: CalendarDays, eyebrow: 'YOUR PLANNER', colors: 'from-sky-500 to-cyan-600' },
    isEmployee
      ? { title: 'Employee leads', description: 'Review every lead, update records, and keep follow-ups organized.', href: '/lead-data', icon: UsersRound, eyebrow: 'TEAM WORKSPACE', colors: 'from-emerald-500 to-teal-700' }
      : { title: 'Your reading list', description: 'Return to articles you saved and discover something useful to read.', href: '/profile/saved-blogs', icon: Bookmark, eyebrow: 'YOUR LIBRARY', colors: 'from-amber-500 to-orange-600' },
  ];

  function scrollCarousel(direction: -1 | 1) {
    carousel.current?.scrollBy({ left: direction * (carousel.current.clientWidth * 0.82), behavior: 'smooth' });
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 bg-slate-50 px-4 py-5 text-slate-950 dark:bg-slate-950 dark:text-slate-100 sm:px-6 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-900 p-5 text-white shadow-2xl shadow-indigo-950/15 sm:p-8 lg:p-10">
        <div aria-hidden="true" className="pointer-events-none absolute -top-28 right-0 -z-10 size-80 rounded-full bg-indigo-400/20 blur-[90px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/3 -z-10 size-96 rounded-full bg-cyan-400/10 blur-[100px]" />
        <div className="relative flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[.2em] text-indigo-200/70 uppercase">Member wallet</p>
            <div className="mt-7 flex items-center gap-4">
              <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 text-xl font-bold shadow-inner">
                {user?.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : user?.name?.slice(0, 1).toUpperCase() || <UserRound className="size-6" />}
              </div>
              <div className="min-w-0">
                <p className="text-sm text-white/60">Welcome back</p>
                <h1 className="truncate text-2xl font-black tracking-tight sm:text-3xl">{user?.name || 'Your space'}</h1>
              </div>
            </div>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/65">Your personal space for reading, writing, planning, and keeping work moving.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:min-w-64">
            <div className="rounded-2xl border border-white/10 bg-white/[.08] p-4 backdrop-blur">
              <CalendarDays className="size-4 text-cyan-200" />
              <p className="mt-3 text-xs text-white/55">Dhaka date</p>
              <p className="mt-1 text-sm font-semibold">{now ? new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'Asia/Dhaka' }).format(now) : '—'}</p>
              <p className="mt-1 text-xs text-white/55">{now ? new Intl.DateTimeFormat('en', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Dhaka' }).format(now) : 'Loading time'}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[.08] p-4 backdrop-blur">
              {weather ? <WeatherIcon code={weather.code} /> : <Wind className="size-4 text-cyan-200" />}
              <p className="mt-3 text-xs text-white/55">Dhaka weather</p>
              <p className="mt-1 text-2xl font-bold">{weather ? `${weather.temperature}°` : '—'}</p>
              <p className="mt-1 truncate text-xs text-white/65">{weather ? weatherLabel(weather.code) : 'Weather unavailable'}</p>
            </div>
          </div>
        </div>
        <div className="relative mt-7 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-white/45">
          <span>WEBCRAFTR · MEMBER</span>
          <span>{user?.username ? `@${user.username}` : 'Your member space'}</span>
        </div>
      </section>

      {isEmployee && (
        <Link href="/work" className="group flex items-center justify-between gap-4 overflow-hidden rounded-3xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6">
          <span className="flex min-w-0 items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-700/20"><BriefcaseBusiness className="size-6" /></span>
            <span className="min-w-0"><span className="block text-xs font-bold tracking-[.15em] text-emerald-700 uppercase">Employee workspace</span><span className="mt-1 block text-lg font-extrabold text-slate-950">Ready to start work?</span><span className="mt-1 block truncate text-sm text-slate-600">Open assigned tasks and your time reports.</span></span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-emerald-700 transition-transform group-hover:translate-x-1" />
        </Link>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div><p className="text-xs font-bold tracking-[.16em] text-indigo-600 uppercase">Your apps</p><h2 className="mt-1 text-2xl font-black tracking-tight">Everything you need</h2></div>
          <span className="hidden text-xs text-slate-400 sm:inline">Quick access</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {profileLinks.map(({ label, description, href, icon: Icon, tint }) => (
        <Link key={href} href={href} className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700 sm:p-5">
              <span className={`grid size-11 place-items-center rounded-2xl ${tint}`}><Icon className="size-5" /></span>
              <span className="mt-4 block truncate text-sm font-extrabold text-slate-900 dark:text-slate-100">{label}</span>
              <span className="mt-1 block truncate text-xs text-slate-500 dark:text-slate-400">{description}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div><p className="text-xs font-bold tracking-[.16em] text-indigo-600 uppercase">Made for your day</p><h2 className="mt-1 text-2xl font-black tracking-tight">Your workspace</h2></div>
          <div className="hidden gap-2 sm:flex">
            <button onClick={() => scrollCarousel(-1)} aria-label="Previous workspace card" className="grid size-9 place-items-center rounded-xl border bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"><ChevronLeft className="size-4" /></button>
            <button onClick={() => scrollCarousel(1)} aria-label="Next workspace card" className="grid size-9 place-items-center rounded-xl border bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"><ChevronRight className="size-4" /></button>
          </div>
        </div>
        <div ref={carousel} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:px-0">
          {carouselCards.map(({ title, description, href, icon: Icon, eyebrow, colors }) => (
            <Link key={title} href={href} className={`group relative min-h-52 min-w-[82%] snap-start overflow-hidden rounded-3xl bg-gradient-to-br ${colors} p-6 text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl sm:min-w-[48%] lg:min-w-[32%]`}>
              <div aria-hidden="true" className="absolute -right-12 -bottom-20 size-56 rounded-full border-[28px] border-white/10" />
              <div aria-hidden="true" className="absolute right-7 bottom-8 size-24 rounded-full border border-white/15" />
              <div className="relative flex h-full flex-col justify-between">
                <div className="flex items-start justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[.18em] text-white/65 uppercase">{eyebrow}</p><h3 className="mt-3 text-2xl font-black">{title}</h3></div><span className="grid size-12 place-items-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur"><Icon className="size-6" /></span></div>
                <div className="mt-7 flex items-end justify-between gap-4"><p className="max-w-[16rem] text-sm leading-6 text-white/75">{description}</p><span className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-slate-900 transition group-hover:translate-x-1"><ArrowRight className="size-4" /></span></div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <div className="flex items-center gap-2 pb-2 text-xs text-slate-400"><House className="size-3.5" />Your member home</div>
    </div>
  );
}
