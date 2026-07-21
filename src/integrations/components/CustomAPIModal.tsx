import { useState } from 'react';
import { CustomAPIIntegration, Environment, AuthMethod } from '../types';
import { authMethods } from '../mockData';
import { 
  X, 
  Plus, 
  Save, 
  Lock, 
  Globe, 
  Eye, 
  EyeOff,
  TestTube,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Trash2
} from 'lucide-react';

interface CustomAPIModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (integration: CustomAPIIntegration) => void;
}

export function CustomAPIModal({ isOpen, onClose, onSave }: CustomAPIModalProps) {
  const [formData, setFormData] = useState<CustomAPIIntegration>({
    id: '',
    name: '',
    baseUrl: '',
    authType: 'api_key',
    headers: {},
    allowedEnvironments: ['development'],
  });
  const [showSecret, setShowSecret] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [customHeaders, setCustomHeaders] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }]);

  if (!isOpen) return null;

  const handleSave = () => {
    const integration: CustomAPIIntegration = {
      ...formData,
      id: `custom-${Date.now()}`,
      headers: Object.fromEntries(
        customHeaders
          .filter(h => h.key && h.value)
          .map(h => [h.key, h.value])
      ),
    };
    onSave(integration);
    onClose();
    // Reset form
    setFormData({
      id: '',
      name: '',
      baseUrl: '',
      authType: 'api_key',
      headers: {},
      allowedEnvironments: ['development'],
    });
    setCustomHeaders([{ key: '', value: '' }]);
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
    setFormData(prev => ({
      ...prev,
      allowedEnvironments: prev.allowedEnvironments?.includes(env)
        ? prev.allowedEnvironments.filter(e => e !== env)
        : [...(prev.allowedEnvironments || []), env],
    }));
  };

  const addCustomHeader = () => {
    setCustomHeaders(prev => [...prev, { key: '', value: '' }]);
  };

  const removeCustomHeader = (index: number) => {
    setCustomHeaders(prev => prev.filter((_, i) => i !== index));
  };

  const updateCustomHeader = (index: number, field: 'key' | 'value', value: string) => {
    setCustomHeaders(prev =>
      prev.map((header, i) =>
        i === index ? { ...header, [field]: value } : header
      )
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4">
      <div className="w-full max-w-2xl border border-border bg-background rounded-lg flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
              <Globe size={20} className="text-accent" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">Add Custom REST API</h2>
              <p className="text-sm text-muted-foreground">Configure a custom API integration</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-border rounded-md transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Basic Settings */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Globe size={16} />
              Basic Settings
            </h3>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Integration Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="My Custom API"
                className="input-field w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1">Base URL</label>
              <input
                type="text"
                value={formData.baseUrl}
                onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
                placeholder="https://api.example.com"
                className="input-field w-full"
              />
            </div>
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
                value={formData.authType}
                onChange={(e) => setFormData(prev => ({ ...prev, authType: e.target.value as AuthMethod }))}
                className="input-field w-full"
              >
                {authMethods.map(method => (
                  <option key={method.id} value={method.id}>{method.name}</option>
                ))}
              </select>
            </div>

            {formData.authType === 'api_key' && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1">API Key</label>
                <div className="relative">
                  <input
                    type={showSecret ? 'text' : 'password'}
                    value={formData.headers?.['Authorization']?.replace('Bearer ', '') || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      headers: { ...(prev.headers || {}), Authorization: `Bearer ${e.target.value}` }
                    }))}
                    placeholder="Enter your API key"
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
              </div>
            )}

            {formData.authType === 'basic_auth' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Username</label>
                  <input
                    type="text"
                    value={formData.headers?.['username'] || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      headers: { ...(prev.headers || {}), username: e.target.value }
                    }))}
                    placeholder="Enter username"
                    className="input-field w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1">Password</label>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      value={formData.headers?.['password'] || ''}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        headers: { ...(prev.headers || {}), password: e.target.value }
                      }))}
                      placeholder="Enter password"
                      className="input-field w-full pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Custom Headers */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Lock size={16} />
                Custom Headers
              </h3>
              <button
                onClick={addCustomHeader}
                className="btn-ghost text-xs flex items-center gap-1"
              >
                <Plus size={14} />
                Add Header
              </button>
            </div>

            <div className="space-y-2">
              {customHeaders.map((header, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={header.key}
                    onChange={(e) => updateCustomHeader(index, 'key', e.target.value)}
                    placeholder="Header name"
                    className="input-field flex-1 text-sm"
                  />
                  <input
                    type="text"
                    value={header.value}
                    onChange={(e) => updateCustomHeader(index, 'value', e.target.value)}
                    placeholder="Header value"
                    className="input-field flex-1 text-sm"
                  />
                  <button
                    onClick={() => removeCustomHeader(index)}
                    className="p-2 hover:bg-border rounded-md transition-colors text-critical"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Environments */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Globe size={16} />
              Environments
            </h3>

            <div className="space-y-2">
              {(['development', 'staging', 'production'] as Environment[]).map((env) => (
                <button
                  key={env}
                  onClick={() => toggleEnvironment(env)}
                  className={`w-full flex items-center justify-between p-3 rounded-md border transition-colors ${
                    formData.allowedEnvironments?.includes(env)
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <span className="text-sm font-medium text-foreground capitalize">{env}</span>
                  {formData.allowedEnvironments?.includes(env) ? (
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
              disabled={isTesting || !formData.baseUrl}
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
            disabled={!formData.name || !formData.baseUrl}
            className="btn-primary flex items-center gap-2"
          >
            <Save size={16} />
            Add Integration
          </button>
        </div>
      </div>
    </div>
  );
}
