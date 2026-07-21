import { FeatureFlag } from './types';

export const mockFeatureFlags: FeatureFlag[] = [
  {
    id: '1',
    name: 'New Dashboard Design',
    key: 'new_dashboard_design',
    description: 'Enable the new dashboard UI for selected users',
    enabled: true,
    type: 'percentage',
    rolloutPercentage: 25,
    conditions: [
      {
        type: 'email',
        operator: 'contains',
        value: '@company.com',
      },
    ],
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-15T10:30:00Z',
    createdBy: 'John Doe',
    environments: [
      {
        environment: 'development',
        enabled: true,
        rolloutPercentage: 100,
      },
      {
        environment: 'staging',
        enabled: true,
        rolloutPercentage: 50,
      },
      {
        environment: 'production',
        enabled: true,
        rolloutPercentage: 25,
      },
    ],
  },
  {
    id: '2',
    name: 'Enhanced Security Flow',
    key: 'enhanced_security_flow',
    description: 'Additional security verification for high-value transactions',
    enabled: true,
    type: 'boolean',
    conditions: [
      {
        type: 'custom',
        operator: 'equals',
        value: 'high_value_user',
      },
    ],
    createdAt: '2024-01-08T14:30:00Z',
    updatedAt: '2024-01-12T11:20:00Z',
    createdBy: 'Jane Smith',
    environments: [
      {
        environment: 'development',
        enabled: true,
      },
      {
        environment: 'staging',
        enabled: true,
      },
      {
        environment: 'production',
        enabled: false,
      },
    ],
  },
  {
    id: '3',
    name: 'Real-time Notifications',
    key: 'realtime_notifications',
    description: 'Enable real-time push notifications for all users',
    enabled: false,
    type: 'boolean',
    conditions: [],
    createdAt: '2024-01-05T16:00:00Z',
    updatedAt: '2024-01-05T16:00:00Z',
    createdBy: 'Mike Johnson',
    environments: [
      {
        environment: 'development',
        enabled: true,
      },
      {
        environment: 'staging',
        enabled: false,
      },
      {
        environment: 'production',
        enabled: false,
      },
    ],
  },
  {
    id: '4',
    name: 'Advanced Analytics',
    key: 'advanced_analytics',
    description: 'Advanced analytics dashboard for enterprise customers',
    enabled: true,
    type: 'multivariate',
    conditions: [
      {
        type: 'custom',
        operator: 'equals',
        value: 'enterprise_customer',
      },
    ],
    createdAt: '2024-01-01T10:00:00Z',
    updatedAt: '2024-01-14T09:45:00Z',
    createdBy: 'Sarah Williams',
    environments: [
      {
        environment: 'development',
        enabled: true,
      },
      {
        environment: 'staging',
        enabled: true,
      },
      {
        environment: 'production',
        enabled: true,
      },
    ],
  },
  {
    id: '5',
    name: 'Beta API Access',
    key: 'beta_api_access',
    description: 'Grant access to beta API endpoints for selected partners',
    enabled: true,
    type: 'percentage',
    rolloutPercentage: 10,
    conditions: [
      {
        type: 'email',
        operator: 'in_list',
        value: 'partner1.com,partner2.com,partner3.com',
      },
    ],
    createdAt: '2024-01-12T13:15:00Z',
    updatedAt: '2024-01-15T08:00:00Z',
    createdBy: 'Tom Brown',
    environments: [
      {
        environment: 'development',
        enabled: true,
        rolloutPercentage: 100,
      },
      {
        environment: 'staging',
        enabled: true,
        rolloutPercentage: 25,
      },
      {
        environment: 'production',
        enabled: true,
        rolloutPercentage: 10,
      },
    ],
  },
  {
    id: '6',
    name: 'Mobile App Redesign',
    key: 'mobile_app_redesign',
    description: 'New mobile app interface with improved navigation',
    enabled: true,
    type: 'percentage',
    rolloutPercentage: 5,
    conditions: [
      {
        type: 'custom',
        operator: 'equals',
        value: 'mobile_user',
      },
    ],
    createdAt: '2024-01-11T11:00:00Z',
    updatedAt: '2024-01-15T09:00:00Z',
    createdBy: 'Lisa Chen',
    environments: [
      {
        environment: 'development',
        enabled: true,
        rolloutPercentage: 100,
      },
      {
        environment: 'staging',
        enabled: true,
        rolloutPercentage: 15,
      },
      {
        environment: 'production',
        enabled: true,
        rolloutPercentage: 5,
      },
    ],
  },
  {
    id: '7',
    name: 'AI-Powered Recommendations',
    key: 'ai_recommendations',
    description: 'Machine learning-based product recommendations',
    enabled: false,
    type: 'percentage',
    rolloutPercentage: 0,
    conditions: [],
    createdAt: '2024-01-09T15:30:00Z',
    updatedAt: '2024-01-09T15:30:00Z',
    createdBy: 'David Park',
    environments: [
      {
        environment: 'development',
        enabled: true,
        rolloutPercentage: 100,
      },
      {
        environment: 'staging',
        enabled: false,
        rolloutPercentage: 0,
      },
      {
        environment: 'production',
        enabled: false,
        rolloutPercentage: 0,
      },
    ],
  },
  {
    id: '8',
    name: 'Dark Mode',
    key: 'dark_mode',
    description: 'Dark theme support for the application',
    enabled: true,
    type: 'boolean',
    conditions: [],
    createdAt: '2024-01-02T08:00:00Z',
    updatedAt: '2024-01-10T14:00:00Z',
    createdBy: 'Emma Wilson',
    environments: [
      {
        environment: 'development',
        enabled: true,
      },
      {
        environment: 'staging',
        enabled: true,
      },
      {
        environment: 'production',
        enabled: true,
      },
    ],
  },
];
