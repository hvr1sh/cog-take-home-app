import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  /** Short label above the headline, set in wide-tracked mono. */
  eyebrow?: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

/**
 * Empty states are one of the few surfaces in an internal tool that can carry
 * the full editorial treatment — there's no data competing for the space, so
 * the type gets to be the subject.
 */
export function EmptyState({ icon: Icon, eyebrow, title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-1 items-center justify-center p-8 md:p-16">
      <div className="max-w-xl animate-fade-up">
        <Icon size={28} strokeWidth={1.5} className="mb-8 text-muted-foreground" />
        {eyebrow && <p className="label-mono mb-4">{eyebrow}</p>}
        <span className="accent-bar mb-6" />
        <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-md text-base leading-normal text-muted-foreground">
          {description}
        </p>
        {children && <div className="mt-8">{children}</div>}
      </div>
    </div>
  );
}
