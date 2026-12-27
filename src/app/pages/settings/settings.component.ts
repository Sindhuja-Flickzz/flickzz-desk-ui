import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { skip } from 'rxjs';

interface SettingsTile {
  title: string;
  route?: string;
  view?: string;
  children?: SettingsTile[];
}

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent {
  private readonly rootTiles: SettingsTile[] = [
    {
      title: 'Organisation Management',
      children: [
        { title: 'Company', route: '/company' },
        { title: 'Calendar', route: '/calendar' },
        { title: 'Plant', route: '/plant' }
      ]
    },
    {
      title: 'Resource Management',
      children: [
        { title: 'Services', route: '/services' },
        { title: 'Skills', route: '/skill' },
        { title: 'Role', route: '/role' },
        { title: 'Agent', route: '/agent' },
        { title: 'Effort Type', route: '/effort-type' }
      ]
    },
    {
      title: 'Service Management',
      children: [
        { title: 'Work Items', route: '/work-item' },
        { title: 'Request Types', route: '/request-type' },
        { title: 'Impact', route: '/impact' },
        { title: 'Status', route: '/ritm-status' }
      ]
    },
    {
      title: 'System Administration',
      children: [
        { title: 'Number Range', route: '/number-range' },
        { title: 'Variant', route: '/variant' },
        { title: 'Template', route: '/templatecomponent' },
        {
          title: 'Configuration',
          view: 'configuration',
          children: [
            {
              title: 'Approval configuration',
              view: 'approval-configuration',
              children: [
                { title: 'Create approver code', route: '/request-approver', view: 'approval-configuration' },
                { title: 'Create approval workflow', route: '/approval-workflow', view: 'approval-configuration' }
              ]
            }
          ]
        }
      ]
    }
  ];

  tiles = this.rootTiles;
  private readonly navigationStack: SettingsTile[][] = [];
  private readonly viewStack: (string | null)[] = [];
  private currentView: string | null = null;
  breadcrumbLabels = ['Organization Settings'];

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {
    const navigationState = this.router.getCurrentNavigation()?.extras.state;
    this.restoreView(navigationState?.['settingsView'] ?? window.history.state?.settingsView);
    this.restoreBreadcrumbView(this.route.snapshot.queryParamMap.get('breadcrumb'));
    this.route.queryParamMap.pipe(skip(1)).subscribe(params => {
      this.restoreBreadcrumbView(params.get('breadcrumb'));
    });
  }

  get canGoBack(): boolean {
    return this.navigationStack.length > 0;
  }

  onTileClick(tile: SettingsTile): void {
    if (tile.children) {
      this.navigationStack.push(this.tiles);
      this.viewStack.push(this.currentView);
      this.tiles = tile.children;
      this.currentView = tile.view ?? null;
      this.breadcrumbLabels.push(tile.title);
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { breadcrumb: tile.title },
        queryParamsHandling: 'merge'
      });
      return;
    }

    if (tile.route) {
      this.router.navigate([tile.route], {
        state: { settingsView: tile.view ?? this.currentView }
      });
    }
  }

  goBack(): void {
    const previousTiles = this.navigationStack.pop();
    if (previousTiles) {
      this.tiles = previousTiles;
      this.currentView = this.viewStack.pop() ?? null;
      this.breadcrumbLabels.pop();
      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { breadcrumb: null },
        queryParamsHandling: 'merge'
      });
    }
  }

  navigateBreadcrumb(index: number): void {
    if (index < 0 || index >= this.breadcrumbLabels.length) {
      return;
    }

    this.navigationStack.splice(0);
    this.viewStack.splice(0);
    this.tiles = this.rootTiles;
    this.currentView = null;

    if (index === 0) {
      this.breadcrumbLabels = ['Organization Settings'];
      return;
    }

    for (let depth = 1; depth <= index; depth++) {
      const tile = this.tiles.find(item => item.title === this.breadcrumbLabels[depth]);
      if (!tile?.children) {
        break;
      }

      this.navigationStack.push(this.tiles);
      this.viewStack.push(this.currentView);
      this.tiles = tile.children;
      this.currentView = tile.view ?? null;
    }

    this.breadcrumbLabels = this.breadcrumbLabels.slice(0, index + 1);
  }

  private restoreView(view: unknown): void {
    if (view !== 'configuration' && view !== 'approval-configuration') {
      return;
    }

    const systemAdministration = this.rootTiles.find(tile => tile.title === 'System Administration');
    const configurationTile = systemAdministration?.children?.find(tile => tile.view === 'configuration');
    if (!systemAdministration?.children || !configurationTile?.children) {
      return;
    }

    this.navigationStack.push(this.rootTiles);
    this.viewStack.push(null);
    this.tiles = systemAdministration.children;
    this.breadcrumbLabels.push('System Administration');
    this.navigationStack.push(this.tiles);
    this.viewStack.push(null);
    this.tiles = configurationTile.children;
    this.currentView = 'configuration';
    this.breadcrumbLabels.push('Configuration');

    if (view === 'approval-configuration') {
      const approvalConfigurationTile = this.tiles.find(tile => tile.view === view);
      if (approvalConfigurationTile?.children) {
        this.navigationStack.push(this.tiles);
        this.viewStack.push(this.currentView);
        this.tiles = approvalConfigurationTile.children;
        this.currentView = view;
        this.breadcrumbLabels.push('Approval configuration');
      }
    }
  }

  private restoreBreadcrumbView(label: string | null): void {
    this.navigationStack.splice(0);
    this.viewStack.splice(0);
    this.tiles = this.rootTiles;
    this.currentView = null;
    this.breadcrumbLabels = ['Organization Settings'];

    if (!label) {
      return;
    }

    const tile = this.rootTiles.find(item => item.title === label);
    if (!tile?.children) {
      return;
    }

    this.navigationStack.push(this.rootTiles);
    this.viewStack.push(null);
    this.tiles = tile.children;
    this.currentView = tile.view ?? null;
    this.breadcrumbLabels.push(tile.title);
  }
}