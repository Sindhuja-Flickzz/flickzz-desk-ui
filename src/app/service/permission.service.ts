import { Injectable } from '@angular/core';
import { ChildSubMenu, MenuItem, SubMenu } from '../models/menu';
import {
  PAGE_CONFIGS,
  PageConfig,
  USER_PERMISSION_OVERRIDES,
  UserPermissionOverride
} from '../data/page-config';

interface CurrentUser {
  role: string | null;
  userId: string | null;
  userEmail: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class PermissionService {
  canAccessPage(pageKey: string): boolean {
    const page = PAGE_CONFIGS.find(config => config.pageKey === pageKey);
    return page ? this.isVisible(page) : false;
  }

  canAccessRoute(routePath: string): boolean {
    const normalizedRoute = this.normalizeRoute(routePath);
    const page = PAGE_CONFIGS.find(config =>
      config.route && this.normalizeRoute(config.route) === normalizedRoute
    );
    return page ? this.isVisible(page) : false;
  }

  getSidebarItems(): MenuItem[] {
    return this.buildMenuItems(undefined);
  }

  private buildMenuItems(parentKey?: string): MenuItem[] {
    return PAGE_CONFIGS
      .filter(config => config.sidebar && config.sidebar.parentKey === parentKey)
      .filter(config => this.isSidebarVisible(config))
      .sort((left, right) =>
        (left.sidebar?.order ?? 0) - (right.sidebar?.order ?? 0)
      )
      .map(config => {
        const subMenus = this.buildSubMenus(config.pageKey);
        const sidebar = config.sidebar!;
        return {
          menuId: sidebar.id,
          menuName: sidebar.label,
          isActive: true,
          enableForRoles: config.roles,
          icon: sidebar.icon,
          route: config.route,
          isParent: sidebar.isParent ?? subMenus.length > 0,
          subMenus
        };
      });
  }

  private buildSubMenus(parentKey: string): SubMenu[] {
    return PAGE_CONFIGS
      .filter(config => config.sidebar && config.sidebar.parentKey === parentKey)
      .filter(config => this.isSidebarVisible(config))
      .sort((left, right) =>
        (left.sidebar?.order ?? 0) - (right.sidebar?.order ?? 0)
      )
      .map(config => {
        const childSubMenus = this.buildChildSubMenus(config.pageKey);
        const sidebar = config.sidebar!;
        return {
          subMenuId: sidebar.id,
          subMenuName: sidebar.label,
          isActive: true,
          enableForRoles: config.roles,
          route: config.route,
          childSubMenus
        };
      });
  }

  private buildChildSubMenus(parentKey: string): ChildSubMenu[] {
    return PAGE_CONFIGS
      .filter(config => config.sidebar && config.sidebar.parentKey === parentKey)
      .filter(config => this.isSidebarVisible(config))
      .sort((left, right) =>
        (left.sidebar?.order ?? 0) - (right.sidebar?.order ?? 0)
      )
      .map(config => {
        const sidebar = config.sidebar!;
        return {
          subMenuId: sidebar.id,
          subMenuName: sidebar.label,
          isActive: true,
          enableForRoles: config.roles,
          route: config.route,
          childSubMenus: this.buildChildSubMenus(config.pageKey)
        };
      });
  }

  private isVisible(page: PageConfig): boolean {
    const user = this.getCurrentUser();
    const override = this.getUserOverride(page, user);

    if (override) {
      return override.allow;
    }

    if (!user.role) {
      return false;
    }

    return page.roles.some(role =>
      role.trim().toLowerCase() === user.role?.trim().toLowerCase()
    );
  }

  private isSidebarVisible(page: PageConfig): boolean {
    if (this.isVisible(page)) {
      return true;
    }

    return PAGE_CONFIGS.some(config =>
      config.sidebar?.parentKey === page.pageKey &&
      this.isSidebarVisible(config)
    );
  }

  private getUserOverride(
    page: PageConfig,
    user: CurrentUser
  ): UserPermissionOverride | undefined {
    const overrides = [
      ...(page.userOverrides ?? []),
      ...(USER_PERMISSION_OVERRIDES[page.pageKey] ?? [])
    ];

    return overrides.find(override =>
      this.matchesUser(override, user)
    );
  }

  private matchesUser(
    override: UserPermissionOverride,
    user: CurrentUser
  ): boolean {
    if (!override.userId && !override.userEmail) {
      return false;
    }

    const idMatches = !override.userId ||
      override.userId === user.userId;
    const emailMatches = !override.userEmail ||
      override.userEmail.trim().toLowerCase() ===
        user.userEmail?.trim().toLowerCase();

    return idMatches && emailMatches;
  }

  private getCurrentUser(): CurrentUser {
    if (typeof localStorage === 'undefined') {
      return { role: null, userId: null, userEmail: null };
    }

    return {
      role: localStorage.getItem('userRole'),
      userId: localStorage.getItem('userId'),
      userEmail: localStorage.getItem('userEmail')
    };
  }

  private normalizeRoute(route: string): string {
    return route
      .split(/[?#]/)[0]
      .replace(/^\/+/, '')
      .replace(/\/+$/, '');
  }
}
