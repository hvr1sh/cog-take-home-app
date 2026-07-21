import { useState } from 'react';
import { Integration, IntegrationConfig, CustomAPIIntegration } from '../types';
import { IntegrationsPage } from './IntegrationsPage';
import { IntegrationConfigDrawer } from './IntegrationConfigDrawer';
import { CustomAPIModal } from './CustomAPIModal';
import { mockIntegrations } from '../mockData';
import { CheckCircle, AlertCircle } from 'lucide-react';

export function Integrations() {
  const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations);
  const [selectedIntegration, setSelectedIntegration] = useState<Integration | null>(null);
  const [isConfigDrawerOpen, setIsConfigDrawerOpen] = useState(false);
  const [isCustomAPIModalOpen, setIsCustomAPIModalOpen] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleConfigureIntegration = (integration: Integration) => {
    setSelectedIntegration(integration);
    setIsConfigDrawerOpen(true);
  };

  const handleTestConnection = (integrationId: string) => {
    setNotification({
      type: 'success',
      message: `Connection test completed for ${integrations.find(i => i.id === integrationId)?.name}`,
    });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveConfig = (config: IntegrationConfig) => {
    setIntegrations(prev =>
      prev.map(integration =>
        integration.id === config.integrationId
          ? {
              ...integration,
              environment: config.allowedEnvironments[0] || integration.environment,
              authMethod: config.authType,
              lastConnectionCheck: new Date().toISOString(),
            }
          : integration
      )
    );
    setNotification({
      type: 'success',
      message: 'Configuration saved successfully',
    });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleTestConfig = (config: IntegrationConfig) => {
    // Simulate test
    console.log('Testing config:', config);
  };

  const handleAddCustomAPI = () => {
    setIsCustomAPIModalOpen(true);
  };

  const handleSaveCustomAPI = (customIntegration: CustomAPIIntegration) => {
    const newIntegration: Integration = {
      id: customIntegration.id,
      name: customIntegration.name,
      category: 'api',
      status: 'disconnected',
      environment: customIntegration.allowedEnvironments[0] || 'development',
      authMethod: customIntegration.authType,
      lastConnectionCheck: new Date().toISOString(),
      connectedApps: [],
      icon: '🌐',
      color: '#00C853',
    };
    setIntegrations(prev => [...prev, newIntegration]);
    setNotification({
      type: 'success',
      message: 'Custom API integration added successfully',
    });
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="h-full relative">
      {/* Notification */}
      {notification && (
        /* Depth comes from the border and ground color, not a drop shadow. */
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
      <IntegrationsPage
        onConfigureIntegration={handleConfigureIntegration}
        onTestConnection={handleTestConnection}
        onAddCustomAPI={handleAddCustomAPI}
      />

      {/* Configuration Drawer */}
      <IntegrationConfigDrawer
        integration={selectedIntegration}
        isOpen={isConfigDrawerOpen}
        onClose={() => {
          setIsConfigDrawerOpen(false);
          setSelectedIntegration(null);
        }}
        onSave={handleSaveConfig}
        onTest={handleTestConfig}
      />

      {/* Custom API Modal */}
      <CustomAPIModal
        isOpen={isCustomAPIModalOpen}
        onClose={() => setIsCustomAPIModalOpen(false)}
        onSave={handleSaveCustomAPI}
      />
    </div>
  );
}
