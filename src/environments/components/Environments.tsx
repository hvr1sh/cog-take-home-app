import { useState } from 'react';
import { mockEnvironments } from '../../mockData';
import { Environment, EnvironmentConfig } from '../types';
import { EnvironmentsPage } from './EnvironmentsPage';
import { EnvironmentConfigDrawer } from './EnvironmentConfigDrawer';
import { CheckCircle, AlertCircle } from 'lucide-react';

export function Environments() {
  const [environments, setEnvironments] = useState(mockEnvironments);
  const [selectedEnvironment, setSelectedEnvironment] = useState<Environment | null>(null);
  const [isConfigDrawerOpen, setIsConfigDrawerOpen] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleConfigureEnvironment = (environment: Environment) => {
    setSelectedEnvironment(environment);
    setIsConfigDrawerOpen(true);
  };

  const handleToggleEnvironment = (environmentId: string) => {
    setEnvironments(prev =>
      prev.map(env =>
        env.id === environmentId
          ? { ...env, status: env.status === 'active' ? 'inactive' as const : 'active' as const }
          : env
      )
    );
    const env = environments.find(e => e.id === environmentId);
    setNotification({
      type: 'success',
      message: `${env?.name} is now ${env?.status === 'active' ? 'active' : 'inactive'}`,
    });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveConfig = (config: EnvironmentConfig) => {
    setEnvironments(prev =>
      prev.map(env =>
        env.id === config.environmentId
          ? {
              ...env,
              region: config.region,
              resourceGroup: config.resourceGroup,
              autoScaling: config.autoScaling,
              monitoring: config.monitoring,
              lastDeployed: new Date().toISOString(),
            }
          : env
      )
    );
    setNotification({
      type: 'success',
      message: 'Environment configuration saved successfully',
    });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDeploy = (environmentId: string) => {
    setNotification({
      type: 'success',
      message: `Deployment initiated for ${environments.find(e => e.id === environmentId)?.name}`,
    });
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="h-full relative">
      {/* Notification */}
      {notification && (
        <div
          role="status"
          className={`animate-fade-up fixed right-6 top-6 z-50 flex items-center gap-3 border bg-background px-4 py-3 ${
            notification.type === 'success'
              ? 'border-success/50 text-success'
              : 'border-critical/50 text-critical'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle size={16} strokeWidth={1.5} />
          ) : (
            <AlertCircle size={16} strokeWidth={1.5} />
          )}
          <span className="text-sm">{notification.message}</span>
        </div>
      )}

      {/* Main Page */}
      <EnvironmentsPage
        environments={environments}
        onConfigureEnvironment={handleConfigureEnvironment}
        onToggleEnvironment={handleToggleEnvironment}
        onDeploy={handleDeploy}
      />

      {/* Configuration Drawer */}
      <EnvironmentConfigDrawer
        environment={selectedEnvironment}
        isOpen={isConfigDrawerOpen}
        onClose={() => {
          setIsConfigDrawerOpen(false);
          setSelectedEnvironment(null);
        }}
        onSave={handleSaveConfig}
      />
    </div>
  );
}