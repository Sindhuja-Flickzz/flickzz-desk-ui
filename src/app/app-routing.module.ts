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
    canActivate: [authGuard]
  },
  {
    path: 'home',
    component: HomeComponent,
    canActivate: [authGuard]
  },
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb()
    }
  },
  {
    path: 'system-audit',
    loadComponent: () => import('./pages/system-audit/system-audit.component').then(m => m.SystemAuditComponent),
    canActivate: [authGuard]
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [authGuard]
  },
  {
    path: 'calendar',
    component: CalendarComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Calendar')
    }
  },
  {
    path: 'variant',
    component: VariantComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('System Administration', 'Variant')
    }
  },
  {
    path: 'templatecomponent',
    component: TemplatecomponentComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('System Administration', 'Template')
    }
  },
  {
    path: 'calendar-type',
    component: CalendarTypeComponent,
    canActivate: [authGuard],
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
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Plant')
    }
  },
  {
    path: 'request-approver',
    component: RequestApproverComponent,
    canActivate: [authGuard],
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
    canActivate: [authGuard]
  },
  {
    path: 'project-status',
    component: ProjectStatusComponent,
    canActivate: [authGuard]
  },
  {
    path: 'project-status/epic',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard]
  },
  {
    path: 'project-status/epic/:epicId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard]
  },
  {
    path: 'project-status/story/:storyId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard]
  },
  {
    path: 'project-status/task/:taskId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard]
  },
  {
    path: 'project-status/item/:itemType/:itemId',
    component: ProjectStatusEpicDetailComponent,
    canActivate: [authGuard]
  },
  // {
  //   path: 'project-builder/:projectId',
  //   component: ProjectTimelineGanttComponent,
  //   canActivate: [authGuard]
  // },
  {
    path: 'number-range',
    component: NumberRangeComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('System Administration', 'Number Range')
    }
  },
  {
    path: 'business-partner',
    component: BusinessPartnerComponent,
    canActivate: [authGuard]
  },
  {
    path: 'priority',
    component: PriorityComponent,
    canActivate: [authGuard]
  },
  {
    path: 'impact',
    component: ImpactComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Impact')
    }
  },
  {
    path: 'ritm',
    component: TicketComponent,
    canActivate: [authGuard],
    data: { requestType: 'RITM' }
  },
  {
    path: 'ticket/:requestType',
    component: TicketComponent,
    canActivate: [authGuard]
  },
  {
    path: 'ticket',
    component: TicketComponent,
    canActivate: [authGuard]
  },
  {
    path: 'ritm-subtask',
    loadChildren: () => import('./pages/ritm/ritm-subtask.module').then(m => m.RitmSubtaskModule),
    canActivate: [authGuard]
  },
  {
    path: 'ritm-status',
    component: RitmStatusComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Status')
    }
  },
  {
    path: 'skill',
    component: SkillComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Skills')
    }
  },
  {
    path: 'services',
    loadChildren: () => import('./pages/services/services.module').then(m => m.ServicesModule),
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Services')
    }
  },
  {
    path: 'work-item',
    component: WorkitemComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Work Items')
    }
  },
  {
    path: 'request-type',
    component: RequestTypeComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Service Management', 'Request Types')
    }
  },
  {
    path: 'effort-type',
    loadComponent: () => import('./pages/effort-type/effort-type.component').then(m => m.EffortTypeComponent),
    canActivate: [authGuard],
    data: {
      breadcrumb: settingsBreadcrumb('Resource Management', 'Effort Type')
    }
  },
  {
    path: 'company',
    component: CompanyComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Company')
    }
  },
  {
    path: 'company/requestor',
    component: CompanyComponent,
    canActivate: [authGuard],
    data: {
      type: 'requestor',
      breadcrumb: organizationSettingsBreadcrumb('Requestor', 'Company')
    }
  },
  {
    path: 'company/service-provider',
    component: CompanyComponent,
    canActivate: [authGuard],
    data: {
      type: 'service-provider',
      breadcrumb: organizationSettingsBreadcrumb('Service Provider', 'Company')
    }
  },
  {
    path: 'company/bp-assignment',
    component: BpAssignmentComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('BP Assignment', 'Company')
    }
  },
  {
    path: 'company/manage-bp',
    component: ManageBpComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Manage BP', 'Company')
    }
  },
  {
    path: 'company/sla-type',
    component: SlaTypeComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('SLA Type', 'Company')
    }
  },
  {
    path: 'company/category',
    component: CategoryComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Category', 'Company')
    }
  },
  {
    path: 'company/assignment',
    component: SupportCategoryComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Assignment', 'Company')
    }
  },
  {
    path: 'company/support-group',
    component: SupportGroupComponent,
    canActivate: [authGuard],
    data: {
      breadcrumb: organizationSettingsBreadcrumb('Support Group', 'Company')
    }
  },
  {
    path: 'config-approval',
    component: ConfigApprovalComponent,
    canActivate: [authGuard]
  },
  {
    path: 'approval',
    component: ApprovalComponent,
    canActivate: [authGuard]
  },
  {
    path: 'approval-workflow',
    component: ApprovalWorkflowSettingsComponent,
    canActivate: [authGuard],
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
    canActivate: [authGuard]
  },
  {
    path: 'my-tickets',
    component: MyTicketsComponent,
    canActivate: [authGuard]
  },
  {
    path: 'group-ritm',
    component: GroupRitmComponent,
    canActivate: [authGuard]
  },
  {
    path: 'agent/:agentId/:requestType',
    loadComponent: () => import('./pages/ritm/ritm-details.component').then(m => m.RitmDetailsComponent),
    canActivate: [authGuard]
  },
  
  {
    path: 'agent',
    component: AgentComponent,
    canActivate: [authGuard],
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
    path: '**',
    redirectTo: 'login'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
