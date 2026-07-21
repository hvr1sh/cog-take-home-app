import { App, Integration, Environment, ChatMessage, TeamMember } from './types';

export const mockApps: App[] = [
  {
    id: 'kyc-review',
    name: 'KYC Review',
    icon: '🔍',
    description: 'Review and approve customer KYC submissions',
    status: 'active',
    lastModified: '2024-01-15T10:30:00Z',
  },
  {
    id: 'refunds',
    name: 'Refunds',
    icon: '💰',
    description: 'Process and manage refund requests',
    status: 'active',
    lastModified: '2024-01-14T15:45:00Z',
  },
  {
    id: 'feature-flags',
    name: 'Feature Flags',
    icon: '🚩',
    description: 'Manage feature flags and rollouts',
    status: 'active',
    lastModified: '2024-01-13T09:20:00Z',
  },
];

export const mockIntegrations: Integration[] = [
  {
    id: 'postgres-main',
    name: 'PostgreSQL - Main',
    type: 'database',
    status: 'connected',
    lastSync: '2024-01-15T11:00:00Z',
  },
  {
    id: 'stripe-payments',
    name: 'Stripe Payments',
    type: 'payment',
    status: 'connected',
    lastSync: '2024-01-15T10:55:00Z',
  },
  {
    id: 'auth0',
    name: 'Auth0',
    type: 'auth',
    status: 'connected',
    lastSync: '2024-01-15T10:50:00Z',
  },
  {
    id: 'plaid-api',
    name: 'Plaid API',
    type: 'api',
    status: 'error',
    lastSync: '2024-01-14T16:30:00Z',
  },
  {
    id: 'redis-cache',
    name: 'Redis Cache',
    type: 'database',
    status: 'disconnected',
  },
];

export const mockEnvironments: Environment[] = [
  {
    id: 'dev',
    name: 'Development',
    type: 'development',
    status: 'active',
    region: 'us-east-1',
    resourceGroup: 'dev-resources',
    autoScaling: false,
    monitoring: true,
    retention: 7,
    backup: true,
    lastDeployed: '2024-01-15T10:30:00Z',
  },
  {
    id: 'staging',
    name: 'Staging',
    type: 'staging',
    status: 'active',
    region: 'us-east-1',
    resourceGroup: 'staging-resources',
    autoScaling: true,
    monitoring: true,
    retention: 14,
    backup: true,
    lastDeployed: '2024-01-14T15:45:00Z',
  },
  {
    id: 'prod',
    name: 'Production',
    type: 'production',
    status: 'active',
    region: 'us-west-2',
    resourceGroup: 'prod-resources',
    autoScaling: true,
    monitoring: true,
    retention: 30,
    backup: true,
    lastDeployed: '2024-01-13T09:20:00Z',
  },
];

export const mockEnvironmentStats: Record<string, { totalApps: number; activeApps: number; apiCalls: number; storage: string; uptime: string; lastDeployed: string }> = {
  dev: {
    totalApps: 12,
    activeApps: 8,
    apiCalls: 45000,
    storage: '45 GB',
    uptime: '99.9%',
    lastDeployed: '2024-01-15T10:30:00Z',
  },
  staging: {
    totalApps: 12,
    activeApps: 10,
    apiCalls: 120000,
    storage: '120 GB',
    uptime: '99.95%',
    lastDeployed: '2024-01-14T15:45:00Z',
  },
  prod: {
    totalApps: 12,
    activeApps: 12,
    apiCalls: 450000,
    storage: '450 GB',
    uptime: '99.99%',
    lastDeployed: '2024-01-13T09:20:00Z',
  },
};

export const mockChatMessages: ChatMessage[] = [
  {
    id: '1',
    role: 'user',
    content: 'Add a filter to show only high-risk KYC submissions',
    timestamp: '2024-01-15T10:30:00Z',
  },
  {
    id: '2',
    role: 'assistant',
    content: 'I\'ll add a risk level filter to the KYC Review Queue. Here are the changes I\'ll make:',
    timestamp: '2024-01-15T10:30:15Z',
    codeChanges: [
      {
        id: 'change-1',
        file: 'src/applications/kyc-review/components/KYCList.tsx',
        description: 'Add risk level filter dropdown',
        before: '',
        after: '// Risk filter implementation',
        status: 'pending',
      },
    ],
  },
];

export const mockTeamMembers: TeamMember[] = [
  {
    id: '1',
    name: 'John Doe',
    email: 'john.doe@company.com',
    role: 'owner',
    status: 'active',
    department: 'Engineering',
    lastActive: '2024-01-15T10:30:00Z',
    applications: ['kyc-review', 'refunds', 'feature-flags'],
  },
  {
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@company.com',
    role: 'admin',
    status: 'active',
    department: 'Engineering',
    lastActive: '2024-01-15T09:45:00Z',
    applications: ['kyc-review', 'refunds'],
  },
  {
    id: '3',
    name: 'Mike Johnson',
    email: 'mike.johnson@company.com',
    role: 'developer',
    status: 'active',
    department: 'Engineering',
    lastActive: '2024-01-14T16:20:00Z',
    applications: ['feature-flags'],
  },
  {
    id: '4',
    name: 'Sarah Williams',
    email: 'sarah.williams@company.com',
    role: 'developer',
    status: 'active',
    department: 'Product',
    lastActive: '2024-01-15T08:00:00Z',
    applications: ['kyc-review'],
  },
  {
    id: '5',
    name: 'Tom Brown',
    email: 'tom.brown@company.com',
    role: 'viewer',
    status: 'pending',
    department: 'Operations',
    lastActive: null,
    applications: [],
  },
];
