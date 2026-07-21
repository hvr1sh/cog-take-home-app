import { useState, useEffect } from 'react';
import { Integration, IntegrationConfig, Environment, AuthMethod } from '../types';
import { authMethods } from '../mockData';
import { 
  X, 
  Save, 
  Lock, 
  Globe, 
  Wifi, 
  Cloud,
  TestTube,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface IntegrationConfigDrawerProps {
  integration: Integration | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: IntegrationConfig) => void;
  onTest: (config: IntegrationConfig) => void;
}

export function IntegrationConfigDrawer({ 
  integration, 
  isOpen, 
  onClose, 
  onSave,
  // onTest: wired up in Stage 2 when the config drawer can run a live check
  // onTest,
}: IntegrationConfigDrawerProps) {
  const [config, setConfig] = useState<IntegrationConfig>({
    integrationId: '',
    authType: 'api_key',
    allowedEnvironments: ['development'],
  });
  const [showSecret, setShowSecret] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  useEffect(() => {
    if (integration) {
      setConfig({
        integrationId: integration.id,
        authType: integration.authMethod,
        allowedEnvironments: [integration.environment],
        // Mock additional config based on integration type
        host: integration.category === 'database' ? 'db.example.com' : undefined,
        port: integration.category === 'database' ? 5432 : undefined,
        database: integration.category === 'database' ? 'main_db' : undefined,
        apiBaseUrl: integration.category === 'api' ? 'https://api.example.com' : undefined,
        secretReference: 'devin-secret://integrations/' + integration.id,
      });
    }
  }, [integration]);

  if (!isOpen || !integration) return null;

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    
    // Simulate connection test
    setTimeout(() => {
      setIsTesting(false);
      setTestResult(Math.random() > 0.3 ? 'success' : 'error');
    }, 1500);
  };

  const toggleEnvironment = (env: Environment) => {
    setConfig(prev => ({
      ...prev,
      allowedEnvironments: prev.allowedEnvironments?.includes(env)
        ? prev.allowedEnvironments.filter(e => e !== env)
        : [...(prev.allowedEnvironments || []), env],
    }));
  };

  const renderField = (label: string, value: string | number | undefined, onChange: (value: string) => void, type: 'text' | 'number' | 'password' = 'text', placeholder?: string) => (
    <div>
      <label className="block text-sm font-medium text-foreground mb-1">{label}</label>
      <div className="relative">
        <input
          type={type === 'password' && !showSecret ? 'password' : 'text'}
          value={value !== undefined ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="input-field w-full pr-10"
        />
        {type === 'password' && (
          <button
            type="button"
            onClick={() => setShowSecret(!showSecret)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-background/80">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-border bg-background">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border p-6">
          <div>
            <span className="accent-bar mb-4" />
            <h2 className="text-2xl font-semibold tracking-tight text-foreground">
              {integration.name}
            </h2>
            <p className="label-mono mt-2">Configure integration settings</p>
          </div>
          <button onClick={onClose} className="btn-icon shrink-0" aria-label="Close">
            <X size={18} strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Connection Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Wifi size={16} />
              Connection Settings
            </h3>

            {integration.category === 'database' && (
              <>
                {renderField('Host', config.host, (value) => setConfig(prev => ({ ...prev, host: value })), 'text', 'db.example.com')}
                {renderField('Port', config.port, (value) => setConfig(prev => ({ ...prev, port: parseInt(value) })), 'number', '5432')}
                {renderField('Database', config.database, (value) => setConfig(prev => ({ ...prev, database: value })), 'text', 'main_db')}
              </>
            )}

            {integration.category === 'api' && (
              <>
                {renderField('API Base URL', config.apiBaseUrl, (value) => setConfig(prev => ({ ...prev, apiBaseUrl: value })), 'text', 'https://api.example.com')}
              </>
            )}

            {integration.category === 'cache' && (
              <>
                {renderField('Host', config.host, (value) => setConfig(prev => ({ ...prev, host: value })), 'text', 'redis.example.com')}
                {renderField('Port', config.port, (value) => setConfig(prev => ({ ...prev, port: parseInt(value) })), 'number', '6379')}
              </>
            )}
          </div>

          {/* Authentication */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Lock size={16} />
              Authentication
            </h3>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Authentication Type</label>
              <select
                value={config.authType}
                onChange={(e) => setConfig(prev => ({ ...prev, authType: e.target.value as AuthMethod }))}
                className="input-field w-full"
              >
                {authMethods.map(method => (
                  <option key={method.id} value={method.id}>{method.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Secret Reference</label>
              <div className="relative">
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={config.secretReference || ''}
                  onChange={(e) => setConfig(prev => ({ ...prev, secretReference: e.target.value }))}
                  placeholder="devin-secret://integrations/..."
                  className="input-field w-full pr-10 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                🔒 Credentials are stored securely and never displayed in plain text
              </p>
            </div>
          </div>

          {/* Environments */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Cloud size={16} />
              Environments
            </h3>

            <div className="space-y-2">
              {(['development', 'staging', 'production'] as Environment[]).map((env) => (
                <button
                  key={env}
                  onClick={() => toggleEnvironment(env)}
                  className={`w-full flex items-center justify-between p-3 rounded-md border transition-colors ${
                    config.allowedEnvironments?.includes(env)
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <span className="text-sm font-medium text-foreground capitalize">{env}</span>
                  {config.allowedEnvironments?.includes(env) ? (
                    <CheckCircle size={20} className="text-success" />
                  ) : (
                    <div className="w-5 h-5 border-2 border-border rounded" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Test Connection */}
          <div className="card p-4 bg-background">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TestTube size={16} className="text-accent" />
                <span className="text-sm font-medium text-foreground">Test Connection</span>
              </div>
              {testResult === 'success' && (
                <span className="flex items-center gap-1 text-xs text-success">
                  <CheckCircle size={14} />
                  Connection successful
                </span>
              )}
              {testResult === 'error' && (
                <span className="flex items-center gap-1 text-xs text-critical">
                  <AlertCircle size={14} />
                  Connection failed
                </span>
              )}
            </div>
            <button
              onClick={handleTest}
              disabled={isTesting}
              className="w-full btn-secondary flex items-center justify-center gap-2"
            >
              {isTesting ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <TestTube size={16} />
                  Test Connection
                </>
              )}
            </button>
          </div>

          {/* Connected Applications */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Globe size={16} />
              Connected Applications
            </h3>

            {integration.connectedApps.length > 0 ? (
              <div className="space-y-2">
                {integration.connectedApps.map((app, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-background rounded-md">
                    <span className="text-sm text-foreground">{app}</span>
                    <span className="text-xs text-success flex items-center gap-1">
                      <CheckCircle size={12} />
                      Connected
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground text-sm">
                No applications are currently using this integration
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex items-center justify-between">
          <button
            onClick={onClose}
            className="btn-ghost"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="btn-primary flex items-center gap-2"
          >
            <Save size={16} />
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
}
