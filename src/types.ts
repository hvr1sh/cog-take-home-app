export type AppId = 'kyc-review' | 'refunds' | 'feature-flags';

export type BuilderView = 'code' | 'preview' | 'changes';

export interface App {
  id: AppId;
  name: string;
  icon: string;
  description: string;
  status: 'active' | 'draft' | 'archived';
  lastModified: string;
}

export interface Integration {
  id: string;
  name: string;
  type: 'database' | 'api' | 'auth' | 'payment';
  status: 'connected' | 'disconnected' | 'error';
  lastSync?: string;
}

export interface Environment {
  id: string;
  name: string;
  type: 'development' | 'staging' | 'production';
  status: 'active' | 'inactive';
  region?: string;
  resourceGroup?: string;
  autoScaling?: boolean;
  monitoring?: boolean;
  retention?: number;
  backup?: boolean;
  lastDeployed?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'developer' | 'viewer';
  status: 'active' | 'inactive' | 'pending';
  avatar?: string;
  department?: string;
  /** null for members who have been invited but never signed in. */
  lastActive?: string | null;
  applications?: string[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  codeChanges?: CodeChange[];
}

export interface CodeChange {
  id: string;
  file: string;
  description: string;
  before: string;
  after: string;
  status: 'pending' | 'applied' | 'rejected';
}

export interface AppState {
  currentApp: AppId | null;
  currentView: BuilderView;
  apps: App[];
  integrations: Integration[];
  environments: Environment[];
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  isLoading: boolean;
}
