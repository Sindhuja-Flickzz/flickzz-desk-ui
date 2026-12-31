import { USER_ROLES } from './app_constants';

export interface UserPermissionOverride {
  userId?: string;
  userEmail?: string;
  allow: boolean;
}

export interface SidebarConfig {
  id: number;
  label: string;
  icon?: string;
  parentKey?: string;
  order: number;
  isParent?: boolean;
}

export interface PageConfig {
  pageKey: string;
  route?: string;
  roles: string[];
  userOverrides?: UserPermissionOverride[];
  sidebar?: SidebarConfig;
}

export const ALL_ROLES = [
  USER_ROLES.AGENT,
  USER_ROLES.ADMIN_AGENT,
  USER_ROLES.ADMIN
];

export const ADMIN_ROLES = [
  USER_ROLES.ADMIN_AGENT,
  USER_ROLES.ADMIN
];

export const PAGE_CONFIGS: PageConfig[] = [
  {
    pageKey: 'new-navigation',
    route: 'navigation/:main/:submenu',
    roles: ALL_ROLES
  },
  {
    pageKey: 'service-central',
    roles: ALL_ROLES,
    sidebar: {
      id: 1,
      label: 'ServiceCentral',
      icon: '🗐',
      order: 10,
      isParent: true
    }
  },
  {
    pageKey: 'ritm',
    route: 'ritm',
    roles: ALL_ROLES,
    sidebar: {
      id: 101,
      label: 'RITM',
      parentKey: 'service-central',
      order: 10
    }
  },
  {
    pageKey: 'welcome',
    route: 'welcome',
    roles: ALL_ROLES,
    sidebar: {
      id: 102,
      label: 'Incident',
      parentKey: 'service-central',
      order: 20
    }
  },
  {
    pageKey: 'my-tickets',
    route: 'my-tickets',
    roles: ALL_ROLES,
    sidebar: {
      id: 103,
      label: 'My Tickets',
      parentKey: 'service-central',
      order: 30
    }
  },
  {
    pageKey: 'group-ritm',
    route: 'group-ritm',
    roles: ALL_ROLES,
    sidebar: {
      id: 104,
      label: 'Group RITM',
      parentKey: 'service-central',
      order: 40
    }
  },
  {
    pageKey: 'settings-root',
    roles: ALL_ROLES,
    sidebar: {
      id: 3,
      label: 'Settings',
      icon: '⚙️',
      order: 20,
      isParent: true
    }
  },
  {
    pageKey: 'settings-organization',
    roles: ALL_ROLES,
    sidebar: {
      id: 301,
      label: 'Organization',
      parentKey: 'settings-root',
      order: 10,
      isParent: true
    }
  },
  {
    pageKey: 'settings-page',
    route: 'settings',
    roles: ALL_ROLES,
    sidebar: {
      id: 30101,
      label: 'Organization Settings',
      parentKey: 'settings-organization',
      order: 10
    }
  },
  {
    pageKey: 'business-partner',
    route: 'business-partner',
    roles: ALL_ROLES,
    sidebar: {
      id: 30102,
      label: 'Business Partner',
      parentKey: 'settings-organization',
      order: 20
    }
  },
  {
    pageKey: 'system-audit',
    route: 'system-audit',
    roles: ALL_ROLES,
    sidebar: {
      id: 30103,
      label: 'Environment',
      parentKey: 'settings-organization',
      order: 30
    }
  },
  {
    pageKey: 'settings-template',
    roles: ALL_ROLES,
    sidebar: {
      id: 302,
      label: 'Template',
      parentKey: 'settings-root',
      order: 20,
      isParent: true
    }
  },
  {
    pageKey: 'variant',
    route: 'variant',
    roles: ALL_ROLES,
    sidebar: {
      id: 30201,
      label: 'Details Template',
      parentKey: 'settings-template',
      order: 10
    }
  },
  {
    pageKey: 'templatecomponent',
    route: 'templatecomponent',
    roles: ALL_ROLES,
    sidebar: {
      id: 30202,
      label: 'Template Component',
      parentKey: 'settings-template',
      order: 20
    }
  },
  {
    pageKey: 'project-management',
    roles: ALL_ROLES,
    sidebar: {
      id: 4,
      label: 'Project Management',
      icon: '🗂',
      order: 30,
      isParent: true
    }
  },
  {
    pageKey: 'project-builder',
    route: 'project-builder',
    roles: ALL_ROLES,
    sidebar: {
      id: 401,
      label: 'Project Builder',
      parentKey: 'project-management',
      order: 10
    }
  },
  {
    pageKey: 'project-status',
    route: 'project-status',
    roles: ALL_ROLES,
    sidebar: {
      id: 402,
      label: 'Project Status',
      parentKey: 'project-management',
      order: 20
    }
  },
  {
    pageKey: 'project-status-epic',
    route: 'project-status/epic',
    roles: ALL_ROLES
  },
  {
    pageKey: 'project-status-epic-detail',
    route: 'project-status/epic/:epicId',
    roles: ALL_ROLES
  },
  {
    pageKey: 'project-status-story-detail',
    route: 'project-status/story/:storyId',
    roles: ALL_ROLES
  },
  {
    pageKey: 'project-status-task-detail',
    route: 'project-status/task/:taskId',
    roles: ALL_ROLES
  },
  {
    pageKey: 'project-status-item-detail',
    route: 'project-status/item/:itemType/:itemId',
    roles: ALL_ROLES
  },
  { pageKey: 'home', route: 'home', roles: ALL_ROLES },
  { pageKey: 'profile', route: 'profile', roles: ALL_ROLES },
  { pageKey: 'notifications', route: 'notifications', roles: ALL_ROLES },
  { pageKey: 'calendar', route: 'calendar', roles: ALL_ROLES },
  { pageKey: 'calendar-type', route: 'calendar-type', roles: ALL_ROLES },
  { pageKey: 'plant', route: 'plant', roles: ALL_ROLES },
  { pageKey: 'request-approver', route: 'request-approver', roles: ALL_ROLES },
  { pageKey: 'number-range', route: 'number-range', roles: ALL_ROLES },
  { pageKey: 'priority', route: 'priority', roles: ALL_ROLES },
  { pageKey: 'impact', route: 'impact', roles: ALL_ROLES },
  { pageKey: 'ritm-status', route: 'ritm-status', roles: ALL_ROLES },
  { pageKey: 'skill', route: 'skill', roles: ALL_ROLES },
  { pageKey: 'requirement', route: 'requirement', roles: ALL_ROLES },
  { pageKey: 'requirement-proposals', route: 'requirement-proposals', roles: ALL_ROLES },
  { pageKey: 'partner-collaboration', route: 'partner-collaboration', roles: ALL_ROLES },
  { pageKey: 'manpower-assignment', route: 'manpower-assignment', roles: ALL_ROLES },
  { pageKey: 'services', route: 'services', roles: ALL_ROLES },
  { pageKey: 'role', route: 'role', roles: ALL_ROLES },
  { pageKey: 'work-item', route: 'work-item', roles: ALL_ROLES },
  { pageKey: 'request-type', route: 'request-type', roles: ALL_ROLES },
  { pageKey: 'effort-type', route: 'effort-type', roles: ALL_ROLES },
  { pageKey: 'company', route: 'company', roles: ALL_ROLES },
  { pageKey: 'company-requestor', route: 'company/requestor', roles: ALL_ROLES },
  { pageKey: 'company-service-provider', route: 'company/service-provider', roles: ALL_ROLES },
  { pageKey: 'company-bp-assignment', route: 'company/bp-assignment', roles: ALL_ROLES },
  { pageKey: 'company-manage-bp', route: 'company/manage-bp', roles: ALL_ROLES },
  { pageKey: 'company-sla-type', route: 'company/sla-type', roles: ALL_ROLES },
  { pageKey: 'company-category', route: 'company/category', roles: ALL_ROLES },
  { pageKey: 'company-assignment', route: 'company/assignment', roles: ALL_ROLES },
  { pageKey: 'company-support-group', route: 'company/support-group', roles: ALL_ROLES },
  { pageKey: 'config-approval', route: 'config-approval', roles: ALL_ROLES },
  { pageKey: 'approval', route: 'approval', roles: ALL_ROLES },
  { pageKey: 'approval-workflow', route: 'approval-workflow', roles: ALL_ROLES },
  { pageKey: 'agent', route: 'agent', roles: ALL_ROLES },
  { pageKey: 'agent-details', route: 'agent/:agentId/:requestType', roles: ALL_ROLES },
  { pageKey: 'ritm-subtask', route: 'ritm-subtask', roles: ALL_ROLES },
  { pageKey: 'ticket', route: 'ticket', roles: ALL_ROLES },
  { pageKey: 'ticket-type', route: 'ticket/:requestType', roles: ALL_ROLES }
];

export const USER_PERMISSION_OVERRIDES: Record<string, UserPermissionOverride[]> = {};
