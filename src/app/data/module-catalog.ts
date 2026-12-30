export interface ModuleCatalogEntry {
  moduleCode: string;
  moduleName: string;
  accessScope: 'ALL' | 'PUBLIC';
  description: string;
  pageKey?: string;
  route?: string;
}

export const MODULE_CATALOG: ModuleCatalogEntry[] = [
  { moduleCode: 'NEW_NAVIGATION', moduleName: 'New Navigation', accessScope: 'ALL', description: 'Displays the application workspace and feature navigation.', pageKey: 'new-navigation', route: 'navigation/:main/:submenu' },
  { moduleCode: 'SERVICE_CENTRAL', moduleName: 'Service Central', accessScope: 'ALL', description: 'Provides access to service desk operations.', pageKey: 'service-central' },
  { moduleCode: 'RITM', moduleName: 'RITM', accessScope: 'ALL', description: 'Create and manage request fulfilment tickets.', pageKey: 'ritm', route: 'ritm' },
  { moduleCode: 'WELCOME', moduleName: 'Incident', accessScope: 'ALL', description: 'Register and manage incident requests.', pageKey: 'welcome', route: 'welcome' },
  { moduleCode: 'MY_TICKET', moduleName: 'My Tickets', accessScope: 'ALL', description: 'View tickets assigned to or created by the current user.', pageKey: 'my-tickets', route: 'my-tickets' },
  { moduleCode: 'GROUP_RITM', moduleName: 'Group RITM', accessScope: 'ALL', description: 'View and manage RITM tickets assigned to a support group.', pageKey: 'group-ritm', route: 'group-ritm' },
  { moduleCode: 'SETTINGS', moduleName: 'Settings', accessScope: 'ALL', description: 'Access application configuration and organization settings.', pageKey: 'settings-root' },
  { moduleCode: 'ORGANIZATION_SETTINGS', moduleName: 'Organization Settings', accessScope: 'ALL', description: 'Configure organization-level settings.', pageKey: 'settings-page', route: 'settings' },
  { moduleCode: 'VARIANT', moduleName: 'Details Template', accessScope: 'ALL', description: 'Configure detail templates and variant fields.', pageKey: 'variant', route: 'variant' },
  { moduleCode: 'TEMPLATE_COMPONENT', moduleName: 'Template Component', accessScope: 'ALL', description: 'Manage reusable template components.', pageKey: 'templatecomponent', route: 'templatecomponent' },
  { moduleCode: 'PROJECT_MANAGEMENT', moduleName: 'Project Management', accessScope: 'ALL', description: 'Provides access to project planning and tracking.', pageKey: 'project-management' },
  { moduleCode: 'PROJECT_BUILDER', moduleName: 'Project Builder', accessScope: 'ALL', description: 'Create and manage projects, resources, tasks and milestones.', pageKey: 'project-builder', route: 'project-builder' },
  { moduleCode: 'PROJECT_STATUS', moduleName: 'Project Status', accessScope: 'ALL', description: 'Monitor project, epic, story and task status.', pageKey: 'project-status', route: 'project-status' },
  { moduleCode: 'PROJECT_STATUS_DETAIL', moduleName: 'Project Status Detail', accessScope: 'ALL', description: 'View detailed information for projects and work items.', pageKey: 'project-status-detail' },
  { moduleCode: 'HOME', moduleName: 'Dashboard', accessScope: 'ALL', description: 'View the personalized workspace summary.', pageKey: 'home', route: 'home' },
  { moduleCode: 'PROFILE', moduleName: 'Profile', accessScope: 'ALL', description: 'View and update the current user profile.', pageKey: 'profile', route: 'profile' },
  { moduleCode: 'NOTIFICATIONS', moduleName: 'Notifications', accessScope: 'ALL', description: 'View and manage notifications.', pageKey: 'notifications', route: 'notifications' },
  { moduleCode: 'SYSTEM_AUDIT', moduleName: 'System Audit', accessScope: 'ALL', description: 'Review system activity and audit logs.', pageKey: 'system-audit', route: 'system-audit' },
  { moduleCode: 'CALENDAR', moduleName: 'Business Calendar', accessScope: 'ALL', description: 'Create and manage holiday and support calendars.', pageKey: 'calendar', route: 'calendar' },
  { moduleCode: 'CALENDAR_TYPE', moduleName: 'Calendar Type', accessScope: 'ALL', description: 'Configure calendar types.', pageKey: 'calendar-type', route: 'calendar-type' },
  { moduleCode: 'PLANT', moduleName: 'Plant', accessScope: 'ALL', description: 'Manage plant and location master data.', pageKey: 'plant', route: 'plant' },
  { moduleCode: 'REQUEST_APPROVER', moduleName: 'Request Approver', accessScope: 'ALL', description: 'Create and manage request approver configurations.', pageKey: 'request-approver', route: 'request-approver' },
  { moduleCode: 'NUMBER_RANGE', moduleName: 'Number Range', accessScope: 'ALL', description: 'Configure number ranges and document sequences.', pageKey: 'number-range', route: 'number-range' },
  { moduleCode: 'BUSINESS_PARTNER', moduleName: 'Business Partner', accessScope: 'ALL', description: 'Manage business partner records.', pageKey: 'business-partner', route: 'business-partner' },
  { moduleCode: 'PRIORITY', moduleName: 'Priority', accessScope: 'ALL', description: 'Configure ticket priorities.', pageKey: 'priority', route: 'priority' },
  { moduleCode: 'IMPACT', moduleName: 'Impact', accessScope: 'ALL', description: 'Configure ticket impact levels.', pageKey: 'impact', route: 'impact' },
  { moduleCode: 'RITM_STATUS', moduleName: 'RITM Status', accessScope: 'ALL', description: 'Configure RITM status values.', pageKey: 'ritm-status', route: 'ritm-status' },
  { moduleCode: 'SKILL', moduleName: 'Skill', accessScope: 'ALL', description: 'Manage skills used for resource assignments.', pageKey: 'skill', route: 'skill' },
  { moduleCode: 'REQUIREMENT', moduleName: 'Requirement', accessScope: 'ALL', description: 'Manage resource requirements and required skills.', pageKey: 'requirement', route: 'requirement' },
  { moduleCode: 'MANPOWER_ASSIGNMENT', moduleName: 'Manpower Assignment', accessScope: 'ALL', description: 'Validate and assign business partner agents to requirements.', pageKey: 'manpower-assignment', route: 'manpower-assignment' },
  { moduleCode: 'SERVICES', moduleName: 'Service', accessScope: 'ALL', description: 'Manage service and SLA-related master data.', pageKey: 'services', route: 'services' },
  { moduleCode: 'ROLE', moduleName: 'Role', accessScope: 'ALL', description: 'Manage roles and role permissions.', pageKey: 'role', route: 'role' },
  { moduleCode: 'WORK_ITEM', moduleName: 'Work Item', accessScope: 'ALL', description: 'Configure and manage work item types.', pageKey: 'work-item', route: 'work-item' },
  { moduleCode: 'REQUEST_TYPE', moduleName: 'Request Type', accessScope: 'ALL', description: 'Configure supported service request types.', pageKey: 'request-type', route: 'request-type' },
  { moduleCode: 'EFFORT_TYPE', moduleName: 'Effort Type', accessScope: 'ALL', description: 'Manage effort types for planning and timesheets.', pageKey: 'effort-type', route: 'effort-type' },
  { moduleCode: 'COMPANY', moduleName: 'Company', accessScope: 'ALL', description: 'Manage company master data.', pageKey: 'company', route: 'company' },
  { moduleCode: 'COMPANY_REQUESTOR', moduleName: 'Requestor', accessScope: 'ALL', description: 'Configure requestor companies.', pageKey: 'company-requestor', route: 'company/requestor' },
  { moduleCode: 'COMPANY_SERVICE_PROVIDER', moduleName: 'Service Provider', accessScope: 'ALL', description: 'Configure service provider companies.', pageKey: 'company-service-provider', route: 'company/service-provider' },
  { moduleCode: 'COMPANY_BP_ASSIGNMENT', moduleName: 'BP Assignment', accessScope: 'ALL', description: 'Assign business partners to companies.', pageKey: 'company-bp-assignment', route: 'company/bp-assignment' },
  { moduleCode: 'COMPANY_MANAGE_BP', moduleName: 'Manage BP', accessScope: 'ALL', description: 'Manage business partner relationships.', pageKey: 'company-manage-bp', route: 'company/manage-bp' },
  { moduleCode: 'COMPANY_SLA_TYPE', moduleName: 'SLA Type', accessScope: 'ALL', description: 'Configure company SLA types.', pageKey: 'company-sla-type', route: 'company/sla-type' },
  { moduleCode: 'COMPANY_CATEGORY', moduleName: 'Category', accessScope: 'ALL', description: 'Manage company categories.', pageKey: 'company-category', route: 'company/category' },
  { moduleCode: 'COMPANY_ASSIGNMENT', moduleName: 'Support Category', accessScope: 'ALL', description: 'Configure support category assignments.', pageKey: 'company-assignment', route: 'company/assignment' },
  { moduleCode: 'COMPANY_SUPPORT_GROUP', moduleName: 'Support Group', accessScope: 'ALL', description: 'Manage support groups.', pageKey: 'company-support-group', route: 'company/support-group' },
  { moduleCode: 'CONFIG_APPROVAL', moduleName: 'Configuration Approval', accessScope: 'ALL', description: 'Review and approve configuration changes.', pageKey: 'config-approval', route: 'config-approval' },
  { moduleCode: 'APPROVAL', moduleName: 'Approvals', accessScope: 'ALL', description: 'View and process requests awaiting approval.', pageKey: 'approval', route: 'approval' },
  { moduleCode: 'APPROVAL_WORKFLOW', moduleName: 'Approval Workflow', accessScope: 'ALL', description: 'Configure approval workflows and approver rules.', pageKey: 'approval-workflow', route: 'approval-workflow' },
  { moduleCode: 'AGENT', moduleName: 'Agent', accessScope: 'ALL', description: 'Manage support agent records and skills.', pageKey: 'agent', route: 'agent' },
  { moduleCode: 'AGENT_DETAILS', moduleName: 'Agent Ticket Detail', accessScope: 'ALL', description: 'View agent work and ticket details.', pageKey: 'agent-details', route: 'agent/:agentId/:requestType' },
  { moduleCode: 'RITM_SUBTASK', moduleName: 'RITM Subtask', accessScope: 'ALL', description: 'View and manage RITM subtasks.', pageKey: 'ritm-subtask', route: 'ritm-subtask' },
  { moduleCode: 'TICKET', moduleName: 'Ticket', accessScope: 'ALL', description: 'Create and manage service desk tickets.', pageKey: 'ticket', route: 'ticket' },
  { moduleCode: 'TICKET_TYPE', moduleName: 'Ticket Type', accessScope: 'ALL', description: 'Manage tickets for a specific request type.', pageKey: 'ticket-type', route: 'ticket/:requestType' },
  { moduleCode: 'LOGIN', moduleName: 'Login', accessScope: 'PUBLIC', description: 'Authenticate users into the application.', route: 'login' },
  { moduleCode: 'ENQUIRY_REGISTRATION', moduleName: 'Enquiry Registration', accessScope: 'PUBLIC', description: 'Register an external enquiry or service request.', route: 'enquiry/register' },
  { moduleCode: 'ENQUIRY_VERIFICATION', moduleName: 'Enquiry Verification', accessScope: 'PUBLIC', description: 'Verify a registered enquiry.', route: 'enquiry/verify' },
  { moduleCode: 'ACCESS_DENIED', moduleName: 'Access Denied', accessScope: 'ALL', description: 'Notify users when they do not have route access.', route: 'access-denied' }
];

export const MODULE_CODES = MODULE_CATALOG.map(module => module.moduleCode);

export function getModuleByPageKey(pageKey: string): ModuleCatalogEntry | undefined {
  return MODULE_CATALOG.find(module => module.pageKey === pageKey);
}

export function getModuleByRoute(route: string): ModuleCatalogEntry | undefined {
  const normalized = route.replace(/^\/+/, '').replace(/\/+$/, '');
  return MODULE_CATALOG.find(module =>
    module.route?.replace(/^\/+/, '').replace(/\/+$/, '') === normalized
  );
}
