import {
  Settings,
  RefreshCw,
  Share2,
  MoreVertical,
  Puzzle,
  Globe,
  Users,
  ArrowLeft,
  LayoutDashboard,
} from 'lucide-react';
import { AppId } from '../types';
import { mockApps } from '../mockData';

interface HeaderProps {
  currentApp: AppId | null;
  currentViewType: 'dashboard' | 'builder' | 'integrations' | 'environments' | 'team';
  onRefresh: () => void;
  onBackToDashboard?: () => void;
  isLoading: boolean;
}

export function Header({
  currentApp,
  currentViewType,
  onRefresh,
  onBackToDashboard,
  isLoading,
}: HeaderProps) {
  const app = currentApp ? mockApps.find((a) => a.id === currentApp) : null;

  const getViewTitle = () => {
    switch (currentViewType) {
      case 'dashboard':
        return { title: 'Applications', icon: LayoutDashboard, description: 'Manage your internal applications' };
      case 'integrations':
        return { title: 'Integrations', icon: Puzzle, description: 'Manage external system connections' };
      case 'environments':
        return { title: 'Environments', icon: Globe, description: 'Configure deployment environments' };
      case 'team':
        return { title: 'Team Access', icon: Users, description: 'Manage team permissions' };
      default:
        return null;
    }
  };

  const viewInfo = getViewTitle();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-4">
        {currentViewType === 'builder' && onBackToDashboard && (
          <button onClick={onBackToDashboard} className="btn-icon shrink-0" title="Back to dashboard">
            <ArrowLeft size={18} strokeWidth={1.5} />
          </button>
        )}

        {app ? (
          <div className="flex min-w-0 items-center gap-4">
            <h1 className="shrink-0 text-lg font-semibold tracking-tight text-foreground">
              {app.name}
            </h1>
            {/* Description is mono and muted so it reads as metadata, not as a
                second heading competing with the title. */}
            <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-border sm:block" />
            <span className="label-mono hidden truncate sm:block">{app.description}</span>
            <span className="badge badge-success shrink-0">{app.status}</span>
          </div>
        ) : viewInfo ? (
          <div className="flex min-w-0 items-center gap-4">
            <h1 className="shrink-0 text-lg font-semibold tracking-tight text-foreground">
              {viewInfo.title}
            </h1>
            <span aria-hidden="true" className="hidden h-4 w-px shrink-0 bg-border sm:block" />
            <span className="label-mono hidden truncate sm:block">{viewInfo.description}</span>
          </div>
        ) : (
          <h1 className="text-lg font-semibold tracking-tight text-foreground">
            Devin Internal Platform
          </h1>
        )}
      </div>

      <div className="flex shrink-0 items-center">
        {(app || viewInfo) && (
          <>
            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="btn-icon"
              title="Refresh"
              aria-label="Refresh"
            >
              <RefreshCw size={18} strokeWidth={1.5} className={isLoading ? 'animate-spin' : ''} />
            </button>
            <button className="btn-icon hidden sm:inline-flex" title="Share" aria-label="Share">
              <Share2 size={18} strokeWidth={1.5} />
            </button>
            <button className="btn-icon hidden sm:inline-flex" title="Settings" aria-label="Settings">
              <Settings size={18} strokeWidth={1.5} />
            </button>
            <span aria-hidden="true" className="mx-2 h-5 w-px bg-border" />
          </>
        )}
        <button className="btn-icon" title="More" aria-label="More options">
          <MoreVertical size={18} strokeWidth={1.5} />
        </button>
      </div>
    </header>
  );
}
