import { LucideIcon } from 'lucide-react';

type Tone = 'default' | 'accent' | 'success' | 'warning' | 'critical';

const toneClass: Record<Tone, string> = {
  default: 'text-foreground',
  accent: 'text-accent',
  success: 'text-success',
  warning: 'text-warning',
  critical: 'text-critical',
};

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  /** Optional supporting line under the figure (deltas, context). */
  note?: React.ReactNode;
  tone?: Tone;
  noteTone?: Tone;
  icon?: LucideIcon;
}

/**
 * A single figure in a stat band. Deliberately unboxed — the band's own
 * top/bottom rules do the separating, so nesting bordered cards inside an
 * already-bordered panel is avoided.
 */
export function StatTile({
  label,
  value,
  note,
  tone = 'default',
  noteTone = 'default',
  icon: Icon,
}: StatTileProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="label-mono">{label}</span>
        {Icon && <Icon size={14} strokeWidth={1.5} className="shrink-0 text-muted-foreground" />}
      </div>
      <div className={`text-2xl font-semibold tracking-tight ${toneClass[tone]}`}>{value}</div>
      {note && (
        <div className={`mt-1.5 font-mono text-[0.6875rem] ${toneClass[noteTone]}`}>{note}</div>
      )}
    </div>
  );
}

/** Rule-bounded row that holds StatTiles. */
export function StatBand({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-border py-5 md:grid-cols-4">
      {children}
    </div>
  );
}
