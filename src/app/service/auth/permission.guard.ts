import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionService } from '../permission.service';

export const permissionGuard: CanActivateFn = (route) => {
  const permissionService = inject(PermissionService);
  const router = inject(Router);
  const pageKey = route.data['pageKey'];
  const routePath = route.routeConfig?.path;

  const canAccess = typeof pageKey === 'string'
    ? permissionService.canAccessPage(pageKey)
    : typeof routePath === 'string'
      ? permissionService.canAccessRoute(routePath)
      : false;

  return canAccess
    ? true
    : router.createUrlTree(['/access-denied']);
};
