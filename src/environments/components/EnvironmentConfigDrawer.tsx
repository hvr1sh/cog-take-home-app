import { useState, useEffect } from 'react';
import { Environment } from '../../types';
import { EnvironmentConfig } from '../types';
import { X, Globe, Server, Shield, Activity, Database, CheckCircle, Settings, Clock } from 'lucide-react';

interface EnvironmentConfigDrawerProps {
  environment: Environment | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: EnvironmentConfig) => void;
}

export function EnvironmentConfigDrawer({ environment, isOpen, onClose, onSave }: EnvironmentConfigDrawerProps) {
  const [config, setConfig] = useState<EnvironmentConfig>({
    environmentId: '',
    region: 'us-east-1',
    resourceGroup: '',
    autoScaling: false,
    monitoring: true,
    retention: 7,
    backup: true,
  });

  useEffect(() => {
    if (environment) {
      setConfig({
        environmentId: environment.id,
        region: environment.region || 'us-east-1',
        resourceGroup: environment.resourceGroup || '',
        autoScaling: environment.autoScaling || false,
        monitoring: environment.monitoring ?? true,
        retention: environment.retention || 7,
        backup: environment.backup ?? true,
      });
    }
  }, [environment]);

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  if (!isOpen || !environment) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-background border-l border-border animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 border border-border">
              <Settings size={20} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Configure Environment</h2>
              <p className="text-sm text-muted-foreground">{environment.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-muted transition-colors"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Region */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Globe size={16} strokeWidth={1.5} />
              Region
            </label>
            <select
              value={config.region}
              onChange={(e) => setConfig({ ...config, region: e.target.value })}
              className="w-full bg-input border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-ring"
            >
              <option value="us-east-1">US East (N. Virginia)</option>
              <option value="us-east-2">US East (Ohio)</option>
              <option value="us-west-1">US West (N. California)</option>
              <option value="us-west-2">US West (Oregon)</option>
              <option value="eu-west-1">EU (Ireland)</option>
              <option value="eu-west-2">EU (London)</option>
              <option value="ap-northeast-1">Asia Pacific (Tokyo)</option>
              <option value="ap-southeast-1">Asia Pacific (Singapore)</option>
            </select>
          </div>

          {/* Resource Group */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Server size={16} strokeWidth={1.5} />
              Resource Group
            </label>
            <input
              type="text"
              value={config.resourceGroup}
              onChange={(e) => setConfig({ ...config, resourceGroup: e.target.value })}
              placeholder="e.g., dev-resources"
              className="w-full bg-input border border-border px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:border-ring"
            />
          </div>

          {/* Auto Scaling */}
          <div className="flex items-center justify-between p-4 border border-border">
            <div className="flex items-center gap-3">
              <Shield size={16} strokeWidth={1.5} className="text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-foreground">Auto Scaling</div>
                <div className="text-xs text-muted-foreground">Automatically scale resources based on demand</div>
              </div>
            </div>
            <button
              onClick={() => setConfig({ ...config, autoScaling: !config.autoScaling })}
              className={`w-12 h-6 transition-colors ${
                config.autoScaling ? 'bg-success' : 'bg-muted-foreground'
              }`}
            >
              <div
                className={`w-5 h-5 bg-background transition-transform ${
                  config.autoScaling ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Monitoring */}
          <div className="flex items-center justify-between p-4 border border-border">
            <div className="flex items-center gap-3">
              <Activity size={16} strokeWidth={1.5} className="text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-foreground">Monitoring</div>
                <div className="text-xs text-muted-foreground">Enable application performance monitoring</div>
              </div>
            </div>
            <button
              onClick={() => setConfig({ ...config, monitoring: !config.monitoring })}
              className={`w-12 h-6 transition-colors ${
                config.monitoring ? 'bg-success' : 'bg-muted-foreground'
              }`}
            >
              <div
                className={`w-5 h-5 bg-background transition-transform ${
                  config.monitoring ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Backup */}
          <div className="flex items-center justify-between p-4 border border-border">
            <div className="flex items-center gap-3">
              <Database size={16} strokeWidth={1.5} className="text-muted-foreground" />
              <div>
                <div className="text-sm font-medium text-foreground">Backup</div>
                <div className="text-xs text-muted-foreground">Enable automatic backups</div>
              </div>
            </div>
            <button
              onClick={() => setConfig({ ...config, backup: !config.backup })}
              className={`w-12 h-6 transition-colors ${
                config.backup ? 'bg-success' : 'bg-muted-foreground'
              }`}
            >
              <div
                className={`w-5 h-5 bg-background transition-transform ${
                  config.backup ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Retention */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Clock size={16} strokeWidth={1.5} />
              Data Retention (days)
            </label>
            <input
              type="number"
              value={config.retention}
              onChange={(e) => setConfig({ ...config, retention: parseInt(e.target.value) || 7 })}
              min="1"
              max="365"
              className="w-full bg-input border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-ring"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium bg-background border border-border hover:border-border-hover hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 text-sm font-medium bg-accent hover:bg-accent-foreground text-accent-foreground transition-colors flex items-center gap-2"
          >
            <CheckCircle size={16} strokeWidth={1.5} />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}