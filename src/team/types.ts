// From src/team/, the app-level types live one level up at src/types.ts.
// Re-exported so sibling components can pull TeamMember and the local types
// from this single module (`isolatedModules` requires the `export type` form).
import type { TeamMember } from '../types';

export type { TeamMember };

export interface TeamMemberConfig {
  memberId: string;
  role: 'owner' | 'admin' | 'developer' | 'viewer';
  applications: string[];
  permissions: {
    canDeploy: boolean;
    canConfigure: boolean;
    canManageTeam: boolean;
  };
}