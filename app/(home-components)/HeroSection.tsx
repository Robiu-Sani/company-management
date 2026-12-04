'use client';

import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Layers3,
  Monitor,
  MousePointer2,
  Palette,
  Play,
  Sparkles,
  Zap,
} from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="relative isolate overflow-hidden bg-white">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-indigo-100/60 blur-[120px]" />
        <div className="absolute top-60 -left-40 h-[400px] w-[400px] rounded-full bg-blue-100/50 blur-[120px]" />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(#64748b 1px, transparent 1px), linear-gradient(90deg, #64748b 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'linear-gradient(to bottom, black, transparent 85%)',
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-20 pb-16 sm:px-8 sm:pt-24 sm:pb-20 lg:px-10 lg:pt-28 lg:pb-28">
        {/* Main content */}
        <div className="mx-auto max-w-4xl text-center">
          {/* Announcement */}
          <div className="mb-7 flex justify-center">
            <Link
              href="/templates"
              className="group inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition hover:border-indigo-300 hover:shadow-md sm:text-sm"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                <Sparkles size={11} />
              </span>
              Discover a better way to build websites
              <ArrowUpRight
                size={14}
                className="text-indigo-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>

          {/* Heading */}
          <h1 className="text-4xl leading-[1.12] font-black tracking-tight text-slate-950 sm:text-5xl md:text-6xl lg:text-[76px]">
            Your Vision.
            <br />
            <span className="relative inline-block bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 bg-clip-text text-transparent">
              Our Web.
              <svg
                viewBox="0 0 280 15"
                fill="none"
                className="absolute -bottom-2 left-0 w-full"
                aria-hidden="true"
              >
                <path
                  d="M3 10C75 2 190 -1 277 8"
                  stroke="#818CF8"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity=".55"
                />
              </svg>
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8 lg:text-lg">
            Discover beautifully crafted website templates or let our team build
            something extraordinary for your business. Everything you need to
            bring your digital vision to life.
          </p>

          {/* CTA Buttons */}
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/templates"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition-all duration-300 hover:-translate-y-1 hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-600/25 sm:w-auto"
            >
              Explore Templates
              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/request"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 text-sm font-bold text-slate-800 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:bg-indigo-50/50 sm:w-auto"
            >
              <Sparkles size={17} className="text-indigo-600" />
              Build My Website
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500 sm:text-sm">
            <span className="flex items-center gap-1.5">
              <Check size={15} className="text-emerald-500" />
              Modern Designs
            </span>

            <span className="flex items-center gap-1.5">
              <Check size={15} className="text-emerald-500" />
              Fully Responsive
            </span>

            <span className="flex items-center gap-1.5">
              <Check size={15} className="text-emerald-500" />
              Built for Performance
            </span>
          </div>
        </div>

        {/* Visual showcase */}
        <div className="relative mx-auto mt-16 max-w-5xl sm:mt-20">
          {/* Glow */}
          <div className="absolute top-1/2 left-1/2 -z-10 h-64 w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-200/40 blur-[100px]" />

          {/* Floating left card */}
          <div className="absolute top-16 -left-3 z-20 hidden -translate-x-1/2 -rotate-6 rounded-2xl border border-white bg-white p-4 shadow-xl shadow-slate-900/10 lg:block xl:-left-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Layers3 size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Ready-made Designs
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Explore your possibilities
                </p>
              </div>
            </div>
          </div>

          {/* Floating right card */}
          <div className="absolute -right-3 bottom-20 z-20 hidden rotate-6 rounded-2xl border border-white bg-white p-4 shadow-xl shadow-slate-900/10 lg:block xl:-right-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Zap size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Custom Development
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Made around your vision
                </p>
              </div>
            </div>
          </div>

          {/* Browser window */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_30px_100px_-30px_rgba(30,41,59,0.25)] sm:rounded-3xl">
            {/* Browser toolbar */}
            <div className="flex h-12 items-center justify-between border-b border-slate-100 bg-slate-50/90 px-4 sm:h-14 sm:px-6">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </div>

              <div className="flex h-7 w-[55%] items-center justify-center gap-2 rounded-md border border-slate-200 bg-white text-[9px] text-slate-400 sm:h-8 sm:text-xs">
                <Monitor size={12} />
                www.your-next-website.com
              </div>

              <div className="flex items-center gap-2 text-slate-400">
                <Code2 size={15} />
              </div>
            </div>

            {/* Website preview */}
            <div className="relative overflow-hidden bg-[#F7F8FC]">
              <div className="grid min-h-[270px] grid-cols-1 md:min-h-[390px] md:grid-cols-2">
                {/* Left content */}
                <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-14">
                  <span className="mb-4 flex w-fit items-center gap-1.5 rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-[9px] font-bold tracking-wider text-indigo-600 uppercase sm:text-[10px]">
                    <Sparkles size={12} />
                    Creative Studio
                  </span>

                  <h2 className="max-w-sm text-3xl leading-[1.15] font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                    Design Your
                    <br />
                    <span className="text-indigo-600">Next Chapter.</span>
                  </h2>

                  <p className="mt-4 max-w-xs text-xs leading-6 text-slate-500 sm:text-sm">
                    Beautiful experiences, thoughtful design and powerful
                    digital solutions for modern brands.
                  </p>

                  <div className="mt-6 flex items-center gap-3">
                    <span className="rounded-lg bg-indigo-600 px-4 py-2.5 text-[10px] font-bold text-white shadow-md shadow-indigo-600/20 sm:text-xs">
                      Get Started
                    </span>

                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-700 sm:text-xs">
                      <Play size={12} fill="currentColor" />
                      Our Work
                    </span>
                  </div>
                </div>

                {/* Right visual */}
                <div className="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-100 via-blue-50 to-violet-100 p-8 md:flex">
                  <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full border border-indigo-200/60" />
                  <div className="absolute -bottom-20 -left-12 h-64 w-64 rounded-full border border-indigo-200/60" />

                  <div className="relative w-full max-w-xs">
                    <div className="absolute -top-5 -right-4 z-20 flex h-11 w-11 items-center justify-center rounded-xl border border-white bg-white text-indigo-600 shadow-lg">
                      <Palette size={20} />
                    </div>

                    <div className="overflow-hidden rounded-2xl border border-white/80 bg-white p-3 shadow-2xl shadow-indigo-900/10">
                      <div className="relative flex h-44 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 via-blue-500 to-violet-600">
                        <div className="absolute -top-12 -left-10 h-40 w-40 rounded-full border border-white/20" />
                        <div className="absolute -right-10 -bottom-14 h-44 w-44 rounded-full border border-white/20" />

                        <div className="relative text-center">
                          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white backdrop-blur">
                            <MousePointer2 size={27} />
                          </div>
                          <p className="text-lg font-black tracking-tight text-white">
                            CREATE.
                          </p>
                          <p className="text-[9px] font-medium tracking-[0.3em] text-white/70">
                            SOMETHING DIFFERENT
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between px-1">
                        <div>
                          <div className="h-2 w-24 rounded-full bg-slate-200" />
                          <div className="mt-2 h-1.5 w-16 rounded-full bg-slate-100" />
                        </div>
                        <div className="h-8 w-20 rounded-lg bg-indigo-600" />
                      </div>
                    </div>

                    <div className="absolute -bottom-5 -left-5 z-20 flex items-center gap-2 rounded-xl border border-white bg-white px-3 py-2.5 shadow-xl">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                        <Check size={17} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-900">
                          Responsive Ready
                        </p>
                        <p className="text-[9px] text-slate-500">
                          Every screen, every time
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom caption */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[10px] font-medium text-slate-400 sm:text-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Built for modern businesses
            <span className="mx-1 text-slate-300">/</span>
            Designed for every screen
          </div>
        </div>

        {/* Bottom highlights */}
        <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 gap-4 border-t border-slate-100 pt-8 sm:grid-cols-4 sm:gap-8">
          {[
            { icon: Layers3, label: 'Ready-made', sub: 'Website Templates' },
            { icon: Code2, label: 'Custom Built', sub: 'Digital Solutions' },
            { icon: Monitor, label: 'Responsive', sub: 'Across All Devices' },
            { icon: Zap, label: 'Modern Stack', sub: 'Latest Technologies' },
          ].map((item) => (
            <div
              key={item.label}
              className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-slate-50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                <item.icon size={19} />
              </div>

              <div>
                <p className="text-xs font-bold text-slate-900 sm:text-sm">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500 sm:text-xs">
                  {item.sub}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
