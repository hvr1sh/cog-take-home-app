import { TeamMember } from '../../types';
import { Plus, Key, Mail, Building, CheckCircle, AlertCircle, Crown, ShieldCheck, Code, Eye, Users, X } from 'lucide-react';

interface TeamPageProps {
  members: TeamMember[];
  onConfigureMember: (member: TeamMember) => void;
  onInviteMember: () => void;
  onRemoveMember: (memberId: string) => void;
}

export function TeamPage({ members, onConfigureMember, onInviteMember, onRemoveMember }: TeamPageProps) {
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

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner':
        return 'text-accent';
      case 'admin':
        return 'text-success';
      case 'developer':
        return 'text-warning';
      case 'viewer':
        return 'text-muted-foreground';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    return status === 'active' ? 'text-success' : status === 'pending' ? 'text-warning' : 'text-muted-foreground';
  };

  const getStatusBg = (status: string) => {
    return status === 'active' ? 'bg-success/10' : status === 'pending' ? 'bg-warning/10' : 'bg-muted-foreground/10';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Team Access</h1>
          <p className="text-muted-foreground">Manage team members, roles, and permissions</p>
        </div>
        <button
          onClick={onInviteMember}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-accent hover:bg-accent-foreground text-accent-foreground transition-colors"
        >
          <Plus size={16} strokeWidth={1.5} />
          Invite Member
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        <div className="border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Total Members</span>
            <Users size={16} strokeWidth={1.5} className="text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold text-foreground">{members.length}</div>
        </div>
        <div className="border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Active</span>
            <CheckCircle size={16} strokeWidth={1.5} className="text-success" />
          </div>
          <div className="text-2xl font-bold text-foreground">
            {members.filter(m => m.status === 'active').length}
          </div>
        </div>
        <div className="border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Pending</span>
            <AlertCircle size={16} strokeWidth={1.5} className="text-warning" />
          </div>
          <div className="text-2xl font-bold text-foreground">
            {members.filter(m => m.status === 'pending').length}
          </div>
        </div>
        <div className="border bg-card p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Departments</span>
            <Building size={16} strokeWidth={1.5} className="text-muted-foreground" />
          </div>
          <div className="text-2xl font-bold text-foreground">
            {new Set(members.map(m => m.department)).size}
          </div>
        </div>
      </div>

      {/* Team Members Table */}
      <div className="border border-border">
        <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-border bg-muted text-xs font-medium text-muted-foreground uppercase tracking-wider">
          <div className="col-span-4">Member</div>
          <div className="col-span-2">Role</div>
          <div className="col-span-2">Department</div>
          <div className="col-span-2">Applications</div>
          <div className="col-span-1">Status</div>
          <div className="col-span-1" />
        </div>

        {members.map((member) => (
          <div
            key={member.id}
            className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-border hover:bg-muted transition-colors items-center"
          >
            {/* Member */}
            <div className="col-span-4 flex items-center gap-3">
              <div className="w-10 h-10 border border-border flex items-center justify-center bg-muted-foreground text-foreground font-mono text-xs">
                {getInitials(member.name)}
              </div>
              <div>
                <div className="font-medium text-foreground">{member.name}</div>
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <Mail size={12} strokeWidth={1.5} />
                  {member.email}
                </div>
              </div>
            </div>

            {/* Role */}
            <div className="col-span-2 flex items-center gap-2">
              <div className={`p-1.5 border border-border ${getRoleColor(member.role)}`}>
                {getRoleIcon(member.role)}
              </div>
              <span className="text-sm capitalize text-foreground">{member.role}</span>
            </div>

            {/* Department */}
            <div className="col-span-2 flex items-center gap-2 text-sm text-foreground">
              <Building size={14} strokeWidth={1.5} className="text-muted-foreground" />
              {member.department}
            </div>

            {/* Applications */}
            <div className="col-span-2">
              <div className="text-sm text-foreground">
                {member.applications?.length || 0} apps
              </div>
              <div className="text-xs text-muted-foreground">
                {member.applications?.slice(0, 2).join(', ')}
                {member.applications && member.applications.length > 2 && '...'}
              </div>
            </div>

            {/* Status */}
            <div className="col-span-1">
              <div className={`px-2 py-1 text-xs font-medium ${getStatusBg(member.status)} ${getStatusColor(member.status)}`}>
                {member.status}
              </div>
            </div>

            {/* Actions */}
            <div className="col-span-1 flex items-center justify-end">
              <button
                onClick={() => onConfigureMember(member)}
                className="p-2 hover:bg-muted-foreground transition-colors"
                title="Configure"
              >
                <Key size={16} strokeWidth={1.5} />
              </button>
              <button
                onClick={() => onRemoveMember(member.id)}
                className="p-2 hover:bg-muted-foreground transition-colors text-critical"
                title="Remove"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Role Legend */}
      <div className="mt-8 border-t border-border pt-8">
        <h2 className="text-xl font-semibold text-foreground mb-4">Role Permissions</h2>
        <div className="grid grid-cols-4 gap-4">
          <div className="border border-border p-4">
            <div className="flex items-center gap-2 mb-2">
              <Crown size={16} strokeWidth={1.5} className="text-accent" />
              <span className="font-medium text-foreground">Owner</span>
            </div>
            <p className="text-sm text-muted-foreground">Full access to all resources and team management</p>
          </div>
          <div className="border border-border p-4">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck size={16} strokeWidth={1.5} className="text-success" />
              <span className="font-medium text-foreground">Admin</span>
            </div>
            <p className="text-sm text-muted-foreground">Can manage applications and invite team members</p>
          </div>
          <div className="border border-border p-4">
            <div className="flex items-center gap-2 mb-2">
              <Code size={16} strokeWidth={1.5} className="text-warning" />
              <span className="font-medium text-foreground">Developer</span>
            </div>
            <p className="text-sm text-muted-foreground">Can build and deploy assigned applications</p>
          </div>
          <div className="border border-border p-4">
            <div className="flex items-center gap-2 mb-2">
              <Eye size={16} strokeWidth={1.5} className="text-muted-foreground" />
              <span className="font-medium text-foreground">Viewer</span>
            </div>
            <p className="text-sm text-muted-foreground">Read-only access to assigned applications</p>
          </div>
        </div>
      </div>
    </div>
  );
}