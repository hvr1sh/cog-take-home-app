export interface FeatureFlag {
  id: string;
  name: string;
  key: string;
  description: string;
  enabled: boolean;
  type: 'boolean' | 'percentage' | 'multivariate';
  rolloutPercentage?: number;
  conditions: Condition[];
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  environments: EnvironmentConfig[];
}

export interface Condition {
  type: 'user_id' | 'email' | 'custom' | 'country';
  operator: 'equals' | 'contains' | 'not_equals' | 'in_list';
  value: string;
}

export interface EnvironmentConfig {
  environment: 'development' | 'staging' | 'production';
  enabled: boolean;
  rolloutPercentage?: number;
}
