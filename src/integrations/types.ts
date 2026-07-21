export type IntegrationCategory = 
  | 'database' 
  | 'payment' 
  | 'api' 
  | 'cache' 
  | 'cloud' 
  | 'communication' 
  | 'development';

export type IntegrationStatus = 'connected' | 'disconnected' | 'error';

export type Environment = 'development' | 'staging' | 'production';

export type AuthMethod = 
  | 'api_key' 
  | 'oauth' 
  | 'basic_auth' 
  | 'service_account' 
  | 'jwt' 
  | 'certificate';

export interface Integration {
  id: string;
  name: string;
  category: IntegrationCategory;
  status: IntegrationStatus;
  environment: Environment;
  authMethod: AuthMethod;
  lastConnectionCheck: string;
  connectedApps: string[];
  icon: string;
  color: string;
}

export interface IntegrationConfig {
  integrationId: string;
  host?: string;
  port?: number;
  database?: string;
  apiBaseUrl?: string;
  authType: AuthMethod;
  secretReference?: string;
  allowedEnvironments: Environment[];
  additionalConfig?: Record<string, string>;
}

export interface CustomAPIIntegration {
  id: string;
  name: string;
  baseUrl: string;
  authType: AuthMethod;
  headers?: Record<string, string>;
  allowedEnvironments: Environment[];
}