import { useState } from 'react';
import {
  LayoutDashboard,
  Puzzle,
  Globe,
  Users,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  LucideIcon,
} from 'lucide-react';
import { AppId } from '../types';

type ViewType = 'dashboard' | 'builder' | 'integrations' | 'environments' | 'team';

interface SidebarProps {
  currentApp: AppId | null;
  currentViewType: ViewType;
  onAppSelect: (appId: AppId) => void;
  onPlatformViewSelect: (viewType: ViewType) => void;
  onBackToDashboard?: () => void;
  isLoading: boolean;
}

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/* Active state is an accent left-bar plus accent text — no filled pill, which
   would reintroduce the rounded-surface language this system rejects. */
function NavItem({ icon: Icon, label, active, disabled, onClick }: NavItemProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-current={active ? 'page' : undefined}
      className={`group relative flex w-full items-center gap-3 py-2.5 pl-6 pr-4 text-left transition-colors duration-150 ease-crisp ${
        active ? 'text-accent' : 'text-muted-foreground hover:text-foreground'
      } ${disabled ? 'pointer-events-none opacity-40' : ''}`}
    >
      <span
        aria-hidden="true"
        className={`absolute left-0 top-0 h-full w-0.5 bg-accent transition-transform duration-150 ease-crisp ${
          active ? 'scale-y-100' : 'scale-y-0'
        }`}
      />
      <Icon size={16} strokeWidth={1.5} />
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}

interface SectionProps {
  label: string;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function Section({ label, expanded, onToggle, children }: SectionProps) {
  return (
    <div className="border-t border-border py-4">
      <button
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between px-6 pb-2 text-muted-foreground transition-colors duration-150 ease-crisp hover:text-foreground"
      >
        <span className="label-mono">{label}</span>
        {expanded ? (
          <ChevronDown size={14} strokeWidth={1.5} />
        ) : (
          <ChevronRight size={14} strokeWidth={1.5} />
        )}
      </button>
      {expanded && <div>{children}</div>}
    </div>
  );
}

export function Sidebar({
  currentViewType,
  onPlatformViewSelect,
  onBackToDashboard,
}: SidebarProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    platform: true,
  });

  const toggleSection = (section: string) =>
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));

  return (
    <aside className="flex h-full w-64 flex-col border-r border-border bg-background">
      {/* Wordmark. The accent bar is the anchor motif repeated across the app. */}
      <div className="border-b border-border px-6 py-8">
        <span className="accent-bar mb-5" />
        <h1 className="text-xl font-bold uppercase leading-none tracking-tight text-foreground">
          Devin
        </h1>
        <p className="label-mono mt-2">Internal Platform</p>
      </div>

      <nav className="flex-1 overflow-y-auto">
        <div className="py-4">
          <NavItem
            icon={LayoutDashboard}
            label="Dashboard"
            active={currentViewType === 'dashboard'}
            onClick={() => onPlatformViewSelect('dashboard')}
          />
          {currentViewType === 'builder' && onBackToDashboard && (
            <NavItem icon={ArrowLeft} label="Back to Dashboard" onClick={onBackToDashboard} />
          )}
        </div>

        <Section
          label="Platform"
          expanded={expandedSections.platform}
          onToggle={() => toggleSection('platform')}
        >
          <NavItem
            icon={Puzzle}
            label="Integrations"
            active={currentViewType === 'integrations'}
            onClick={() => onPlatformViewSelect('integrations')}
          />
          <NavItem
            icon={Globe}
            label="Environments"
            active={currentViewType === 'environments'}
            onClick={() => onPlatformViewSelect('environments')}
          />
          <NavItem
            icon={Users}
            label="Team Access"
            active={currentViewType === 'team'}
            onClick={() => onPlatformViewSelect('team')}
          />
        </Section>
      </nav>

      <div className="border-t border-border px-6 py-5">
        <div className="flex items-center gap-3">
          {/* Square, not circular — sharp edges apply to avatars too. */}
          <div className="flex h-10 w-10 items-center justify-center border border-border font-mono text-xs tracking-wider text-foreground">
            JD
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-foreground">John Doe</div>
            <div className="label-mono truncate">Engineering</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
