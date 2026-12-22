import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { USER_ROLES } from '../../data/app_constants';
import { CreateRoleRequest, RoleMaster } from '../../models/role-master';
import { RoleService } from '../../service/role.service';
import {
  ConfirmationDialogComponent,
  ConfirmationDialogData
} from '../../shared/confirmation-dialog/confirmation-dialog.component';

interface PendingRole {
  name: string;
}

@Component({
  selector: 'app-role',
  templateUrl: './role.component.html',
  styleUrls: ['./role.component.scss']
})
export class RoleComponent implements OnInit {
  roleForm: FormGroup;
  activeTab: 'create' | 'list' = 'create';
  pendingRoles: PendingRole[] = [];
  roles: RoleMaster[] = [];
  filteredRoles: RoleMaster[] = [];
  roleSearch = '';
  pendingSearch = '';
  formError: { roleName?: string } = {};
  submitError = '';
  submitSuccess = '';
  loadError = '';
  loading = false;
  orgId = 0;
  isSubmitting = false;
  deletingRoleId: number | null = null;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 50];
  totalRecords = 0;
  currentPage = 0;

  constructor(
    private fb: FormBuilder,
    private roleService: RoleService,
    private dialog: MatDialog
  ) {
    this.roleForm = this.fb.group({
      roleName: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.orgId = Number(localStorage.getItem('userOrgId') || 0);
    this.loadRoles();
  }

  selectTab(tab: 'create' | 'list'): void {
    this.activeTab = tab;
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';
    if (tab === 'list') {
      this.loadRoles();
    }
  }

  addRole(): void {
    this.submitError = '';
    this.submitSuccess = '';
    const roleName = this.roleForm.get('roleName')?.value?.trim();

    if (!roleName) {
      this.formError.roleName = 'Role name is required';
      return;
    }

    const normalizedName = roleName.toLowerCase();
    const alreadyPending = this.pendingRoles.some(role => role.name.toLowerCase() === normalizedName);
    const alreadyExists = this.roles.some(role => role.roleName.toLowerCase() === normalizedName);
    if (alreadyPending || alreadyExists) {
      this.formError.roleName = 'Role already exists';
      return;
    }

    this.pendingRoles = [...this.pendingRoles, { name: roleName }];
    this.roleForm.reset();
    this.formError = {};
  }

  removePendingRole(role: PendingRole): void {
    this.pendingRoles = this.pendingRoles.filter(item => item !== role);
  }

  get filteredPendingRoles(): PendingRole[] {
    const term = this.pendingSearch.trim().toLowerCase();
    return term
      ? this.pendingRoles.filter(role => role.name.toLowerCase().includes(term))
      : this.pendingRoles;
  }

  resetForm(): void {
    this.roleForm.reset();
    this.pendingRoles = [];
    this.pendingSearch = '';
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';
  }

  onSave(): void {
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';

    if (this.pendingRoles.length === 0) {
      this.formError.roleName = 'Add at least one role';
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    const userId = Number(localStorage.getItem('userId') || 0);
    const isAdmin = localStorage.getItem('userRole')?.toLowerCase() === USER_ROLES.ADMIN.toLowerCase();
    const request: CreateRoleRequest = {
      roleName: this.pendingRoles.map(role => role.name),
      companyId: Number(localStorage.getItem('userOrgId') || 0),
      isActive: true,
      createdBy: userId,
      isCreatedByAdmin: isAdmin
    };

    this.isSubmitting = true;
    this.roleService.createRole(request).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.submitSuccess = 'Roles created successfully.';
        this.pendingRoles = [];
        this.pendingSearch = '';
        this.roleForm.reset();
        this.activeTab = 'list';
        this.loadRoles();
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Create roles error', err);
        this.submitError = err.error?.description || err.error?.message || 'Failed to create roles.';
        this.loadRoles();
      }
    });
  }

  loadRoles(): void {
    this.loading = true;
    this.loadError = '';
    this.roleService.getAllRoles(this.orgId).subscribe({
      next: (result) => {
        this.roles = Array.isArray(result) ? result : result.attributes || [];
        this.filterRoles();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error('Failed to load roles:', err);
        this.loadError = err.error?.description || 'Failed to load roles. Please try again.';
      }
    });
  }

  filterRoles(): void {
    const term = this.roleSearch.trim().toLowerCase();
    this.filteredRoles = term
      ? this.roles.filter(role => role.roleName.toLowerCase().includes(term))
      : this.roles;
    this.totalRecords = this.filteredRoles.length;
    this.currentPage = 0;
  }

  getPaginatedRoles(): RoleMaster[] {
    const startIndex = this.currentPage * this.pageSize;
    return this.filteredRoles.slice(startIndex, startIndex + this.pageSize);
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  onDeleteRole(role: RoleMaster): void {
    this.submitError = '';
    this.submitSuccess = '';
    const dialogData: ConfirmationDialogData = {
      title: 'Delete Role',
      message: `Are you sure you want to delete role "${role.roleName}"?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      showCancel: true,
      type: 'delete'
    };

    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '420px',
      data: dialogData
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) {
        return;
      }

      this.deletingRoleId = role.roleId;
      this.roleService.deleteRole(role.roleId, this.orgId).subscribe({
        next: () => {
          this.deletingRoleId = null;
          this.submitSuccess = 'Role deleted successfully.';
          this.loadRoles();
        },
        error: (err) => {
          this.deletingRoleId = null;
          console.error('Delete role error', err);
          this.submitError = err.error?.description || err.error?.message || 'Failed to delete role.';
        }
      });
    });
  }
}
