import { mockApps } from '../mockData';
import { App, AppId } from '../types';
import { ArrowRight, Plus } from 'lucide-react';

interface AppDashboardProps {
  onAppSelect: (appId: AppId) => void;
}

const statusBadge: Record<App['status'], string> = {
  active: 'badge-success',
  draft: 'badge-warning',
  archived: '',
};

interface StatProps {
  value: string;
  label: string;
  accent?: boolean;
}

function Stat({ value, label, accent }: StatProps) {
  return (
    <div>
      <div className={`stat-value ${accent ? 'text-accent' : ''}`}>{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}

export function AppDashboard({ onAppSelect }: AppDashboardProps) {
  const activeCount = mockApps.filter((a) => a.status === 'active').length;
  const draftCount = mockApps.filter((a) => a.status === 'draft').length;

  return (
    <div className="flex-1 overflow-auto">
      <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-24 lg:px-16">
        {/* ---- Hero. The one place on this screen where type is the subject. */}
        <header className="animate-fade-up">
          <span className="accent-bar mb-8" />
          <p className="label-mono mb-6">
            Internal Tooling
            <span className="mx-3 text-border">/</span>
            {String(mockApps.length).padStart(2, '0')} Applications
          </p>
          <h1 className="text-5xl font-bold tracking-tighter text-foreground md:text-6xl lg:text-7xl">
            Applications
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-normal text-muted-foreground">
            Every internal tool your team runs, built and modified with AI. Open one to read its
            code, preview it live, and ship changes.
          </p>
        </header>

        {/* ---- Stat strip. Separated by rules rather than boxed into cards, so
                the numbers read as a single typographic band. */}
        <section
          aria-label="Platform statistics"
          className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 border-y border-border py-10 md:mt-24 md:grid-cols-4"
        >
          <Stat value={String(mockApps.length).padStart(2, '0')} label="Total Apps" />
          <Stat value={String(activeCount).padStart(2, '0')} label="Active" />
          <Stat value={String(draftCount).padStart(2, '0')} label="Draft" />
          <Stat value="12.4K" label="Runs / 30d" accent />
        </section>

        {/* ---- App grid. A 1px gap over a border-colored background gives
                hairline dividers between cells without doubled borders. */}
        <section className="mt-16 md:mt-24">
          <h2 className="label-mono mb-8">Your Applications</h2>

          <div className="grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {mockApps.map((app, index) => (
              <button
                key={app.id}
                onClick={() => onAppSelect(app.id)}
                className="group relative flex flex-col bg-background p-6 text-left transition-colors duration-150 ease-crisp hover:bg-muted md:p-8"
              >
                {/* Oversized index as the app's visual identity — replaces the
                    emoji, which reads as decoration in a typographic system. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-4 top-2 select-none text-6xl font-bold leading-none tracking-tighter text-border transition-colors duration-150 ease-crisp group-hover:text-border-hover md:text-7xl"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>

                <span className={`badge ${statusBadge[app.status]} relative mb-16 self-start`}>
                  {app.status}
                </span>

                <h3 className="relative text-2xl font-semibold tracking-tight text-foreground transition-colors duration-150 ease-crisp group-hover:text-accent">
                  {app.name}
                </h3>
                <p className="relative mt-3 flex-1 text-sm leading-normal text-muted-foreground">
                  {app.description}
                </p>

                <span className="relative mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors duration-150 ease-crisp group-hover:text-accent">
                  Open builder
                  <ArrowRight
                    size={14}
                    strokeWidth={1.5}
                    className="transition-transform duration-150 ease-crisp group-hover:translate-x-1"
                  />
                </span>
              </button>
            ))}

            <button className="group flex flex-col items-start bg-background p-6 text-left transition-colors duration-150 ease-crisp hover:bg-muted md:p-8">
              <Plus
                size={24}
                strokeWidth={1.5}
                className="mb-16 mt-1 text-muted-foreground transition-colors duration-150 ease-crisp group-hover:text-accent"
              />
              <h3 className="text-2xl font-semibold tracking-tight text-foreground transition-colors duration-150 ease-crisp group-hover:text-accent">
                Create New App
              </h3>
              <p className="mt-3 flex-1 text-sm leading-normal text-muted-foreground">
                Describe what you need and let Devin scaffold it from scratch.
              </p>
              <span className="mt-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors duration-150 ease-crisp group-hover:text-accent">
                Start building
                <ArrowRight
                  size={14}
                  strokeWidth={1.5}
                  className="transition-transform duration-150 ease-crisp group-hover:translate-x-1"
                />
              </span>
            </button>
          </div>
        </section>

        {/* ---- Quick start. Asymmetric 5/7 split per the grid philosophy. */}
        <section className="mt-16 grid grid-cols-1 gap-10 border-t border-border pt-16 md:mt-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <span className="accent-bar mb-6" />
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              Everything starts with a prompt
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="max-w-lg text-base leading-normal text-muted-foreground">
              Open any application to enter the builder. Read the source, preview it running
              against mock data, review Devin&rsquo;s diffs, and open a pull request &mdash; without
              leaving the page.
            </p>
            <dl className="mt-10 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
              {[
                ['01', 'Read the code', 'Browse every file in the app.'],
                ['02', 'Preview live', 'See it running against mock data.'],
                ['03', 'Review diffs', 'Inspect what Devin changed and why.'],
                ['04', 'Ship it', 'Open a PR straight from the workspace.'],
              ].map(([num, title, body]) => (
                <div key={num} className="flex gap-4">
                  <dt className="pt-0.5 font-mono text-xs tracking-wider text-accent">{num}</dt>
                  <dd>
                    <span className="block text-sm font-medium text-foreground">{title}</span>
                    <span className="mt-1 block text-sm leading-normal text-muted-foreground">
                      {body}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}
