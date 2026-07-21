import { Environment } from '../../types';
import { Play, Pause, Settings, Globe, Server, Cloud, Shield, CheckCircle, AlertCircle, Clock, Database, Activity } from 'lucide-react';

interface EnvironmentsPageProps {
  environments: Environment[];
  onConfigureEnvironment: (environment: Environment) => void;
  onToggleEnvironment: (environmentId: string) => void;
  onDeploy: (environmentId: string) => void;
}

export function EnvironmentsPage({ environments, onConfigureEnvironment, onToggleEnvironment, onDeploy }: EnvironmentsPageProps) {
  const getEnvironmentIcon = (type: string) => {
    switch (type) {
      case 'development':
        return <Cloud size={20} strokeWidth={1.5} />;
      case 'staging':
        return <Server size={20} strokeWidth={1.5} />;
      case 'production':
        return <Globe size={20} strokeWidth={1.5} />;
      default:
        return <Server size={20} strokeWidth={1.5} />;
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'text-success' : 'text-muted-foreground';
  };

  const getStatusBg = (status: string) => {
    return status === 'active' ? 'bg-success/10' : 'bg-muted-foreground/10';
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-2">Environments</h1>
        <p className="text-muted-foreground">Manage deployment environments and their configurations</p>
      </div>

      {/* Environment Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {environments.map((environment) => (
          <div
            key={environment.id}
            className="border bg-card p-6 hover:border-border-hover transition-colors"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 border border-border">
                  {getEnvironmentIcon(environment.type)}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{environment.name}</h3>
                  <p className="text-xs text-muted-foreground capitalize">{environment.type}</p>
                </div>
              </div>
              <div className={`px-2 py-1 text-xs font-medium ${getStatusBg(environment.status)} ${getStatusColor(environment.status)}`}>
                {environment.status}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <div className="text-xs text-muted-foreground mb-1">Region</div>
                <div className="text-sm font-medium text-foreground">{environment.region || 'N/A'}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground mb-1">Resource Group</div>
                <div className="text-sm font-medium text-foreground">{environment.resourceGroup || 'N/A'}</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 pt-4 border-t border-border">
              <button
                onClick={() => onToggleEnvironment(environment.id)}
                className={`flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors ${
                  environment.status === 'active'
                    ? 'bg-muted hover:bg-muted-foreground text-foreground'
                    : 'bg-success hover:bg-success/90 text-background'
                }`}
              >
                {environment.status === 'active' ? (
                  <>
                    <Pause size={14} strokeWidth={1.5} />
                    Pause
                  </>
                ) : (
                  <>
                    <Play size={14} strokeWidth={1.5} />
                    Start
                  </>
                )}
              </button>
              <button
                onClick={() => onConfigureEnvironment(environment)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-background border border-border hover:border-border-hover hover:bg-muted transition-colors"
              >
                <Settings size={14} strokeWidth={1.5} />
                Configure
              </button>
              <button
                onClick={() => onDeploy(environment.id)}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium bg-accent hover:bg-accent-foreground text-accent-foreground transition-colors"
              >
                <Cloud size={14} strokeWidth={1.5} />
                Deploy
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Environment Details */}
      <div className="mt-8 border-t border-border pt-8">
        <h2 className="text-xl font-semibold text-foreground mb-6">Environment Details</h2>
        <div className="space-y-4">
          {environments.map((environment) => (
            <div
              key={environment.id}
              className="border border-border p-4 hover:border-border-hover transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 border border-border">
                    {getEnvironmentIcon(environment.type)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{environment.name}</h3>
                    <p className="text-xs text-muted-foreground capitalize">{environment.type}</p>
                  </div>
                </div>
                <div className={`flex items-center gap-2 text-sm ${getStatusColor(environment.status)}`}>
                  {environment.status === 'active' ? (
                    <>
                      <CheckCircle size={16} strokeWidth={1.5} />
                      <span>Running</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle size={16} strokeWidth={1.5} />
                      <span>Stopped</span>
                    </>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Clock size={14} strokeWidth={1.5} />
                    <span className="text-xs">Last Deployed</span>
                  </div>
                  <div className="text-sm text-foreground">
                    {environment.lastDeployed 
                      ? new Date(environment.lastDeployed).toLocaleDateString()
                      : 'Never'
                    }
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Shield size={14} strokeWidth={1.5} />
                    <span className="text-xs">Auto Scaling</span>
                  </div>
                  <div className="text-sm text-foreground">
                    {environment.autoScaling ? 'Enabled' : 'Disabled'}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Activity size={14} strokeWidth={1.5} />
                    <span className="text-xs">Monitoring</span>
                  </div>
                  <div className="text-sm text-foreground">
                    {environment.monitoring ? 'Enabled' : 'Disabled'}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-muted-foreground mb-1">
                    <Database size={14} strokeWidth={1.5} />
                    <span className="text-xs">Backup</span>
                  </div>
                  <div className="text-sm text-foreground">
                    {environment.backup ? 'Enabled' : 'Disabled'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}