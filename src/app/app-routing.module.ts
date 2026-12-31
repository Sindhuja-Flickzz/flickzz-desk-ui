import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import {LoginComponent} from "./pages/login/login.component";
import {WelcomeComponent} from "./pages/welcome/welcome.component";
import {CalendarComponent} from "./pages/calendar/calendar.component/calendar.component";
import { CalendarTypeComponent } from "./pages/calendar/type/calendar-type.component";
import {PlantComponent}from "./pages/plant/plant.component";
import { RequestApproverComponent } from './pages/requestapprover/requestapprover.component';
import { ProjectBuilderComponent } from './pages/project-builder/project-builder.component';
// import { ProjectTimelineGanttComponent } from './pages/project-builder/project-timeline-gantt/project-timeline-gantt.component';
import {SkillComponent} from "./pages/skill/skill.component";
import { RequestTypeComponent } from './pages/request-type/request-type.component';
import {CompanyComponent} from "./pages/company/company.component";
import { BpAssignmentComponent } from './pages/business-partner/bp-assignment/bp-assignment.component';
import {AgentComponent} from "./pages/agent/agent.component";
import {PriorityComponent} from "./pages/priority/priority.component";
import {ImpactComponent} from "./pages/impact/impact.component";
import { TicketComponent } from "./pages/ritm/ritm.component";
import {NumberRangeComponent} from "./pages/number-range/number-range.component";
import {VerifyComponent} from './pages/verify/verify.component';
import {EnquiryRegistrationComponent} from './pages/enquiry-registration/enquiry-registration.component';
import { SettingsComponent } from './pages/settings/settings.component';
import { VariantComponent } from './pages/settings/variant/variant.component';
import { TemplatecomponentComponent } from './pages/settings/templatecomponent/templatecomponent.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { ProjectStatusComponent } from './pages/project-status/project-status.component';
import { ProjectStatusEpicDetailComponent } from './pages/project-status/project-status-epic-detail/project-status-epic-detail.component';
import { ProjectStatusItemDetailComponent } from './pages/project-status/project-status-item-detail/project-status-item-detail.component';
import { BusinessPartnerComponent } from './pages/business-partner/business-partner.component';
import { ManageBpComponent } from './pages/business-partner/manage-bp/manage-bp.component';
import { SlaTypeComponent } from './pages/sla-type/sla-type.component';
import { CategoryComponent } from './pages/category/category.component';
import { SupportGroupComponent } from './pages/support-group/support-group.component';
import { SupportCategoryComponent } from './pages/support-category/support-category.component';
import { ConfigApprovalComponent } from './pages/config-approval/config-approval.component';
import { authGuard } from './service/auth/auth.guard';
import { permissionGuard } from './service/auth/permission.guard';
import { HomeComponent } from './pages/home/home.component';
import { MyTicketsComponent } from './pages/my-tickets/my-tickets.component';
import { GroupRitmComponent } from './pages/group-ritm/group-ritm.component';
import { RitmStatusComponent } from './pages/ritm-status/ritm-status.component';
import { ApprovalComponent } from './pages/approval/approval.component';
import { ApprovalWorkflowSettingsComponent } from './pages/approval-workflow-settings/approval-workflow-settings.component';
import { WorkitemComponent } from './pages/workitem/workitem.component';

interface BreadcrumbRouteItem {
  label: string;
  route?: string;
}

const settingsBreadcrumb = (
  categoryLabel?: string,
  currentLabel?: string,
  parentItems: BreadcrumbRouteItem[] = []
): BreadcrumbRouteItem[] => [
  { label: 'Settings', route: '/settings' },
  { label: 'Organization', route: '/settings' },
  { label: 'Organization Settings', route: '/settings' },
  ...(categoryLabel
    ? [{
        label: categoryLabel,
        route: `/settings?breadcrumb=${encodeURIComponent(categoryLabel)}`
      }]
    : []),
  ...parentItems,
  ...(currentLabel ? [{ label: currentLabel }] : [])
];

const organizationSettingsBreadcrumb = (
  currentLabel?: string,
  parentLabel?: string
): BreadcrumbRouteItem[] => settingsBreadcrumb(
  currentLabel || parentLabel ? 'Organisation Management' : undefined,
  currentLabel,
  parentLabel ? [{ label: parentLabel, route: '/company' }] : []
);

const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'welcome',
    component: WelcomeComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'home',
    component: HomeComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'navigation/:main/:submenu',
    loadComponent: () => import('./pages/new-navigation/new-navigation-landing.component')
      .then(m => m.NewNavigationLandingComponent),
    canActivate: [authGuard, permissionGuard],
    data: { pageKey: 'new-navigation' }
  },
  {
    path: 'navigation/:main/:submenu/:feature',
    loadComponent: () => import('./pages/new-navigation/new-navigation-feature.component')
      .then(m => m.NewNavigationFeatureComponent),
    canActivate: [authGuard, permissionGuard],
    data: { pageKey: 'new-navigation' }
  },
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      pageKey: 'settings-page',
      breadcrumb: organizationSettingsBreadcrumb()
    }
  },
  {
    path: 'system-audit',
    loadComponent: () => import('./pages/system-audit/system-audit.component').then(m => m.SystemAuditComponent),
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'calendar',
    component: CalendarComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Calendar')
    }
  },
  {
    path: 'variant',
    component: VariantComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('System Administration', 'Variant')
    }
  },
  {
    path: 'templatecomponent',
    component: TemplatecomponentComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('System Administration', 'Template')
    }
  },
  {
    path: 'calendar-type',
    component: CalendarTypeComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb(
        'Organisation Management',
        'Calendar Type',
        [{ label: 'Calendar', route: '/calendar' }]
      )
    }
  },
  {
    path: 'plant',
    component: PlantComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Plant')
    }
  },
  {
    path: 'request-approver',
    component: RequestApproverComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb(
        'System Administration',
        'Create approver code',
        [
          { label: 'Configuration' },
          { label: 'Approval configuration' }
        ]
      )
    }
  },
  {
    path: 'project-builder',
    component: ProjectBuilderComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'project-status',
    component: ProjectStatusComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'project-status/epic',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'project-status/epic/:epicId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'project-status/story/:storyId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'project-status/task/:taskId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'project-status/item/:itemType/:itemId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard, permissionGuard]
  },
  // {
  //   path: 'project-builder/:projectId',
  //   component: ProjectTimelineGanttComponent,
  //   canActivate: [authGuard, permissionGuard]
  // },
  {
    path: 'number-range',
    component: NumberRangeComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('System Administration', 'Number Range')
    }
  },
  {
    path: 'business-partner',
    component: BusinessPartnerComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'priority',
    component: PriorityComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'impact',
    component: ImpactComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Impact')
    }
  },
  {
    path: 'ritm',
    component: TicketComponent,
    canActivate: [authGuard, permissionGuard],
    data: { requestType: 'RITM' }
  },
  {
    path: 'ticket/:requestType',
    component: TicketComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'ticket',
    component: TicketComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'ritm-subtask',
    loadChildren: () => import('./pages/ritm/ritm-subtask.module').then(m => m.RitmSubtaskModule),
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'ritm-status',
    component: RitmStatusComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Status')
    }
  },
  {
    path: 'skill',
    component: SkillComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Skills')
    }
  },
  {
    path: 'requirement',
    loadComponent: () => import('./pages/requirement/requirementcomponent.component')
      .then(module => module.RequirementComponent),
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Requirements')
    }
  },
  {
    path: 'requirement-proposals',
    loadComponent: () => import('./pages/requirement-proposals/requirement-proposals.component')
      .then(module => module.RequirementProposalsComponent),
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Requirements & Proposals')
    }
  },
  {
    path: 'partner-collaboration',
    loadComponent: () => import('./pages/partner-collaboration/partner-collaboration.component')
      .then(module => module.PartnerCollaborationComponent),
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'manpower-assignment',
    loadComponent: () => import('./pages/manpower-assignment/manpower-assignment.component')
      .then(m => m.ManpowerAssignmentComponent),
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'services',
    loadChildren: () => import('./pages/services/services.module').then(m => m.ServicesModule),
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Services')
    }
  },
  {
    path: 'role',
    loadChildren: () => import('./pages/role/role.module').then(m => m.RoleModule),
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Role')
    }
  },
  {
    path: 'work-item',
    component: WorkitemComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Work Items')
    }
  },
  {
    path: 'request-type',
    component: RequestTypeComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Request Types')
    }
  },
  {
    path: 'effort-type',
    loadComponent: () => import('./pages/effort-type/effort-type.component').then(m => m.EffortTypeComponent),
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Effort Type')
    }
  },
  {
    path: 'company',
    component: CompanyComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Company')
    }
  },
  {
    path: 'company/requestor',
    component: CompanyComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      type: 'requestor',
      breadcrumb: organizationSettingsBreadcrumb('Requestor', 'Company')
    }
  },
  {
    path: 'company/service-provider',
    component: CompanyComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      type: 'service-provider',
      breadcrumb: organizationSettingsBreadcrumb('Service Provider', 'Company')
    }
  },
  {
    path: 'company/bp-assignment',
    component: BpAssignmentComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('BP Assignment', 'Company')
    }
  },
  {
    path: 'company/manage-bp',
    component: ManageBpComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Manage BP', 'Company')
    }
  },
  {
    path: 'company/sla-type',
    component: SlaTypeComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('SLA Type', 'Company')
    }
  },
  {
    path: 'company/category',
    component: CategoryComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Category', 'Company')
    }
  },
  {
    path: 'company/assignment',
    component: SupportCategoryComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Assignment', 'Company')
    }
  },
  {
    path: 'company/support-group',
    component: SupportGroupComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Support Group', 'Company')
    }
  },
  {
    path: 'config-approval',
    component: ConfigApprovalComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'approval',
    component: ApprovalComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'approval-workflow',
    component: ApprovalWorkflowSettingsComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb(
        'System Administration',
        'Create approval workflow',
        [
          { label: 'Configuration' },
          { label: 'Approval configuration' }
        ]
      )
    }
  },
  {
    path: 'notifications',
    loadComponent: () => import('./pages/notification-center/notification-center.component').then(m => m.NotificationCenterComponent),
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'my-tickets',
    component: MyTicketsComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'group-ritm',
    component: GroupRitmComponent,
    canActivate: [authGuard, permissionGuard]
  },
  {
    path: 'agent/:agentId/:requestType',
    loadComponent: () => import('./pages/ritm/ritm-details.component').then(m => m.RitmDetailsComponent),
    canActivate: [authGuard, permissionGuard]
  },
  
  {
    path: 'agent',
    component: AgentComponent,
    canActivate: [authGuard, permissionGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Agent')
    }
  },
  {
    path: 'enquiry/register',
    component: EnquiryRegistrationComponent
  },
  {
    path: 'enquiry/verify',
    component: VerifyComponent
  },
  {
    path: 'access-denied',
    loadComponent: () => import('./pages/access-denied/access-denied.component')
      .then(m => m.AccessDeniedComponent)
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
