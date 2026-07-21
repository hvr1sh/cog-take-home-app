import { useState, useEffect } from 'react';
import { TeamMember } from '../../types';
import { TeamMemberConfig } from '../types';
import { X, Crown, ShieldCheck, Code, Eye, CheckCircle, Building, Key, Shield, Users } from 'lucide-react';

interface MemberConfigDrawerProps {
  member: TeamMember | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (config: TeamMemberConfig) => void;
}

export function MemberConfigDrawer({ member, isOpen, onClose, onSave }: MemberConfigDrawerProps) {
  const [config, setConfig] = useState<TeamMemberConfig>({
    memberId: '',
    role: 'viewer',
    applications: [],
    permissions: {
      canDeploy: false,
      canConfigure: false,
      canManageTeam: false,
    },
  });

  useEffect(() => {
    if (member) {
      setConfig({
        memberId: member.id,
        role: member.role,
        applications: member.applications || [],
        permissions: {
          canDeploy: member.role === 'owner' || member.role === 'admin' || member.role === 'developer',
          canConfigure: member.role === 'owner' || member.role === 'admin',
          canManageTeam: member.role === 'owner',
        },
      });
    }
  }, [member]);

  const handleSave = () => {
    onSave(config);
    onClose();
  };

  const toggleApplication = (appId: string) => {
    setConfig(prev => ({
      ...prev,
      applications: prev.applications.includes(appId)
        ? prev.applications.filter(id => id !== appId)
        : [...prev.applications, appId],
    }));
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'owner':
        return <Crown size={20} strokeWidth={1.5} />;
      case 'admin':
        return <ShieldCheck size={20} strokeWidth={1.5} />;
      case 'developer':
        return <Code size={20} strokeWidth={1.5} />;
      case 'viewer':
        return <Eye size={20} strokeWidth={1.5} />;
      default:
        return <Users size={20} strokeWidth={1.5} />;
    }
  };

  if (!isOpen || !member) return null;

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
              <Key size={20} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Configure Member</h2>
              <p className="text-sm text-muted-foreground">{member.name}</p>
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
          {/* Role */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Shield size={16} strokeWidth={1.5} />
              Role
            </label>
            {/* getRoleIcon was defined but never rendered; surfacing the
                selected role's glyph beside the control is its obvious use. */}
            <div className="flex items-center gap-3">
              <span className="shrink-0 text-muted-foreground">
                {getRoleIcon(config.role)}
              </span>
              <select
                value={config.role}
                onChange={(e) => setConfig({ ...config, role: e.target.value as any })}
                className="w-full bg-input border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:border-ring"
              >
                <option value="owner">Owner</option>
                <option value="admin">Admin</option>
                <option value="developer">Developer</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
          </div>

          {/* Department */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Building size={16} strokeWidth={1.5} />
              Department
            </label>
            <input
              type="text"
              value={member.department || ''}
              disabled
              className="w-full bg-input border border-border px-3 py-2 text-sm text-muted-foreground cursor-not-allowed"
            />
          </div>

          {/* Applications */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Code size={16} strokeWidth={1.5} />
              Application Access
            </label>
            <div className="space-y-2">
              {['kyc-review', 'refunds', 'feature-flags'].map((appId) => (
                <label
                  key={appId}
                  className="flex items-center gap-3 p-3 border border-border cursor-pointer hover:bg-muted transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={config.applications.includes(appId)}
                    onChange={() => toggleApplication(appId)}
                    className="w-4 h-4 bg-input border border-border focus:outline-none focus:border-ring"
                  />
                  <span className="text-sm text-foreground capitalize">{appId.replace('-', ' ')}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Permissions */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
              <Key size={16} strokeWidth={1.5} />
              Permissions
            </label>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border border-border">
                <div>
                  <div className="text-sm font-medium text-foreground">Can Deploy</div>
                  <div className="text-xs text-muted-foreground">Ability to deploy applications</div>
                </div>
                <button
                  onClick={() => setConfig({ ...config, permissions: { ...config.permissions, canDeploy: !config.permissions.canDeploy } })}
                  className={`w-12 h-6 transition-colors ${
                    config.permissions.canDeploy ? 'bg-success' : 'bg-muted-foreground'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-background transition-transform ${
                      config.permissions.canDeploy ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between p-3 border border-border">
                <div>
                  <div className="text-sm font-medium text-foreground">Can Configure</div>
                  <div className="text-xs text-muted-foreground">Ability to configure environments</div>
                </div>
                <button
                  onClick={() => setConfig({ ...config, permissions: { ...config.permissions, canConfigure: !config.permissions.canConfigure } })}
                  className={`w-12 h-6 transition-colors ${
                    config.permissions.canConfigure ? 'bg-success' : 'bg-muted-foreground'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-background transition-transform ${
                      config.permissions.canConfigure ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
              <div className="flex items-center justify-between p-3 border border-border">
                <div>
                  <div className="text-sm font-medium text-foreground">Can Manage Team</div>
                  <div className="text-xs text-muted-foreground">Ability to invite and remove members</div>
                </div>
                <button
                  onClick={() => setConfig({ ...config, permissions: { ...config.permissions, canManageTeam: !config.permissions.canManageTeam } })}
                  className={`w-12 h-6 transition-colors ${
                    config.permissions.canManageTeam ? 'bg-success' : 'bg-muted-foreground'
                  }`}
                >
                  <div
                    className={`w-5 h-5 bg-background transition-transform ${
                      config.permissions.canManageTeam ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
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
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}