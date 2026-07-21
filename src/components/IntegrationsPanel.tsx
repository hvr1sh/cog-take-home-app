import { useState } from 'react';
import { 
  Database, 
  CreditCard, 
  Lock, 
  Globe, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  RefreshCw,
  Plus,
  Settings,
  MoreVertical
} from 'lucide-react';
import { Integration } from '../types';
import { mockIntegrations } from '../mockData';

interface IntegrationsPanelProps {
  onClose: () => void;
}

export function IntegrationsPanel({}: IntegrationsPanelProps) {
  const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations);
  const [isConnecting, setIsConnecting] = useState<string | null>(null);

  const typeIcons = {
    database: Database,
    api: Globe,
    auth: Lock,
    payment: CreditCard,
  };

  const statusIcons = {
    connected: CheckCircle,
    disconnected: XCircle,
    error: AlertCircle,
  };

  const statusColors = {
    connected: 'text-success',
    disconnected: 'text-muted-foreground',
    error: 'text-critical',
  };

  const handleConnect = async (id: string) => {
    setIsConnecting(id);
    // Simulate connection
    setTimeout(() => {
      setIntegrations(prev =>
        prev.map(int =>
          int.id === id
            ? { ...int, status: 'connected', lastSync: new Date().toISOString() }
            : int
        )
      );
      setIsConnecting(null);
    }, 2000);
  };

  const handleDisconnect = (id: string) => {
    setIntegrations(prev =>
      prev.map(int =>
        int.id === id ? { ...int, status: 'disconnected', lastSync: undefined } : int
      )
    );
  };

  const handleSync = (id: string) => {
    setIntegrations(prev =>
      prev.map(int =>
        int.id === id ? { ...int, lastSync: new Date().toISOString() } : int
      )
    );
  };

  return (
    <div className="h-full bg-background p-6 overflow-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-1">Integrations</h2>
            <p className="text-muted-foreground">Manage external system connections</p>
          </div>
          <div className="flex items-center gap-2">
            <button className="btn-primary flex items-center gap-2">
              <Plus size={16} />
              Add Integration
            </button>
          </div>
        </div>

        <div className="grid gap-4">
          {integrations.map((integration) => {
            const TypeIcon = typeIcons[integration.type];
            const StatusIcon = statusIcons[integration.status];
            
            return (
              <div key={integration.id} className="card p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      integration.status === 'connected' 
                        ? 'bg-success/20 text-success' 
                        : integration.status === 'error'
                        ? 'bg-critical/20 text-critical'
                        : 'bg-card text-muted-foreground'
                    }`}>
                      <TypeIcon size={24} />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-semibold text-foreground">
                          {integration.name}
                        </h3>
                        <span className={`flex items-center gap-1 text-sm ${statusColors[integration.status]}`}>
                          <StatusIcon size={14} />
                          {integration.status}
                        </span>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-3 capitalize">
                        {integration.type} integration
                      </p>
                      
                      {integration.lastSync && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <RefreshCw size={12} />
                          Last synced: {new Date(integration.lastSync).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {integration.status === 'connected' && (
                      <>
                        <button
                          onClick={() => handleSync(integration.id)}
                          className="btn-ghost flex items-center gap-2"
                          title="Sync now"
                        >
                          <RefreshCw size={16} />
                        </button>
                        <button
                          onClick={() => handleDisconnect(integration.id)}
                          className="btn-secondary"
                        >
                          Disconnect
                        </button>
                      </>
                    )}
                    
                    {integration.status === 'disconnected' && (
                      <button
                        onClick={() => handleConnect(integration.id)}
                        disabled={isConnecting === integration.id}
                        className="btn-primary flex items-center gap-2"
                      >
                        {isConnecting === integration.id ? (
                          <>
                            <RefreshCw size={16} className="animate-spin" />
                            Connecting...
                          </>
                        ) : (
                          'Connect'
                        )}
                      </button>
                    )}
                    
                    {integration.status === 'error' && (
                      <>
                        <button
                          onClick={() => handleConnect(integration.id)}
                          disabled={isConnecting === integration.id}
                          className="btn-primary flex items-center gap-2"
                        >
                          {isConnecting === integration.id ? (
                            <>
                              <RefreshCw size={16} className="animate-spin" />
                              Reconnecting...
                            </>
                          ) : (
                            'Reconnect'
                          )}
                        </button>
                      </>
                    )}
                    
                    <button className="btn-ghost p-2" title="Settings">
                      <Settings size={16} />
                    </button>
                    <button className="btn-ghost p-2" title="More">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </div>

                {integration.status === 'error' && (
                  <div className="mt-4 p-3 bg-critical/10 border border-critical/20 rounded-md">
                    <div className="flex items-center gap-2 text-critical text-sm">
                      <AlertCircle size={16} />
                      <span>Connection failed: Unable to authenticate with Plaid API</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Empty state for adding new integrations */}
        <div className="mt-8 card p-8 border-dashed">
          <div className="text-center">
            <div className="w-16 h-16 bg-card rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus size={32} className="text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">Add New Integration</h3>
            <p className="text-muted-foreground mb-4">
              Connect additional external services and databases to your applications
            </p>
            <button className="btn-primary">Browse Integrations</button>
          </div>
        </div>
      </div>
    </div>
  );
}
