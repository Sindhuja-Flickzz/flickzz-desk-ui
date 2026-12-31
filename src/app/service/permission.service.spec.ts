import { TestBed } from '@angular/core/testing';
import { USER_PERMISSION_OVERRIDES } from '../data/page-config';
import { PermissionService } from './permission.service';

describe('PermissionService', () => {
  let service: PermissionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PermissionService);
    localStorage.clear();
    delete USER_PERMISSION_OVERRIDES['ritm'];
  });

  afterEach(() => {
    localStorage.clear();
    delete USER_PERMISSION_OVERRIDES['ritm'];
  });

  it('allows a page for a role configured on that page', () => {
    localStorage.setItem('userRole', 'Agent');

    expect(service.canAccessPage('ritm')).toBeTrue();
    expect(service.canAccessPage('settings-page')).toBeTrue();
  });

  it('allows an agent to access the manpower assignment route', () => {
    localStorage.setItem('userRole', 'Agent');

    expect(service.canAccessRoute('manpower-assignment')).toBeTrue();
  });

  it('allows an agent to access the partner collaboration route', () => {
    localStorage.setItem('userRole', 'Agent');

    expect(service.canAccessRoute('partner-collaboration')).toBeTrue();
  });

  it('allows a user-specific override to grant access', () => {
    localStorage.setItem('userRole', 'Admin');
    localStorage.setItem('userEmail', 'agent@example.com');
    USER_PERMISSION_OVERRIDES['ritm'] = [{
      userEmail: 'agent@example.com',
      allow: true
    }];

    expect(service.canAccessPage('ritm')).toBeTrue();
  });

  it('allows a user-specific override to deny access', () => {
    localStorage.setItem('userRole', 'Agent');
    localStorage.setItem('userId', '42');
    USER_PERMISSION_OVERRIDES['ritm'] = [{
      userId: '42',
      allow: false
    }];

    expect(service.canAccessPage('ritm')).toBeFalse();
  });

  it('generates sidebar entries from visible page configuration', () => {
    localStorage.setItem('userRole', 'Agent');

    const sidebar = service.getSidebarItems();

    expect(sidebar.map(item => item.menuName)).toEqual([
      'ServiceCentral',
      'Settings',
      'Project Management'
    ]);
  });

  it('lists all configured organization settings menus', () => {
    localStorage.setItem('userRole', 'Admin');

    const settings = service.getSidebarItems().find(item => item.menuName === 'Settings');
    const organization = settings?.subMenus.find(item => item.subMenuName === 'Organization');

    expect(organization?.childSubMenus.map(item => item.subMenuName)).toEqual([
      'Organization Settings',
      'Business Partner',
      'Environment'
    ]);
    expect(organization?.childSubMenus.map(item => item.route)).toEqual([
      'settings',
      'business-partner',
      'system-audit'
    ]);
  });

  it('shows a sidebar branch when a user override grants a child page', () => {
    localStorage.setItem('userRole', 'Admin');
    localStorage.setItem('userEmail', 'agent@example.com');
    USER_PERMISSION_OVERRIDES['ritm'] = [{
      userEmail: 'agent@example.com',
      allow: true
    }];

    const sidebar = service.getSidebarItems();

    expect(sidebar.map(item => item.menuName)).toContain('ServiceCentral');
  });
});
