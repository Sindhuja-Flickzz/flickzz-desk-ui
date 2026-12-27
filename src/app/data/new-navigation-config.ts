export interface NewNavigationFeature {
  key: string;
  label: string;
  icon: string;
  description: string;
  route?: string;
}

export interface NewNavigationItem {
  key: string;
  label: string;
  icon: string;
  description?: string;
  route?: string;
  children?: NewNavigationItem[];
  features?: NewNavigationFeature[];
}

export const NEW_NAVIGATION_MENU: NewNavigationItem[] = [
  {
    key: 'workspace',
    label: 'Workspace',
    icon: 'dashboard',
    children: [
      {
        key: 'overview',
        label: 'Overview',
        icon: 'space_dashboard',
        description: 'A summary of your workspace, activities and approvals.',
        features: [
          feature('dashboard', 'Dashboard', 'dashboard', 'View your personalized workspace summary.', '/home'),
          feature('my-activities', 'My Activities', 'assignment', 'View activities assigned to you.', '/my-tickets'),
          feature('my-approvals', 'My Approvals', 'approval', 'Review requests waiting for your approval.', '/approval')
        ]
      }
    ]
  },
  {
    key: 'service-desk',
    label: 'Service Desk',
    icon: 'support_agent',
    children: [
      {
        key: 'ticket-management',
        label: 'Ticket Management',
        icon: 'confirmation_number',
        description: 'Create, manage and track customer service tickets.',
        features: [
          feature('incidents', 'Incidents', 'report_problem', 'Manage service interruptions and incidents.', '/ticket/Incident'),
          feature('service-requests', 'Service Requests', 'assignment', 'Handle standard user service requests.', '/ticket/Service Request'),
          feature('change-requests', 'Change Requests', 'change_circle', 'Manage proposed changes and approvals.', '/ticket/Change Request'),
          feature('problem-management', 'Problem Management', 'bug_report', 'Investigate root causes and known problems.', '/ticket/Problem Management')
        ]
      },
      {
        key: 'service-operations',
        label: 'Service Operations',
        icon: 'settings_suggest',
        description: 'Operate service processes and support knowledge.',
        features: [
          feature('sla-monitoring', 'SLA Monitoring', 'timer', 'Monitor service levels and response deadlines.', '/services'),
          feature('knowledge-base', 'Knowledge Base', 'menu_book', 'Find and maintain support knowledge.', '/services')
        ]
      }
    ]
  },
  {
    key: 'project-management',
    label: 'Project Management',
    icon: 'account_tree',
    children: [
      {
        key: 'projects',
        label: 'Projects',
        icon: 'folder_open',
        description: 'Manage project work, tasks and milestones.',
        features: [
          feature('project-overview', 'Project Overview', 'view_timeline', 'Review project status and progress.', '/project-status'),
          feature('tasks', 'Tasks', 'task', 'View and manage project tasks.', '/project-status'),
          feature('milestones', 'Milestones', 'flag', 'Track project milestones and deadlines.', '/project-status')
        ]
      },
      {
        key: 'planning',
        label: 'Planning',
        icon: 'event_note',
        description: 'Plan project resources and timesheets.',
        features: [
          feature('resource-planning', 'Resource Planning', 'groups', 'Plan project resources and allocations.', '/project-builder'),
          feature('timesheets', 'Timesheets', 'schedule', 'Review and manage project timesheets.', '/project-status')
        ]
      }
    ]
  },
  {
    key: 'master-data',
    label: 'Master Data',
    icon: 'storage',
    children: [
      {
        key: 'organization',
        label: 'Organization',
        icon: 'apartment',
        description: 'Manage organization master data.',
        features: [
          feature('business-partners', 'Business Partners', 'handshake', 'Manage business partner records.', '/business-partner'),
          feature('departments', 'Departments', 'corporate_fare', 'Manage department records.', '/company'),
          feature('locations', 'Locations', 'location_on', 'Manage location records.', '/plant')
        ]
      },
      {
        key: 'technical',
        label: 'Technical',
        icon: 'developer_board',
        description: 'Manage technical master data.',
        features: [
          feature('environments', 'Environments', 'public', 'Manage environment records.', '/settings'),
          feature('applications', 'Applications', 'apps', 'Manage application records.', '/settings'),
          feature('assets-cmdb', 'Assets / CMDB', 'devices', 'Manage assets and configuration items.', '/settings')
        ]
      }
    ]
  },
  {
    key: 'reports',
    label: 'Reports',
    icon: 'assessment',
    children: [
      {
        key: 'analytics',
        label: 'Analytics',
        icon: 'insights',
        description: 'Analyze ticket, SLA and project performance.',
        features: [
          feature('ticket-analytics', 'Ticket Analytics', 'confirmation_number', 'Analyze ticket volume, trends and outcomes.'),
          feature('sla-performance', 'SLA Performance', 'speed', 'Analyze SLA achievement and breaches.'),
          feature('project-performance', 'Project Performance', 'show_chart', 'Analyze project progress and performance.')
        ]
      }
    ]
  },
  {
    key: 'settings',
    label: 'Settings',
    icon: 'settings',
    children: [
      {
        key: 'organization',
        label: 'Organization',
        icon: 'business',
        description: 'Manage organization settings and access.',
        features: [
          feature('organization-settings', 'Organization Settings', 'business', 'Configure organization settings.', '/settings'),
          feature('users-teams', 'Users & Teams', 'manage_accounts', 'Manage users and teams.', '/settings'),
          feature('roles-permissions', 'Roles & Permissions', 'admin_panel_settings', 'Configure roles and permissions.', '/settings'),
          feature('business-calendar', 'Business Calendar', 'calendar_month', 'Manage business calendars and holidays.', '/calendar')
        ]
      },
      {
        key: 'configuration',
        label: 'Configuration',
        icon: 'tune',
        description: 'Configure ticket, project, SLA and approval behavior.',
        features: [
          feature('ticket-configuration', 'Ticket Configuration', 'confirmation_number', 'Configure ticket behavior and fields.', '/settings'),
          feature('project-configuration', 'Project Configuration', 'construction', 'Configure project settings.', '/project-builder'),
          feature('sla-policies', 'SLA Policies', 'alarm', 'Configure service level agreements.', '/company/sla-type'),
          feature('workflows-approvals', 'Workflows & Approvals', 'account_tree', 'Configure workflows and approval rules.', '/approval-workflow')
        ]
      },
      {
        key: 'templates',
        label: 'Templates',
        icon: 'description',
        description: 'Manage reusable ticket, project and notification templates.',
        features: [
          feature('ticket-templates', 'Ticket Templates', 'confirmation_number', 'Manage ticket templates.', '/templatecomponent'),
          feature('project-templates', 'Project Templates', 'view_timeline', 'Manage project templates.', '/templatecomponent'),
          feature('notification-templates', 'Notification Templates', 'notifications', 'Manage notification templates.', '/templatecomponent')
        ]
      },
      {
        key: 'administration',
        label: 'Administration',
        icon: 'admin_panel_settings',
        description: 'Manage integrations, audit logs and system preferences.',
        features: [
          feature('integrations', 'Integrations', 'integration_instructions', 'Configure application integrations.', '/settings'),
          feature('audit-logs', 'Audit Logs', 'receipt_long', 'Review configuration and activity audit logs.', '/system-audit'),
          feature('system-preferences', 'System Preferences', 'settings', 'Configure system preferences.', '/settings')
        ]
      }
    ]
  }
];

export function getNewNavigationMain(key: string): NewNavigationItem | undefined {
  return NEW_NAVIGATION_MENU.find(item => item.key === key);
}

export function getNewNavigationSubmenu(
  mainKey: string,
  submenuKey: string
): NewNavigationItem | undefined {
  return getNewNavigationMain(mainKey)?.children?.find(item => item.key === submenuKey);
}

export function getNewNavigationFeature(
  mainKey: string,
  submenuKey: string,
  featureKey: string
): NewNavigationFeature | undefined {
  return getNewNavigationSubmenu(mainKey, submenuKey)?.features
    ?.find(item => item.key === featureKey);
}

export function buildNewNavigationLandingRoute(mainKey: string, submenuKey: string): string {
  return `/navigation/${mainKey}/${submenuKey}`;
}

export function buildNewNavigationFeatureRoute(
  mainKey: string,
  submenuKey: string,
  featureKey: string
): string {
  return `/navigation/${mainKey}/${submenuKey}/${featureKey}`;
}

function feature(
  key: string,
  label: string,
  icon: string,
  description: string,
  route?: string
): NewNavigationFeature {
  return { key, label, icon, description, route };
}

