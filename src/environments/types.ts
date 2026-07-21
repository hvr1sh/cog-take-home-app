// From src/environments/, the app-level types live one level up at src/types.ts.
// Re-exported so sibling components can pull Environment and the config types
// from this single module (`isolatedModules` requires the `export type` form).
import type { Environment } from '../types';

export type { Environment };

export interface EnvironmentConfig {
  environmentId: string;
  region: string;
  resourceGroup: string;
  autoScaling: boolean;
  monitoring: boolean;
  retention: number;
  backup: boolean;
}

export interface EnvironmentStats {
  totalApps: number;
  activeApps: number;
  apiCalls: number;
  storage: string;
  uptime: string;
  lastDeployed: string;
}