import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PageEvent } from '@angular/material/paginator';
import { MatDialog } from '@angular/material/dialog';
import { BusinessService, CreateBusinessServiceRequest } from '../../models/business-offering';
import { BusinessOfferingService } from '../../service/business-offering.service';
import { ConfirmationDialogComponent, ConfirmationDialogData } from '../../shared/confirmation-dialog/confirmation-dialog.component';
import { USER_ROLES } from '../../data/app_constants';

interface PendingService {
  name: string;
}

@Component({
  selector: 'app-services',
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.scss']
})
export class ServicesComponent implements OnInit {
  serviceForm: FormGroup;
  activeTab: 'create' | 'list' = 'create';
  pendingServices: PendingService[] = [];
  services: BusinessService[] = [];
  filteredServices: BusinessService[] = [];
  serviceSearch = '';
  pendingSearch = '';
  formError: { serviceName?: string } = {};
  submitError = '';
  submitSuccess = '';
  loadError = '';
  loading = false;
  orgId = 0;
  isSubmitting = false;
  deletingServiceId: number | null = null;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 50];
  totalRecords = 0;
  currentPage = 0;

  constructor(
    private fb: FormBuilder,
    private businessOfferingService: BusinessOfferingService,
    private dialog: MatDialog
  ) {
    this.serviceForm = this.fb.group({
      serviceName: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.orgId = Number(localStorage.getItem('userOrgId') || 0);
    this.loadServices();
  }

  selectTab(tab: 'create' | 'list'): void {
    this.activeTab = tab;
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';
    if (tab === 'list') {
      this.loadServices();
    }
  }

  addService(): void {
    this.submitError = '';
    this.submitSuccess = '';
    const serviceName = this.serviceForm.get('serviceName')?.value?.trim();

    if (!serviceName) {
      this.formError.serviceName = 'Service name is required';
      return;
    }

    const normalizedName = serviceName.toLowerCase();
    const alreadyPending = this.pendingServices.some(service => service.name.toLowerCase() === normalizedName);
    const alreadyExists = this.services.some(service => service.serviceName.toLowerCase() === normalizedName);
    if (alreadyPending || alreadyExists) {
      this.formError.serviceName = 'Service already exists';
      return;
    }

    this.pendingServices = [...this.pendingServices, { name: serviceName }];
    this.serviceForm.reset();
    this.formError = {};
  }

  removePendingService(service: PendingService): void {
    this.pendingServices = this.pendingServices.filter(item => item !== service);
  }

  get filteredPendingServices(): PendingService[] {
    const term = this.pendingSearch.trim().toLowerCase();
    return term
      ? this.pendingServices.filter(service => service.name.toLowerCase().includes(term))
      : this.pendingServices;
  }

  resetForm(): void {
    this.serviceForm.reset();
    this.pendingServices = [];
    this.pendingSearch = '';
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';
  }

  onSave(): void {
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';

    if (this.pendingServices.length === 0) {
      this.formError.serviceName = 'Add at least one service';
      return;
    }

    if (this.isSubmitting) {
      return;
    }

    const userId = Number(localStorage.getItem('userId') || 0);
    const isAdmin = localStorage.getItem('userRole')?.toLowerCase() === USER_ROLES.ADMIN.toLowerCase();
    const request: CreateBusinessServiceRequest = {
      serviceName: this.pendingServices.map(service => service.name),
      companyId: Number(localStorage.getItem('userOrgId') || 0),
      isActive: true,
      createdBy: userId,
      isCreatedByAdmin: isAdmin
    };

    this.isSubmitting = true;
    this.businessOfferingService.createBusinessService(request).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.submitSuccess = 'Services created successfully.';
        this.pendingServices = [];
        this.pendingSearch = '';
        this.serviceForm.reset();
        this.activeTab = 'list';
        this.loadServices();
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Create services error', err);
        this.submitError = err.error?.description || err.error?.message || 'Failed to create services.';
        this.loadServices();
      }
    });
  }

  loadServices(): void {
    this.loading = true;
    this.loadError = '';
    this.businessOfferingService.getAllServices(this.orgId).subscribe({
      next: (result) => {
        this.services = Array.isArray(result) ? result : result.attributes || [];
        this.filterServices();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error('Failed to load services:', err);
        this.loadError = err.error?.description || 'Failed to load services. Please try again.';
      }
    });
  }

  filterServices(): void {
    const term = this.serviceSearch.trim().toLowerCase();
    this.filteredServices = term
      ? this.services.filter(service => service.serviceName.toLowerCase().includes(term))
      : this.services;
    this.totalRecords = this.filteredServices.length;
    this.currentPage = 0;
  }

  getPaginatedServices(): BusinessService[] {
    const startIndex = this.currentPage * this.pageSize;
    return this.filteredServices.slice(startIndex, startIndex + this.pageSize);
  }

  onPageChange(event: PageEvent): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  onDeleteService(service: BusinessService): void {
    this.submitError = '';
    this.submitSuccess = '';
    const dialogData: ConfirmationDialogData = {
      title: 'Delete Service',
      message: `Are you sure you want to delete service "${service.serviceName}"?`,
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

      this.deletingServiceId = service.serviceId;
      this.businessOfferingService.deleteBusinessService(service.serviceId, this.orgId).subscribe({
        next: () => {
          this.deletingServiceId = null;
          this.submitSuccess = 'Service deleted successfully.';
          this.loadServices();
        },
        error: (err) => {
          this.deletingServiceId = null;
          console.error('Delete service error', err);
          this.submitError = err.error?.description || err.error?.message || 'Failed to delete service.';
        }
      });
    });
  }
}
