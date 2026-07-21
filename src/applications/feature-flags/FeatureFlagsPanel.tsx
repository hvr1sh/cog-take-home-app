import { useState } from 'react';
import { useFeatureFlags } from './hooks/useFeatureFlags';
import { StatBand, StatTile } from '../../components/StatTile';
import { 
  Search, 
  Plus, 
  ToggleLeft, 
  ToggleRight, 
  MoreVertical, 
  Settings,
  Copy,
  Edit,
  Trash2,
  Percent,
  Layers,
  Shield,
  Sliders
} from 'lucide-react';

export function FeatureFlagsPanel() {
  const { flags, loading, error } = useFeatureFlags();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'boolean' | 'percentage' | 'multivariate'>('all');
  const [environmentFilter, setEnvironmentFilter] = useState<'all' | 'development' | 'staging' | 'production'>('all');

  const filteredFlags = flags.filter(flag => {
    const matchesSearch = 
      flag.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flag.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flag.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = typeFilter === 'all' || flag.type === typeFilter;
    
    const matchesEnvironment = environmentFilter === 'all' || 
      flag.environments.some(env => env.environment === environmentFilter && env.enabled);

    return matchesSearch && matchesType && matchesEnvironment;
  });

  const typeIcons = {
    boolean: ToggleLeft,
    percentage: Percent,
    multivariate: Layers,
  };

  const typeColors = {
    boolean: 'text-accent',
    percentage: 'text-warning',
    multivariate: 'text-success',
  };

  const toggleFlag = (flagId: string) => {
    // Implementation would call API
    console.log(`Toggling flag ${flagId}`);
  };

  const toggleEnvironment = (flagId: string, environment: string) => {
    // Implementation would call API
    console.log(`Toggling environment ${environment} for flag ${flagId}`);
  };

  const updateRolloutPercentage = (flagId: string, environment: string, newPercentage: number) => {
    // Implementation would call API
    console.log(`Updating rollout for ${flagId} in ${environment} to ${newPercentage}%`);
  };

  const copyKey = (key: string) => {
    navigator.clipboard.writeText(key);
  };

  const enabledCount = flags.filter(f => f.enabled).length;
  const percentageFlags = flags.filter(f => f.type === 'percentage').length;

  if (loading) return <div className="flex items-center justify-center h-64">Loading...</div>;
  if (error) return <div className="flex items-center justify-center h-64 text-critical">Error: {error.message}</div>;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <StatBand>
        <StatTile
          label="Total Flags"
          value={flags.length}
          icon={Layers}
          note="Active feature flags"
        />
        <StatTile
          label="Enabled"
          value={enabledCount}
          icon={ToggleRight}
          note={
            flags.length > 0
              ? `${Math.round((enabledCount / flags.length) * 100)}% of total`
              : '—'
          }
          noteTone="success"
        />
        <StatTile
          label="Percentage Rollouts"
          value={percentageFlags}
          icon={Percent}
          note="Gradual rollouts"
        />
        <StatTile label="Environments" value={3} icon={Shield} note="Dev, Staging, Prod" />
      </StatBand>

      {/* Filters */}
      <div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search flags by name, key, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-compact w-full pl-9"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="input-compact"
              >
                <option value="all">All Types</option>
                <option value="boolean">Boolean</option>
                <option value="percentage">Percentage</option>
                <option value="multivariate">Multivariate</option>
              </select>
              
              <select
                value={environmentFilter}
                onChange={(e) => setEnvironmentFilter(e.target.value as any)}
                className="input-compact"
              >
                <option value="all">All Environments</option>
                <option value="development">Development</option>
                <option value="staging">Staging</option>
                <option value="production">Production</option>
              </select>
            </div>
          </div>
          
          <button className="btn-primary flex items-center gap-2 ml-4">
            <Plus size={16} />
            Create Flag
          </button>
        </div>
      </div>

      {/* Flags List */}
      <div className="space-y-3">
        {filteredFlags.map((flag) => {
          const TypeIcon = typeIcons[flag.type];
          
          return (
            <div key={flag.id} className="card p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <button
                    onClick={() => toggleFlag(flag.id)}
                    className="mt-1"
                  >
                    {flag.enabled ? (
                      <ToggleRight size={24} className="text-success" />
                    ) : (
                      <ToggleLeft size={24} className="text-muted-foreground" />
                    )}
                  </button>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-foreground">{flag.name}</h3>
                      <span className={`flex items-center gap-1 text-xs ${typeColors[flag.type]}`}>
                        <TypeIcon size={14} />
                        {flag.type}
                      </span>
                      {flag.enabled ? (
                        <span className="badge badge-success">Enabled</span>
                      ) : (
                        <span className="badge badge-error">Disabled</span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2">
                      <code className="text-xs bg-background px-2 py-1 rounded text-accent font-mono">
                        {flag.key}
                      </code>
                      <button
                        onClick={() => copyKey(flag.key)}
                        className="p-1 hover:bg-border rounded transition-colors"
                        title="Copy key"
                      >
                        <Copy size={12} className="text-muted-foreground" />
                      </button>
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-3">{flag.description}</p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                      <span>Created by {flag.createdBy}</span>
                      <span>•</span>
                      <span>Updated {new Date(flag.updatedAt).toLocaleDateString()}</span>
                      {flag.type === 'percentage' && flag.rolloutPercentage && (
                        <>
                          <span>•</span>
                          <span className="text-accent">{flag.rolloutPercentage}% rollout</span>
                        </>
                      )}
                    </div>
                    
                    {/* Environment Configuration */}
                    <div className="space-y-2">
                      {flag.environments.map((env) => (
                        <div key={env.environment} className="flex items-center gap-4 p-2 bg-background rounded">
                          <button
                            onClick={() => toggleEnvironment(flag.id, env.environment)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                              env.enabled
                                ? 'bg-success/20 text-success'
                                : 'bg-border text-muted-foreground'
                            }`}
                          >
                            {env.environment.charAt(0).toUpperCase() + env.environment.slice(1)}
                          </button>
                          
                          {flag.type === 'percentage' && env.enabled && (
                            <div className="flex items-center gap-2 flex-1">
                              <Sliders size={14} className="text-muted-foreground" />
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={env.rolloutPercentage || 0}
                                onChange={(e) => updateRolloutPercentage(flag.id, env.environment, parseInt(e.target.value))}
                                className="flex-1 h-2 bg-border rounded-lg appearance-none cursor-pointer"
                              />
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={env.rolloutPercentage || 0}
                                  onChange={(e) => updateRolloutPercentage(flag.id, env.environment, parseInt(e.target.value))}
                                  className="w-16 input-field text-center text-xs"
                                />
                                <span className="text-xs text-muted-foreground">%</span>
                              </div>
                            </div>
                          )}
                          
                          {flag.type !== 'percentage' && env.enabled && (
                            <span className="text-xs text-success flex items-center gap-1">
                              <Shield size={12} />
                              Active
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button className="btn-ghost p-2" title="Settings">
                    <Settings size={16} />
                  </button>
                  <button className="btn-ghost p-2" title="Edit">
                    <Edit size={16} />
                  </button>
                  <button className="btn-ghost p-2 text-critical" title="Delete">
                    <Trash2 size={16} />
                  </button>
                  <button className="btn-ghost p-2" title="More">
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {filteredFlags.length === 0 && (
          <div className="card p-12 text-center">
            <Shield size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No feature flags found matching your filters</p>
          </div>
        )}
      </div>
    </div>
  );
}
