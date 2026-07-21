import { useState } from 'react';
import { mockTeamMembers } from '../../mockData';
import { TeamMember } from '../../types';
import { TeamMemberConfig } from '../types';
import { TeamPage } from './TeamPage';
import { MemberConfigDrawer } from './MemberConfigDrawer';
import { CheckCircle, AlertCircle } from 'lucide-react';

export function Team() {
  const [members, setMembers] = useState(mockTeamMembers);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [isConfigDrawerOpen, setIsConfigDrawerOpen] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const handleConfigureMember = (member: TeamMember) => {
    setSelectedMember(member);
    setIsConfigDrawerOpen(true);
  };

  const handleInviteMember = () => {
    setNotification({
      type: 'success',
      message: 'Invitation link copied to clipboard',
    });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleRemoveMember = (memberId: string) => {
    setMembers(prev => prev.filter(m => m.id !== memberId));
    setNotification({
      type: 'success',
      message: 'Team member removed successfully',
    });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveConfig = (config: TeamMemberConfig) => {
    setMembers(prev =>
      prev.map(member =>
        member.id === config.memberId
          ? {
              ...member,
              role: config.role,
              applications: config.applications,
            }
          : member
      )
    );
    setNotification({
      type: 'success',
      message: 'Member configuration saved successfully',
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
      <TeamPage
        members={members}
        onConfigureMember={handleConfigureMember}
        onInviteMember={handleInviteMember}
        onRemoveMember={handleRemoveMember}
      />

      {/* Configuration Drawer */}
      <MemberConfigDrawer
        member={selectedMember}
        isOpen={isConfigDrawerOpen}
        onClose={() => {
          setIsConfigDrawerOpen(false);
          setSelectedMember(null);
        }}
        onSave={handleSaveConfig}
      />
    </div>
  );
}