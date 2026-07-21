import { useState } from 'react';
import { Integration, IntegrationCategory, IntegrationStatus } from '../types';
import { mockIntegrations, integrationCategories, authMethods } from '../mockData';
import { StatBand, StatTile } from '../../components/StatTile';
import { 
  Search, 
  Plus, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Settings,
  RefreshCw,
  Globe,
  Lock,
  Database,
  CreditCard,
  Wifi,
  Cloud,
  MessageSquare,
  GitBranch,
  Zap,
  Filter,
  TestTube
} from 'lucide-react';

interface IntegrationsPageProps {
  onConfigureIntegration: (integration: Integration) => void;
  onTestConnection: (integrationId: string) => void;
  onAddCustomAPI: () => void;
}

export function IntegrationsPage({ 
  onConfigureIntegration, 
  onTestConnection,
  onAddCustomAPI 
}: IntegrationsPageProps) {
  const [integrations, setIntegrations] = useState<Integration[]>(mockIntegrations);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<IntegrationCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<IntegrationStatus | 'all'>('all');
  const [environmentFilter, setEnvironmentFilter] = useState<'all' | 'development' | 'staging' | 'production'>('all');
  const [testingConnection, setTestingConnection] = useState<string | null>(null);

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = 
      integration.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      integration.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || integration.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || integration.status === statusFilter;
    const matchesEnvironment = environmentFilter === 'all' || integration.environment === environmentFilter;

    return matchesSearch && matchesCategory && matchesStatus && matchesEnvironment;
  });

  const categoryIcons = {
    database: Database,
    payment: CreditCard,
    api: Globe,
    cache: Zap,
    cloud: Cloud,
    communication: MessageSquare,
    development: GitBranch,
  };

  const statusColors = {
    connected: 'text-success',
    disconnected: 'text-muted-foreground',
    error: 'text-critical',
  };

  const statusBadges = {
    connected: 'badge-success',
    disconnected: 'badge-warning',
    error: 'badge-error',
  };

  const environmentColors = {
    development: 'bg-accent/20 text-accent',
    staging: 'bg-warning/20 text-warning',
    production: 'bg-critical/20 text-critical',
  };

  const handleTestConnection = async (integrationId: string) => {
    setTestingConnection(integrationId);
    
    // Simulate connection test
    setTimeout(() => {
      setIntegrations(prev =>
        prev.map(integration =>
          integration.id === integrationId
            ? {
                ...integration,
                status: Math.random() > 0.2 ? 'connected' : 'error',
                lastConnectionCheck: new Date().toISOString(),
              }
            : integration
        )
      );
      setTestingConnection(null);
      onTestConnection(integrationId);
    }, 2000);
  };

  const getCategoryName = (category: IntegrationCategory) => {
    return integrationCategories.find(c => c.id === category)?.name || category;
  };

  const getAuthMethodName = (authMethod: string) => {
    return authMethods.find(m => m.id === authMethod)?.name || authMethod;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col gap-6 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="accent-bar mb-6" />
          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
            Integrations
          </h1>
          <p className="mt-4 max-w-lg text-base leading-normal text-muted-foreground">
            Configure reusable data sources and external services for your applications.
          </p>
        </div>
        <button onClick={onAddCustomAPI} className="btn-primary shrink-0 self-start sm:self-end">
          <Plus size={14} strokeWidth={1.5} />
          Add Custom API
        </button>
      </header>

      {/* Stats */}
      <StatBand>
        <StatTile
          label="Total Integrations"
          value={integrations.length}
          icon={Wifi}
          note="Configured data sources"
        />
        <StatTile
          label="Connected"
          value={integrations.filter(i => i.status === 'connected').length}
          icon={CheckCircle}
          note={
            integrations.length > 0
              ? `${Math.round((integrations.filter(i => i.status === 'connected').length / integrations.length) * 100)}% operational`
              : '—'
          }
          noteTone="success"
        />
        <StatTile
          label="In Use"
          value={integrations.filter(i => i.connectedApps.length > 0).length}
          icon={Globe}
          note="Used by applications"
        />
        <StatTile
          label="Issues"
          value={integrations.filter(i => i.status === 'error').length}
          icon={AlertCircle}
          tone="critical"
          note="Requires attention"
          noteTone="critical"
        />
      </StatBand>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search integrations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field w-full pl-10"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <Filter size={16} className="text-muted-foreground" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as any)}
              className="input-field"
            >
              <option value="all">All Categories</option>
              {integrationCategories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.icon} {category.name}
                </option>
              ))}
            </select>
            
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="input-field"
            >
              <option value="all">All Statuses</option>
              <option value="connected">Connected</option>
              <option value="disconnected">Disconnected</option>
              <option value="error">Error</option>
            </select>

            <select
              value={environmentFilter}
              onChange={(e) => setEnvironmentFilter(e.target.value as any)}
              className="input-field"
            >
              <option value="all">All Environments</option>
              <option value="development">Development</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </select>
          </div>
        </div>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIntegrations.map((integration) => {
          const CategoryIcon = categoryIcons[integration.category];
          
          return (
            <div key={integration.id} className="card p-4 hover:border-accent/50 transition-colors">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {/* Category glyph in a bordered tile, replacing the emoji and
                      its per-service background tint — arbitrary brand colors
                      pull against the restrained palette. */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-border text-muted-foreground">
                    <CategoryIcon size={18} strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="font-semibold tracking-tight text-foreground">
                      {integration.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="label-mono capitalize">
                        {getCategoryName(integration.category)}
                      </span>
                      <span className={`badge ${statusBadges[integration.status]}`}>
                        {integration.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className={`flex items-center gap-1 ${statusColors[integration.status]}`}>
                  {integration.status === 'connected' && <CheckCircle size={20} />}
                  {integration.status === 'disconnected' && <XCircle size={20} />}
                  {integration.status === 'error' && <AlertCircle size={20} />}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Environment</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${environmentColors[integration.environment]}`}>
                    {integration.environment.charAt(0).toUpperCase() + integration.environment.slice(1)}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Authentication</span>
                  <span className="text-foreground flex items-center gap-1">
                    <Lock size={14} />
                    {getAuthMethodName(integration.authMethod)}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Last Check</span>
                  <span className="text-foreground">
                    {new Date(integration.lastConnectionCheck).toLocaleString()}
                  </span>
                </div>

                <div>
                  <div className="text-sm text-muted-foreground mb-2">
                    Used by {integration.connectedApps.length} app{integration.connectedApps.length !== 1 ? 's' : ''}
                  </div>
                  {integration.connectedApps.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {integration.connectedApps.map((app, index) => (
                        <span key={index} className="text-xs bg-card px-2 py-1 rounded text-foreground">
                          {app}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-muted-foreground italic">Not in use</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-border">
                <button
                  onClick={() => onConfigureIntegration(integration)}
                  className="flex-1 btn-secondary flex items-center justify-center gap-2"
                >
                  <Settings size={16} />
                  Configure
                </button>
                <button
                  onClick={() => handleTestConnection(integration.id)}
                  disabled={testingConnection === integration.id}
                  className="flex-1 btn-ghost flex items-center justify-center gap-2"
                >
                  {testingConnection === integration.id ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Testing...
                    </>
                  ) : (
                    <>
                      <TestTube size={16} />
                      Test
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredIntegrations.length === 0 && (
        <div className="card p-12 text-center">
          <Wifi size={48} className="text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">No integrations found matching your filters</p>
        </div>
      )}

      {/* Usage Info */}
      <div className="card p-6 bg-accent/5 border-accent/20">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center flex-shrink-0">
            <Wifi size={24} className="text-accent" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Reusable Data Sources</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Configure integrations once and reuse them across multiple internal applications. 
              This ensures consistent authentication, reduces configuration overhead, and makes 
              it easier to manage external service connections as your platform grows.
            </p>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-foreground">💡 Tip: Integration credentials are stored securely and never exposed in application code</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
