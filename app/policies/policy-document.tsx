import { MarkdownPreview } from '@/app/components/markdown-preview';
import { getSiteSettings } from '@/app/lib/site-settings';
import type { PolicyContent } from '@/app/models/SiteSettings';

export type PolicyKey = 'privacy' | 'terms' | 'cookies';

export async function getPolicy(key: PolicyKey): Promise<PolicyContent> {
  const settings = await getSiteSettings();
  return settings.policies[key];
}

export async function PolicyDocument({ policyKey }: { policyKey: PolicyKey }) {
  const policy = await getPolicy(policyKey);
  return (
    <div className="relative isolate min-h-[70vh] overflow-hidden bg-white px-5 py-14 sm:px-8 sm:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-36 -right-32 size-96 animate-pulse rounded-full bg-indigo-100/50 blur-[110px]" />
        <div className="absolute -bottom-40 -left-32 size-96 rounded-full bg-blue-100/50 blur-[120px]" />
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
      <article className="mx-auto max-w-4xl rounded-3xl border border-slate-200/80 bg-white/85 p-6 shadow-sm backdrop-blur-sm sm:p-10 lg:p-14">
        <p className="text-xs font-bold tracking-[0.18em] text-indigo-600 uppercase">
          WEBCRAFTR · Policies
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">
          {policy.title}
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {policy.description}
        </p>
        <div className="mt-8 border-t border-slate-200 pt-7">
          <MarkdownPreview
            source={policy.markdown}
            className="text-slate-700"
          />
        </div>
      </article>
    </div>
  );
}
