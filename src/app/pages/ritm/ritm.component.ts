import { Component, ElementRef, HostListener, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RitmService } from '../../service/ritm.service';
import { CompanyService } from '../../service/company.service';
import { PriorityMaster } from '../../models/priority-master';
import { ApproverItem, CatalogTask, ChangeRequestItem, LogEntry, NoteItem, TaskSlaItem, UserProfile, WorkflowStage } from '../../models/ritm.model';
import { AgentMaster } from 'src/app/models/agent-master';
import { CompanyRole } from 'src/app/models/company-master';
import { CategoryMaster, CategorySubCategory } from '../../models/category-master';
import { RequestType } from '../../models/request-type.model';
import { CategoryService } from '../../service/category.service';
import { RequestTypeService } from '../../service/request-type.service';
import { SupportGroupService } from '../../service/support-group.service';
import { VariantService } from '../../service/variant.service';
import { USER_ROLES } from '../../data/app_constants';  

@Component({
  selector: 'app-ticket',
  templateUrl: './ritm.component.html',
  styleUrls: ['./ritm.component.scss']
})
export class TicketComponent implements OnInit, OnDestroy {
  requestTypeCode = 'RITM';
  workItemId = 'RITM';
  ritmForm!: FormGroup;
  taskForm!: FormGroup;
  users: AgentMaster[] = [];
  ritmStatuses: any[] = [];
  priorities: PriorityMaster[] = [];
  notes: NoteItem[] = [];
  logs: LogEntry[] = [];
  workflowStages: WorkflowStage[] = [];
  approvers: ApproverItem[] = [];
  taskSlas: TaskSlaItem[] = [];
  changeRequests: ChangeRequestItem[] = [];
  catalogTasks: CatalogTask[] = [];
  submitting = false;
  loading = false;
  submitError = '';
  submitSuccess = '';
  currentUser?: AgentMaster;
  selectedPriority?: PriorityMaster;
  isEditMode = false;
  ritmId = '';
  businessPartnerId: number | null = null;
  role = localStorage.getItem('userRole') || '';
  orgId = localStorage.getItem('userOrgId') || '';
  bpOptions: CompanyRole[] = [];
  categories: CategoryMaster[] = [];
  requestTypes: RequestType[] = [];
  requestTypesLoading = true;
  statusesLoading = false;
  private requestTypesLoadFailed = false;
  subCategories: CategorySubCategory[] = [];
  private currentTimeTimer: ReturnType<typeof setInterval> | null = null;
  watchListSearch = '';
  watchListOpen = false;
  formSubmitted = false;
  attachmentFiles: File[] = [];
  @ViewChild('watchListDropdown') watchListDropdown?: ElementRef<HTMLElement>;
  requestDetailsExpanded = false;
  assignmentGroupId: number | null = null;
  showSuccessScreen = false;
  successRitmDetails: any = null;
  successWasUpdate = false;
  templates: any[] = [];
  expandedTemplates: Record<string, boolean> = {};
  templatesLoading = false;
  private fieldTypeMap = new Map<number, string>();
  private existingTemplateDetails: any[] = [];
  private existingStatusValue: any = null;
  private resolutionDateRequestId = 0;
  private supportGroupRequestId = 0;
  resolutionDateLoading = false;
  resolutionDateError = '';

  constructor(
    private fb: FormBuilder,
    private ritmService: RitmService,
    private companyService: CompanyService,
    private categoryService: CategoryService,
    private requestTypeService: RequestTypeService,
    private supportGroupService: SupportGroupService,
    private variantService: VariantService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.orgId = localStorage.getItem('userOrgId') || '';
   }

  ngOnInit(): void {
    const navigationState = history.state as {
      itemId?: string | number;
      workItemId?: string | number;
      requestType?: string;
    };
    this.requestTypeCode = (
      this.route.snapshot.queryParamMap.get('requestType')
      || this.route.snapshot.paramMap.get('requestType')
      || this.route.snapshot.data['requestType']
      || navigationState?.requestType
      || 'RITM'
    ).trim().toUpperCase();
    this.workItemId = String(
      this.route.snapshot.queryParamMap.get('workItemId')
      || this.route.snapshot.queryParamMap.get('itemId')
      || navigationState?.workItemId
      || navigationState?.itemId
      || this.route.snapshot.paramMap.get('requestType')
      || this.route.snapshot.data['requestType']
      || 'RITM'
    );
    this.initializeForms();
    this.initializePage();
    this.loadTemplateDetails();
  }

  @HostListener('document:click', ['$event'])
  closeWatchListOnOutsideClick(event: MouseEvent): void {
    const clickedElement = event.target as Node;
    if (this.watchListOpen && !this.watchListDropdown?.nativeElement.contains(clickedElement)) {
      this.watchListOpen = false;
    }
  }

  private initializeForms(): void {
    this.ritmForm = this.fb.group({
      ritmNumber: [{ value: '', disabled: true }],
      openedBy: [{ value: '', disabled: true }],
      requestedFor: ['', Validators.required],
      location: [{ value: '', disabled: true }],
      availabilityTime: [{ value: '', disabled: true }],
      currentTime: [{ value: '', disabled: true }],
      requestTypeId: ['', Validators.required],
      category: ['', Validators.required],
      subCategory: ['', Validators.required],
      assignmentGroup: [''],
      priority: ['', Validators.required],
      customerResolution: [{ value: '', disabled: true }],
      status: [''],
      assignedTo: [''],
      watchList: [],
      attachments: [[]]
    });

    this.taskForm = this.fb.group({
      title: ['', Validators.required],
      assignedTo: ['', Validators.required],
      dueDate: ['', Validators.required]
    });

    this.ritmForm.get('priority')?.valueChanges.subscribe(priorityId => {
      this.selectedPriority = this.priorities.find(priority => Number(priority.priorityId) === Number(priorityId));
      this.loadResolutionDate(priorityId);
    });

    this.ritmForm.get('requestedFor')?.valueChanges.subscribe(value => {
      this.setRequestedForLocation(value);
    });

    this.ritmForm.get('category')?.valueChanges.subscribe(categoryId => {
      this.loadSubCategories(categoryId);
    });

    this.ritmForm.get('subCategory')?.valueChanges.subscribe(subCategoryId => {
      this.loadSupportGroup(subCategoryId);
    });

  }

  private initializePage(): void {
    this.loading = true;
    this.loadUsers();
    this.loadRequestTypes();

    const id = this.route.snapshot.queryParamMap.get('id');
    const navigationState = this.router.getCurrentNavigation()?.extras?.state as { ritmData?: any } | undefined;
    const existingRitmData = navigationState?.ritmData || history.state?.ritmData;

    if (!id) {
      this.loadRitmStatuses();
    }

    this.companyService.getServiceActiveProviderList(Number(this.orgId)).subscribe({
        next: (response) => {
          this.bpOptions = (response as any).attributes || response || [];
          const matchingRole = this.bpOptions.find((bp) => {
            return bp.company?.companyId != null && bp.mappedCompany?.companyId != null
              && bp.company.companyId === bp.mappedCompany.companyId;
          });
          this.businessPartnerId = matchingRole?.businessPartnerId ?? null;
          this.loadCategories();
          this.loadPriorities();

        },
        error: () => {
          console.error('Failed to load business partners');
        }
      });
    if (id) {
      this.isEditMode = true;
      this.ritmId = id;
      if (existingRitmData) {
        this.populateFormFromRitm(existingRitmData);
      } else {
        this.loadRitmDetails(id);
      }
    }
  }

  private loadRequestTypes(): void {
    this.requestTypesLoading = true;
    this.requestTypeService.getRequestTypesByWorkItem(this.workItemId, this.orgId).subscribe({
      next: response => {
        const requestTypes = Array.isArray(response) ? response : response?.attributes || [];
        this.requestTypes = Array.isArray(requestTypes) ? requestTypes : [];
        this.requestTypesLoading = false;
        this.requestTypesLoadFailed = false;
        if (!this.isEditMode && this.requestTypes.length === 0) {
          this.submitError = 'No request types are configured for this work item. Please contact your administrator.';
        }
      },
      error: error => {
        this.requestTypes = [];
        this.requestTypesLoading = false;
        this.requestTypesLoadFailed = true;
        this.submitError = 'Unable to load request types.';
        console.error(error);
      }
    });
  }

  private loadTemplateDetails(): void {
    this.templatesLoading = true;
    this.variantService.getFieldTypeList(this.orgId).subscribe({
      next: response => {
        const fieldTypes = this.normalizeArray<any>(response?.attributes || response);
        this.fieldTypeMap = new Map(fieldTypes.map(fieldType => [
          Number(fieldType.typeId),
          String(fieldType.code || fieldType.label || '')
        ]));
        this.fetchRitmTemplateDetails();
      },
      error: () => this.fetchRitmTemplateDetails()
    });
  }

  private fetchRitmTemplateDetails(): void {
    this.variantService.getRitmTemplateDetails(this.orgId, this.workItemId).subscribe({
      next: response => {
        const templates = this.normalizeArray<any>(response?.attributes || response);
        this.templates = templates.map(template => ({
          ...template,
          templateDetails: this.normalizeArray<any>(template?.templateDetails || template?.details).map(field => ({
            ...field,
            value: this.getExistingTemplateValue(field),
            defaultApplied: false
          }))
        }));
        this.applyExistingTemplateValues();
        this.templatesLoading = false;
      },
      error: error => {
        this.templates = [];
        this.templatesLoading = false;
        this.submitError = `Unable to load ${this.requestTypeCode} template details.`;
      }
    });
  }

  getTemplateFields(template: any): any[] {
    return Array.isArray(template?.templateDetails) ? template.templateDetails : [];
  }

  get hasAvailableTemplate(): boolean {
    return this.templates.some(template =>
      (template?.templateId != null && String(template.templateId).trim() !== '')
      || (typeof template?.templateName === 'string' && template.templateName.trim() !== '')
      || this.getTemplateFields(template).length > 0
    );
  }

  getTemplateKey(template: any, index: number): string {
    return String(template?.templateId ?? template?.templateName ?? index) + ':' + index;
  }

  isTemplateExpanded(template: any, index: number): boolean {
    return this.expandedTemplates[this.getTemplateKey(template, index)] === true;
  }

  toggleTemplate(template: any, index: number): void {
    const key = this.getTemplateKey(template, index);
    this.expandedTemplates[key] = !this.isTemplateExpanded(template, index);
  }

  getFieldType(field: any): string {
    const fieldType = field?.fieldTypeCode || field?.fieldTypeLabel || field?.fieldType
      || this.fieldTypeMap.get(Number(field?.fieldTypeId)) || field?.fieldTypeId || 'TEXTBOX';
    return String(fieldType).toUpperCase().replace(/[-\s]/g, '_');
  }

  getFieldOptions(field: any): any[] {
    return Array.isArray(field?.options) ? field.options : [];
  }

  hasDefaultValue(field: any): boolean {
    return field?.defaultValue !== null && field?.defaultValue !== undefined && String(field.defaultValue) !== '';
  }

  applyDefaultValue(field: any): void {
    if (this.hasDefaultValue(field)) {
      field.value = field.defaultValue;
      field.defaultApplied = true;
      field.userValue = '';
      field.templateError = '';
    }
  }

  isFieldLocked(field: any): boolean {
    return field?.defaultApplied === true && field?.editable === false;
  }

  private getExistingTemplateValue(field: any): any {
    const existingDetails = this.existingTemplateDetails;
    if (Array.isArray(existingDetails)) {
      const existing = existingDetails.find((item: any) => Number(item?.fieldId) === Number(field?.fieldId));
      return existing?.value ?? existing?.fieldValue ?? '';
    }
    return '';
  }

  private applyExistingTemplateValues(): void {
    this.templates.forEach(template => this.getTemplateFields(template).forEach(field => {
      const value = this.getExistingTemplateValue(field);
      if (value !== '') {
        field.value = value;
      }
    }));
  }

  private getTemplatePayload(): any[] {
    return this.templates.flatMap(template => this.getTemplateFields(template).map(field => ({
      fieldId: field.fieldId,
      value: this.getUserTemplateValue(field)
    })));
  }

  private getUserTemplateValue(field: any): any {
    return field.defaultApplied ? field.userValue : (field.userValue ?? field.value ?? '');
  }

  isMandatoryTemplateField(field: any): boolean {
    return field?.mandatory === true || field?.mandatory === 'true' || field?.isMandatory === true;
  }

  onTemplateFieldChange(field: any, value: any): void {
    field.userValue = value;
    field.templateError = '';
  }

  private normalizeSupportGroups(response: any): any[] {
    const unwrap = (value: any): any[] => {
      if (Array.isArray(value)) {
        return value.flatMap(unwrap);
      }
      if (!value || typeof value !== 'object') {
        return [];
      }

      const groupKeys = ['supportGroupId', 'groupId', 'id', 'groupName', 'supportGroupName', 'name'];
      if (groupKeys.some(key => value[key] != null)) {
        return [value];
      }

      for (const key of ['attributes', 'data', 'items', 'result', 'supportGroups', 'supportGroup', 'assignmentGroups', 'assignmentGroup', 'groups', 'group']) {
        if (value[key] != null) {
          return unwrap(value[key]);
        }
      }

      return Object.values(value).flatMap(unwrap);
    };

    return unwrap(response);
  }

  private validateTemplateFields(): boolean {
    let isValid = true;
    this.templates.forEach(template => this.getTemplateFields(template).forEach(field => {
      field.templateError = '';
      if (this.isMandatoryTemplateField(field)) {
        const value = this.getUserTemplateValue(field);
        const isEmpty = value === null || value === undefined || (typeof value === 'string' && value.trim() === '');
        if (isEmpty) {
          field.templateError = `${field.fieldName || 'This field'} is required.`;
          isValid = false;
        }
      }
    }));
    return isValid;
  }

  private loadCategories(): void {
    this.categoryService.getAllCategories(this.businessPartnerId).subscribe({
      next: response => {
        this.categories = this.normalizeArray<CategoryMaster>(response?.attributes || response);
      },
      error: () => {
        this.categories = [];
        this.submitError = 'Unable to load category list.';
      }
    });
  }

  private loadSubCategories(
    categoryId: number | null,
    selectedSubCategoryId?: number | string | null,
    existingAssignmentGroup?: any
  ): void {
    this.subCategories = [];
    if (selectedSubCategoryId === undefined) {
      this.ritmForm.get('subCategory')?.reset('', { emitEvent: false });
      this.ritmForm.get('assignmentGroup')?.reset('', { emitEvent: false });
      this.assignmentGroupId = null;
    }
    if (!categoryId) {
      return;
    }
    this.categoryService.getSubCategories(categoryId).subscribe({
      next: response => {
        this.subCategories = this.normalizeArray<CategorySubCategory>(response?.attributes || response);
        if (selectedSubCategoryId !== undefined && selectedSubCategoryId !== null && selectedSubCategoryId !== '') {
          const matchedSubCategory = this.subCategories.find(subCategory =>
            Number(subCategory.subCategoryId) === Number(selectedSubCategoryId)
          );
          const resolvedSubCategoryId = matchedSubCategory?.subCategoryId ?? Number(selectedSubCategoryId);
          this.ritmForm.get('subCategory')?.setValue(resolvedSubCategoryId, { emitEvent: false });
          this.loadSupportGroup(resolvedSubCategoryId, existingAssignmentGroup);
        }
      },
      error: () => {
        this.submitError = 'Unable to load sub-category list.';
      }
    });
  }

  private loadSupportGroup(subCategoryId: number | string | null, existingAssignmentGroup?: any): void {
    const requestId = ++this.supportGroupRequestId;
    if (existingAssignmentGroup === undefined) {
      this.ritmForm.get('assignmentGroup')?.reset('', { emitEvent: false });
      this.assignmentGroupId = null;
    }
    if (!subCategoryId) {
      return;
    }
    this.supportGroupService.getSupportGroupBySubCategory(Number(subCategoryId)).subscribe({
      next: response => {
        if (requestId !== this.supportGroupRequestId) {
          return;
        }
        const existingGroupId = typeof existingAssignmentGroup === 'object'
          ? existingAssignmentGroup.supportGroupId ?? existingAssignmentGroup.groupId ?? existingAssignmentGroup.id
          : existingAssignmentGroup;
        const supportGroups = this.normalizeSupportGroups(response)
          .map(candidate => candidate?.supportGroup ?? candidate?.assignmentGroup ?? candidate?.group ?? candidate);
        const group = supportGroups.find(candidate =>
          existingGroupId != null
          && Number(candidate?.supportGroupId ?? candidate?.groupId ?? candidate?.id) === Number(existingGroupId)
        ) ?? supportGroups[0];
        const resolvedGroupId = group?.supportGroupId ?? group?.groupId ?? group?.id ?? existingGroupId ?? null;
        this.assignmentGroupId = resolvedGroupId;
        this.ritmForm.get('assignmentGroup')?.setValue(this.readDisplayName(
          group ?? existingAssignmentGroup,
          ['groupName', 'supportGroupName', 'name']
        ));
      },
      error: () => {
        if (requestId !== this.supportGroupRequestId) {
          return;
        }
        this.submitError = 'Unable to load assignment group.';
      }
    });
  }

  private loadUsers(): void {
    const orgId = localStorage.getItem('userOrgId') || '';
    this.ritmService.getAgents(orgId).subscribe({
      next: (users: AgentMaster[] | any) => {
        const userList = (users as any)?.attributes ?? users;
        this.users = Array.isArray(userList) ? userList : [];
        this.setCurrentUser();
        this.ritmForm.patchValue({
          openedBy: this.getOpenedByDisplayName(this.ritmForm.get('openedBy')?.value)
        }, { emitEvent: false });
        this.setRequestedForDefault();
        this.setRequestedForLocation(this.ritmForm.get('requestedFor')?.value);
        if (!this.isEditMode) {
          this.applyFormDefaults();
        }
        // this.loadSupportTabs();
      },
      error: (err: unknown) => {
        this.submitError = 'Unable to load user list.';
        console.error(err);
      }
    });
  }

  private getCurrentRitmStatusId(ritm: any): number | null {
    const status = ritm?.status;
    const statusId = ritm?.statusId
      ?? (status && typeof status === 'object' ? status.statusId ?? status.id : status);
    const numericStatusId = Number(statusId);
    return Number.isInteger(numericStatusId) && numericStatusId > 0 ? numericStatusId : null;
  }

  private loadRitmStatuses(currentStatusId?: number, ritm?: any): void {
    this.statusesLoading = true;
    const orgId = localStorage.getItem('userOrgId') || this.orgId;
    const statusesRequest = currentStatusId !== undefined
      ? this.ritmService.getVisibleStatuses(Number(orgId), currentStatusId, this.requestTypeCode)
      : this.ritmService.getActiveStatuses(orgId, this.workItemId);

    statusesRequest.subscribe({
      next: (response: any) => {
        this.statusesLoading = false;
        const statuses = response?.attributes ?? response ?? [];
        this.ritmStatuses = Array.isArray(statuses) ? statuses : [];
        if (!this.isEditMode && this.ritmStatuses.length === 0) {
          this.submitError = `No active statuses are configured for ${this.requestTypeCode}. Ticket creation is unavailable.`;
        }
        if (currentStatusId !== undefined && ritm) {
          const currentStatus = ritm.status && typeof ritm.status === 'object'
            ? ritm.status
            : { statusId: currentStatusId, statusCode: this.getRitmStatusValue(ritm.status ?? ritm.statusCode) };
          const hasCurrentStatus = this.ritmStatuses.some(status =>
            String(status.statusId ?? status.id) === String(currentStatusId)
          );
          if (!hasCurrentStatus) {
            this.ritmStatuses = [currentStatus, ...this.ritmStatuses];
          }
        }
        this.applyExistingStatusValue();
      },
      error: (err: unknown) => {
        this.statusesLoading = false;
        this.ritmStatuses = [];
        this.submitError = this.isEditMode
          ? 'Unable to load available statuses for this RITM.'
          : 'Unable to load active statuses. Ticket creation is unavailable.';
        console.error(err);
      }
    });
  }

  private loadPriorities(): void {
    this.ritmService.getAllActivePriorities(this.businessPartnerId).subscribe({
      next: (priorities: PriorityMaster[] | any) => {
        this.priorities = (priorities as any).attributes || [];
        this.selectedPriority = this.priorities.find(priority => priority.priorityId === this.ritmForm.get('priority')?.value);
      },
      error: (err: unknown) => {
        this.submitError = 'Unable to load priority list.';
        console.error(err);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  private setCurrentUser(): void {
    const currentUserId = localStorage.getItem('userId') || '';
    const matchedUser = this.users.find(user => user.agentId === Number(currentUserId));
    this.currentUser = matchedUser || this.users[0];
  }

  private setRequestedForDefault(): void {
    if (!this.ritmForm.get('requestedFor')?.value && this.currentUser) {
      this.ritmForm.get('requestedFor')?.setValue(this.currentUser.agentId);
    }
  }

  public setRequestedForLocation(requestedForId: number): void {
    const normalizedRequestedForId = Number(requestedForId);
    this.removeExcludedWatchListUsers(normalizedRequestedForId);
    const user = this.users.find(item => item.agentId === normalizedRequestedForId);
    if (user) {
      this.ritmForm.patchValue({
        location: user.city?.cityName || user.country?.countryName || '',
        availabilityTime: this.formatAvailabilityTime(user.calendar?.workFrom, user.calendar?.workTo),
        currentTime: this.getLocalTime(user.city?.timezone)
      });
      this.startCurrentTimeTicker(user.city?.timezone);
    }
  }

  get watchListUsers(): AgentMaster[] {
    const requestedForId = Number(this.ritmForm.get('requestedFor')?.value);
    const openedBy = `${this.ritmForm.get('openedBy')?.value || ''}`.trim().toLowerCase();

    return this.users.filter(user => {
      if (user.agentId === requestedForId || user.agentId === this.currentUser?.agentId) {
        return false;
      }

      const identityValues = [
        `${user.agentId}`,
        user.agentName,
        user.accessId,
        `${user.agentName} (${user.accessId})`
      ].map(value => `${value || ''}`.trim().toLowerCase());

      return !openedBy || !identityValues.includes(openedBy);
    });
  }

  private removeExcludedWatchListUsers(requestedForId = Number(this.ritmForm.get('requestedFor')?.value)): void {
    const allowedIds = new Set(this.watchListUsers.map(user => user.agentId));
    const selectedIds = this.normalizeWatchListIds(this.ritmForm.get('watchList')?.value || []);
    this.ritmForm.get('watchList')?.setValue(
      selectedIds.filter((agentId: number) => allowedIds.has(agentId) && agentId !== requestedForId),
      { emitEvent: false }
    );
  }

  private normalizeWatchListIds(value: unknown): number[] {
    const items = Array.isArray(value) ? value : [];
    return [...new Set(items
      .map(item => {
        if (typeof item === 'object' && item !== null) {
          const record = item as Record<string, unknown>;

          const nestedAgent = typeof record['agent'] === 'object' && record['agent'] !== null
            ? record['agent'] as Record<string, unknown>
            : null;

          const watchedBy = typeof record['watchedBy'] === 'object' && record['watchedBy'] !== null
            ? record['watchedBy'] as Record<string, unknown>
            : null;

          const watchedAgent = typeof record['watcher'] === 'object' && record['watcher'] !== null
            ? record['watcher'] as Record<string, unknown>
            : null;

          return record['agentId']
            ?? record['id']
            ?? nestedAgent?.['agentId']
            ?? nestedAgent?.['id']
            ?? watchedBy?.['agentId']
            ?? watchedBy?.['id']
            ?? watchedAgent?.['agentId']
            ?? watchedAgent?.['id'];
        }
        return item;
      })
      .map(id => Number(id))
      .filter((id) => !Number.isNaN(id) && id > 0))];
  }

  ngOnDestroy(): void {
    this.stopCurrentTimeTicker();
  }

  private startCurrentTimeTicker(timezone?: string): void {
    this.stopCurrentTimeTicker();
    if (!timezone) {
      return;
    }
    this.currentTimeTimer = setInterval(() => {
      this.ritmForm.get('currentTime')?.setValue(this.getLocalTime(timezone));
    }, 1000);
  }

  private stopCurrentTimeTicker(): void {
    if (this.currentTimeTimer) {
      clearInterval(this.currentTimeTimer);
      this.currentTimeTimer = null;
    }
  }

  private formatAvailabilityTime(workFrom?: string, workTo?: string): string {
    if (!workFrom || !workTo) {
      return '';
    }
    return `${workFrom} - ${workTo}`;
  }

  private getLocalTime(timezone?: string): string {
    if (!timezone) {
      return '';
    }
    try {
      return new Date().toLocaleString('en-US', {
        timeZone: timezone,
        hour12: true,
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch (error) {
      console.error('Error getting local time:', error);
      return '';
    }
  }

  public get currentUserId(): string {
    return localStorage.getItem('userId') || '';
  }

  private applyFormDefaults(): void {
    const requestedForId = this.currentUser?.agentId || '';

    this.ritmForm.patchValue({
      openedBy: this.getCurrentUserDisplayName(),
      requestedFor: requestedForId,
      location: this.currentUser?.city?.cityName || this.currentUser?.country?.countryName || ''
    });
    this.generateRitmNumber();

    if (!this.ritmForm.get('requestedFor')?.value) {
      this.ritmForm.get('requestedFor')?.setValue(requestedForId);
    }
  }

  private populateFormFromRitm(item: any): void {
    const ritm = item?.attributes || item || {};
    const categoryId = ritm.categoryId ?? ritm.category?.categoryId ?? ritm.category?.id
      ?? (typeof ritm.category === 'number' || typeof ritm.category === 'string' ? ritm.category : '');
    const subCategoryId = ritm.subCategoryId ?? ritm.subCategory?.subCategoryId ?? ritm.subCategory?.id
      ?? (typeof ritm.subCategory === 'number' || typeof ritm.subCategory === 'string' ? ritm.subCategory : '');
    const existingAssignmentGroup = ritm.supportGroup ?? ritm.assignmentGroup
      ?? ritm.supportGroupId ?? ritm.assignmentGroupId;
    this.existingTemplateDetails = ritm.templateDetails || ritm.templateFields || [];
    this.applyExistingTemplateValues();
    this.ritmForm.patchValue({
      ritmNumber: ritm.ticketNumber || ritm.ritmNumber || ritm.requestNumber || '',
      openedBy: this.getOpenedByDisplayName(
        ritm.openedByName ?? ritm.requestedByName ?? ritm.openedBy ?? ritm.requestedBy
      ),
      requestedFor: ritm.requestedFor.agentId,
      location: ritm.location || this.currentUser?.city?.cityName || this.currentUser?.country?.countryName || '',
      availabilityTime: this.formatAvailabilityTime(this.currentUser?.calendar?.workFrom, this.currentUser?.calendar?.workTo),
      currentTime: this.getLocalTime(this.currentUser?.city?.timezone),
      requestTypeId: ritm.requestTypeId ?? ritm.requestType?.requestTypeId ?? '',
      category: categoryId,
      subCategory: subCategoryId,
      assignmentGroup: this.readDisplayName(existingAssignmentGroup, ['groupName', 'supportGroupName', 'name']),
      priority: ritm.priority.priorityId || '',
      customerResolution: this.toDateTimeLocalValue(ritm.customerResolution ?? ritm.customerResolutionDate ?? ''),
      status: '',
      assignedTo: this.getAssignedAgentId(ritm.assignedTo ?? ritm.assignedToId),
      watchList: this.normalizeWatchListIds(ritm.watchlist || []),
      shortDescription: ritm.shortDescription || '',
      description: ritm.description || '',
      stepsToReproduce: ritm.stepsToReproduce || '',
      otherNotes: ritm.otherNotes || ''
    }, { emitEvent: false });
    this.loadSubCategories(Number(categoryId) || null, subCategoryId, existingAssignmentGroup);
    this.selectedPriority = this.priorities.find(priority => Number(priority.priorityId) === Number(ritm.priority?.priorityId));
    this.loadResolutionDate(ritm.priority?.priorityId, ritm.customerResolution ?? ritm.customerResolutionDate ?? '');
    this.existingStatusValue = ritm.status ?? ritm.statusId ?? ritm.statusCode ?? '';
    const currentStatusId = this.getCurrentRitmStatusId(ritm);
    if (currentStatusId !== null) {
      this.loadRitmStatuses(currentStatusId, ritm);
    }
    this.assignmentGroupId = typeof existingAssignmentGroup === 'object'
      ? existingAssignmentGroup.supportGroupId ?? existingAssignmentGroup.groupId ?? existingAssignmentGroup.id ?? null
      : existingAssignmentGroup ?? null;
    this.loading = false;
  }

  private getRitmStatusValue(status: any): string {
    if (status && typeof status === 'object') {
      return String(status.statusCode ?? status.statusName ?? status.name ?? status.statusId ?? '');
    }
    return status == null ? '' : String(status);
  }

  private applyExistingStatusValue(): void {
    if (this.existingStatusValue === null || this.existingStatusValue === undefined || this.existingStatusValue === '') {
      return;
    }

    const existingStatus = this.existingStatusValue;
    const statusId = existingStatus && typeof existingStatus === 'object'
      ? existingStatus.statusId ?? existingStatus.id
      : existingStatus;
    const statusCode = this.getRitmStatusValue(existingStatus);
    const matchingStatus = this.ritmStatuses.find(status =>
      (statusId != null && String(status.statusId ?? status.id) === String(statusId))
      || (statusCode && String(status.statusCode ?? status.statusName ?? status.name).toLowerCase() === statusCode.toLowerCase())
    );

    if (matchingStatus) {
      this.ritmForm.get('status')?.setValue(
        String(matchingStatus.statusId ?? matchingStatus.id)
      );
    }
  }

  private getAssignedAgentId(assignedTo: any): number | string {
    if (assignedTo && typeof assignedTo === 'object') {
      return assignedTo.agentId ?? assignedTo.id ?? assignedTo.userId ?? '';
    }
    return assignedTo ?? '';
  }

  private loadResolutionDate(priorityId: number | string | null, existingDate = ''): void {
    const requestId = ++this.resolutionDateRequestId;
    const dateControl = this.ritmForm.get('customerResolution');
    this.resolutionDateError = '';

    if (priorityId === null || priorityId === undefined || priorityId === '') {
      this.resolutionDateLoading = false;
      dateControl?.setValue('', { emitEvent: false });
      dateControl?.disable({ emitEvent: false });
      return;
    }

    this.resolutionDateLoading = true;
    dateControl?.setValue(this.toDateTimeLocalValue(existingDate), { emitEvent: false });
    dateControl?.disable({ emitEvent: false });
    this.ritmService.getResolutionDate(Number(priorityId)).subscribe({
      next: (response: any) => {
        if (requestId !== this.resolutionDateRequestId) {
          return;
        }
        const resolutionDate = response?.attributes !== undefined ? response.attributes : response;
        const dateValue = resolutionDate;
        if (dateValue === null) {
          dateControl?.enable({ emitEvent: false });
          dateControl?.setValue(this.toDateTimeLocalValue(existingDate), { emitEvent: false });
        } else {
          dateControl?.setValue(this.toDateTimeLocalValue(dateValue), { emitEvent: false });
        }
        this.resolutionDateLoading = false;
      },
      error: (err: unknown) => {
        if (requestId !== this.resolutionDateRequestId) {
          return;
        }
        this.resolutionDateLoading = false;
        this.resolutionDateError = 'Unable to load the customer resolution date.';
        console.error(err);
      }
    });
  }

  private toDateTimeLocalValue(value: unknown): string {
    if (value == null || value === '') {
      return '';
    }
    const dateTimeValue = String(value).trim().replace(' ', 'T');
    const match = dateTimeValue.match(/^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/);
    return match ? `${match[1]}T${match[2] || '00:00'}` : '';
  }

  private loadRitmDetails(ritmId: string): void {
    this.loading = true;
    this.ritmService.getRitmById(ritmId).subscribe({
      next: (response: any) => {
        const item = response?.attributes || response || {};
        this.populateFormFromRitm(item);
      },
      error: (err: unknown) => {
        this.submitError = 'Unable to load RITM details for editing.';
        console.error(err);
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  private loadSupportTabs(): void {
    const userId = localStorage.getItem('userId') || '';
    // this.ritmService.getNotes(userId).subscribe({ next: (notes: NoteItem[] | any) => this.notes = this.normalizeArray(notes) });
    if (this.ritmId) {
      this.ritmService.getLogs(this.ritmId).subscribe({ next: (logs: LogEntry[] | any) => this.logs = this.normalizeArray(logs) });
      this.ritmService.getWorkflow(this.ritmId).subscribe({ next: (workflow: WorkflowStage[] | any) => this.workflowStages = this.normalizeArray(workflow) });
      this.ritmService.getTaskSlas(this.ritmId).subscribe({ next: (slas: TaskSlaItem[] | any) => this.taskSlas = this.normalizeArray(slas) });
      this.ritmService.getChangeRequests(this.ritmId).subscribe({ next: (changes: ChangeRequestItem[] | any) => this.changeRequests = this.normalizeArray(changes) });
    }
    // this.ritmService.getApprovers().subscribe({ next: (approvers: ApproverItem[] | any) => this.approvers = this.normalizeArray(approvers) });
  }

  private generateRitmNumber(): void {
    this.ritmService.getRequestNumber(this.workItemId, this.orgId).subscribe({
      next: response => this.ritmForm.get('ritmNumber')?.setValue(response.attributes),
      error: (err: unknown) => {
        this.submitError = 'Unable to generate '+ this.requestTypeCode+' number.';
        console.error(err);
      }
    });
  }

  private getCurrentUserDisplayName(): string {
    if (this.currentUser) {
      return `${this.currentUser.agentName} (${this.currentUser.accessId})`.trim();
    }
    return localStorage.getItem('userId') || 'Unknown User';
  }

  private getOpenedByDisplayName(openedBy: any): string {
    if (openedBy && typeof openedBy === 'object') {
      const name = openedBy.agentName || openedBy.name || openedBy.userName || openedBy.fullName;
      if (name) {
        return openedBy.accessId ? `${name} (${openedBy.accessId})` : String(name);
      }
      openedBy = openedBy.agentId ?? openedBy.id ?? openedBy.userId ?? '';
    }

    const value = String(openedBy ?? '').trim();
    if (!value) {
      return this.getCurrentUserDisplayName();
    }

    const agentId = Number(value);
    if (Number.isInteger(agentId) && agentId > 0) {
      const agent = this.users.find(user => Number(user.agentId) === agentId);
      if (agent) {
        return `${agent.agentName} (${agent.accessId})`.trim();
      }
    }

    return value;
  }

  private normalizeArray<T>(value: T[] | any): T[] {
    if (Array.isArray(value)) {
      return value;
    }
    if (value && Array.isArray(value.data)) {
      return value.data;
    }
    if (value && Array.isArray(value.items)) {
      return value.items;
    }
    if (value && typeof value === 'object') {
      return Object.values(value) as T[];
    }
    return [];
  }

  get currentRoleIsAdmin(): boolean {
    return this.role?.toLowerCase() === 'admin';
  }

  get selectedWatchers(): AgentMaster[] {
    const selectedIds = new Set(this.normalizeWatchListIds(this.ritmForm.get('watchList')?.value || []));
    return this.users.filter(user => selectedIds.has(user.agentId));
  }

  get filteredWatchListUsers(): AgentMaster[] {
    const searchText = (this.watchListSearch || '').trim().toLowerCase();
    return this.watchListUsers.filter(user => {
      if (!searchText) {
        return true;
      }
      const searchValue = [user.agentName, user.accessId, user.mailId]
        .map(value => `${value || ''}`.trim().toLowerCase())
        .join(' ');
      return searchValue.includes(searchText);
    });
  }

  toggleWatchListUser(agentId: number): void {
    const selectedIds: number[] = this.normalizeWatchListIds(this.ritmForm.get('watchList')?.value || []);
    const alreadySelected = selectedIds.includes(agentId);
    const updatedIds = alreadySelected
      ? selectedIds.filter(id => id !== agentId)
      : [...selectedIds, agentId];

    this.ritmForm.get('watchList')?.setValue(updatedIds);
  }

  toggleRequestDetails(): void {
    this.requestDetailsExpanded = !this.requestDetailsExpanded;
  }

  isWatchSelected(agentId: number): boolean {
    return this.normalizeWatchListIds(this.ritmForm.get('watchList')?.value || []).includes(agentId);
  }

  showRequiredError(controlName: string): boolean {
    const control = this.ritmForm.get(controlName);
    return this.formSubmitted && control?.invalid && control?.errors?.['required'];
  }

  onFilesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files || []);
    this.attachmentFiles = files;
    this.ritmForm.patchValue({ attachments: files.map(file => file.name) });
    this.ritmForm.get('attachments')?.markAsDirty();
  }

  onSubmit(): void {
    this.formSubmitted = true;
    this.submitError = '';
    this.submitSuccess = '';

    if (!this.isEditMode) {
      if (this.statusesLoading) {
        this.submitError = 'Statuses are still loading. Please wait.';
        return;
      }
      if (this.ritmStatuses.length === 0) {
        this.submitError = `No active statuses are configured for ${this.requestTypeCode}. Ticket creation is unavailable.`;
        return;
      }
      if (this.requestTypesLoading || this.requestTypes.length === 0) {
        this.submitError = this.requestTypesLoading
          ? 'Request types are still loading. Please wait.'
          : this.requestTypesLoadFailed
            ? 'Unable to load request types.'
            : 'No request types are configured for this work item. Please contact your administrator.';
        return;
      }

      const unavailableDependencies: string[] = [];
      if (this.ritmStatuses.length === 0) {
        unavailableDependencies.push('status');
      }
      if (!this.hasAvailableTemplate) {
        unavailableDependencies.push('template');
      }

      if (unavailableDependencies.length > 0) {
        this.submitError = `${this.requestTypeCode} creation is unavailable because ${unavailableDependencies.join(' and ')} data is not available.`;
        return;
      }
    }

    if (!this.validateTemplateFields()) {
      this.submitError = 'Please provide values for all mandatory template fields.';
      return;
    }

    if (this.ritmForm.invalid) {
      this.ritmForm.markAllAsTouched();
      this.submitError = 'Please correct the highlighted fields before saving.';
      return;
    }

    this.submitting = true;
    const rawValues = this.ritmForm.getRawValue();
    const formValues = {
      ...rawValues,
      openedBy: this.currentUser?.agentId ?? Number(localStorage.getItem('userId') || 0),
      assignmentGroup: this.assignmentGroupId,
      workItemId: this.workItemId,
      requestTypeId: Number(rawValues.requestTypeId),
      watchList: this.normalizeWatchListIds(rawValues.watchList),
      orgId: Number(this.orgId),
      createdBy: Number(localStorage.getItem('userId') || 0),
      updatedBy: Number(localStorage.getItem('userId') || 0),
      isCreatorAdmin: localStorage.getItem('userRole')?.toLowerCase() === USER_ROLES.ADMIN.toLowerCase(),
      isUpdaterAdmin: localStorage.getItem('userRole')?.toLowerCase() === USER_ROLES.ADMIN.toLowerCase(),
      status: this.isEditMode && rawValues.status !== '' && rawValues.status !== null
        ? Number(rawValues.status)
        : rawValues.status,
      ...(this.isEditMode ? { ritmId: Number(this.ritmId) } : {}),
      templateDetails: this.getTemplatePayload()
    };
    const payload = new FormData();

    payload.append(
      'ritm',
      new Blob(
        [JSON.stringify(formValues)],
        { type: 'application/json' }
      )
    );

    this.attachmentFiles.forEach(file => {
      payload.append('files', file, file.name);
    });

    const saveRequest$ = this.isEditMode
      ? this.ritmService.updateRitm(payload)
      : this.ritmService.createRitm(payload);

    saveRequest$.subscribe({
      next: (response: any) => {
        const wasEditMode = this.isEditMode;
        this.submitSuccess = wasEditMode
          ? `${this.requestTypeCode} updated successfully.`
          : `${this.requestTypeCode} created successfully.`;
        this.submitting = false;
        this.successWasUpdate = wasEditMode;
        const responseData = response?.attributes ?? response ?? {};
        const savedRitmValue = Array.isArray(responseData) ? responseData[0] : responseData;
        const savedRitm = {
          ...(savedRitmValue?.ritm ?? savedRitmValue?.data ?? savedRitmValue ?? {}),
          ticketNumber: savedRitmValue?.ticketNumber ?? responseData?.ticketNumber ?? response?.ticketNumber,
          ticketId: savedRitmValue?.ticketId ?? responseData?.ticketId ?? response?.ticketId
        };
        this.successRitmDetails = this.buildSuccessRitmDetails(savedRitm, rawValues);
        this.showSuccessScreen = true;
        this.isEditMode = false;
        if (!wasEditMode) {
          this.applyFormDefaults();
          this.ritmForm.get('category')?.reset();
          this.ritmForm.get('subCategory')?.reset();
          this.ritmForm.get('assignmentGroup')?.reset();
          this.ritmForm.get('assignedTo')?.reset('');
          this.ritmForm.get('priority')?.reset();
          this.ritmForm.get('watchList')?.reset([]);
          this.ritmForm.get('shortDescription')?.reset();
          this.ritmForm.get('description')?.reset();
          this.ritmForm.get('stepsToReProduce')?.reset();
          this.ritmForm.get('otherNotes')?.reset();
        }
      },
      error: err => {
        this.submitError = err?.error?.description || 'Failed to save RITM. Please try again.';
        this.submitting = false;
        console.error(err);
      }
    });
  }

  addCatalogTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const task: CatalogTask = {
      id: Date.now(),
      title: this.taskForm.get('title')?.value,
      assignedTo: this.taskForm.get('assignedTo')?.value,
      dueDate: this.taskForm.get('dueDate')?.value,
      status: 'Pending'
    };

    this.catalogTasks.push(task);
    this.ritmService.createCatalogTask(task).subscribe({
      next: () => {
        this.taskForm.reset();
      },
      error: err => {
        console.error('Failed to create catalog task', err);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/settings']);
  }

  navigateToNumberRange(): void {
    this.router.navigate(['/number-range'], {
      queryParams: { requestType: this.requestTypeCode }
    });
  }

  viewCreatedRitmDetails(): void {
    const ritmId = this.successRitmDetails?.ritmId
      ?? this.successRitmDetails?.id
      ?? this.successRitmDetails?.requestId;
    if (ritmId === null || ritmId === undefined || ritmId === '') {
      this.submitError = 'Unable to open RITM details because the saved request ID was not returned.';
      return;
    }

    const workItemId = this.successRitmDetails?.workItemId
      ?? this.successRitmDetails?.workItem?.itemId
      ?? this.successRitmDetails?.workItem?.workItemId
      ?? this.successRitmDetails?.workItem?.id
      ?? (/^\d+$/.test(String(this.workItemId)) ? this.workItemId : null);
    if (workItemId === null || workItemId === undefined || workItemId === '' || !/^\d+$/.test(String(workItemId))) {
      this.submitError = 'Unable to open RITM details because the work item ID was not returned.';
      return;
    }

    const agentId = this.currentUser?.agentId ?? Number(localStorage.getItem('userId') || 0);
    this.router.navigate(['/agent', agentId, String(workItemId)], {
      queryParams: { ritmId: String(ritmId), from: 'ritm' }
    });
  }

  private buildSuccessRitmDetails(createdRitm: any, rawValues: any): any {
    const item = (createdRitm?.ritm ?? createdRitm) || {};
    const status = item.status || 'OPEN';
    const category = item.category || this.categories.find(category => `${category.categoryId}` === `${rawValues.category}`);
    const subCategory = item.subCategory || this.subCategories.find(subCategory => `${subCategory.subCategoryId}` === `${rawValues.subCategory}`);
    const priority = item.priority || this.priorities.find(priority => Number(priority.priorityId) === Number(rawValues.priority));
    const supportGroup = item.supportGroup || item.assignmentGroup || {};
    const requestedBy = item.requestedBy || this.currentUser || {};
    const requestedFor = item.requestedFor || this.users.find(user => user.agentId === Number(rawValues.requestedFor)) || {};
    const assignedTo = item.assignedTo || requestedFor;
    const watchlist = item.watchlist || item.watchList || [];
    const attachments = item.ritmAttachments || item.attachments || [];

    return {
      ...item,
      ritmId: item.ticketId ?? item.ritmId ?? item.id,
      ritmNumber: item.ticketNumber || item.ritmNumber || item.requestNumber || rawValues.ritmNumber,
      status,
      statusColor: item.statusColor || (status && typeof status === 'object' ? status.statusColor : ''),
      createdOn: item.createdOn || item.createdAt || item.requestedAt || new Date(),
      categoryName: this.readDisplayName(category, ['categoryName', 'name']) || rawValues.category,
      subCategoryName: this.readDisplayName(subCategory, ['subCategoryName', 'name']) || rawValues.subCategory,
      requestedByName: this.readDisplayName(requestedBy, ['agentName', 'name']),
      requestedForName: this.readDisplayName(requestedFor, ['agentName', 'name']) || this.getDisplayName('requestedFor'),
      requestType: item.requestType || this.requestTypes.find(requestType =>
        Number(requestType.requestTypeId) === Number(item.requestTypeId ?? rawValues.requestTypeId)
      ) || { requestTypeName: item.requestTypeName || '' },
      customerResolution: item.customerResolution ?? rawValues.customerResolution ?? '',
      priorityName: this.readDisplayName(priority, ['code', 'level', 'description']) || item.priorityName || rawValues.priority,
      assignmentGroupName: this.readDisplayName(supportGroup, ['groupName', 'supportGroupName', 'name']) || rawValues.assignmentGroup,
      assignedToName: this.readDisplayName(assignedTo, ['agentName', 'name']) || rawValues.assignedTo || this.getDisplayName('assignedTo'),
      watchlist,
      ritmAttachments: attachments,
      comments: item.comments || [],
      audits: item.audits || []
    };
  }

  getSuccessStatusColor(): string {
    const status = this.successRitmDetails?.status;
    return String(
      (status && typeof status === 'object' ? status.statusColor : '')
      || this.successRitmDetails?.statusColor
      || ''
    ).trim();
  }

  private readDisplayName(source: any, keys: string[]): string {
    if (source == null || source === '') {
      return '';
    }
    if (typeof source === 'string' || typeof source === 'number' || typeof source === 'boolean') {
      return `${source}`;
    }
    if (Array.isArray(source)) {
      return source.map(item => this.readDisplayName(item, keys)).filter(Boolean).join(', ');
    }
    if (typeof source === 'object') {
      for (const key of keys) {
        const value = source[key];
        if (value !== undefined && value !== null && value !== '') {
          return this.readDisplayName(value, keys);
        }
      }
      for (const key of ['agentName', 'categoryName', 'subCategoryName', 'groupName', 'supportGroupName', 'name', 'code', 'description', 'level']) {
        const value = source[key];
        if (value !== undefined && value !== null && value !== '') {
          return this.readDisplayName(value, [key]);
        }
      }
    }
    return '';
  }

  private getDisplayName(type: string): string {
    const requestedForId = this.ritmForm.get(type)?.value;
    const user = this.users.find(item => item.agentId === Number(requestedForId));
    return user ? `${user.agentName}`.trim() : '';
  }

  get successCreatedOnLabel(): string {
    const source = this.successRitmDetails?.createdOn || this.successRitmDetails?.createdAt || this.successRitmDetails?.requestedAt;
    return this.formatSuccessDate(source) || '—';
  }

  get successLongTextBlocks(): Array<{ label: string; value: string }> {
    const data = this.successRitmDetails || {};
    const blocks = [
      { label: 'Description', value: this.normalizeSuccessValue(data.description || data.shortDescription) },
      { label: 'Steps to Reproduce', value: this.normalizeSuccessValue(data.stepsToReproduce) },
      { label: 'Other Notes', value: this.normalizeSuccessValue(data.otherNotes) }
    ];

    return blocks.filter(block => !!block.value);
  }

  get successTemplateGroups(): Array<{ templateName: string; fields: Array<{ fieldName: string; value: string }> }> {
    const details = this.successRitmDetails?.templateDetails || this.successRitmDetails?.templateFields || [];
    const flatDetails = this.normalizeTemplateDetails(details);
    const groups = new Map<string, Array<{ fieldName: string; value: string }>>();

    flatDetails.forEach((field: any) => {
      const value = this.normalizeSuccessValue(field.value ?? field.fieldValue ?? field.defaultValue);
      if (!value) {
        return;
      }

      const templateName = field.templateName || field.template?.templateName || 'Request Details';
      const fields = groups.get(templateName) || [];
      fields.push({
        fieldName: field.fieldName || field.label || `Field ${field.fieldId || ''}`,
        value
      });
      groups.set(templateName, fields);
    });

    return Array.from(groups.entries()).map(([templateName, fields]) => ({ templateName, fields }));
  }

  get successWatchlist(): string[] {
    const watchlist = this.successRitmDetails?.watchlist || this.successRitmDetails?.watchList || [];
    return this.normalizeWatchlistDisplay(watchlist);
  }

  private normalizeWatchlistDisplay(watchlist: any): string[] {
    return this.normalizeArray<any>(watchlist).map(watcher => {
      if (watcher == null) {
        return '';
      }
      watcher = watcher.watchedBy;
      if (typeof watcher !== 'object') {
        const user = this.users.find(item => Number(item.agentId) === Number(watcher));
        return user ? `${user.agentName} (${user.accessId})` : String(watcher);
      }
      return watcher.agentName
        ? `${watcher.agentName}${watcher.accessId ? ` (${watcher.accessId})` : ''}`
        : watcher.name || watcher.watcherName || watcher.accessId || watcher.agentId || '';
    }).filter(Boolean);
  }

  private normalizeTemplateDetails(details: any): any[] {
    const items = this.normalizeArray<any>(details);
    return items.flatMap(item => {
      if (Array.isArray(item?.templateDetails) || Array.isArray(item?.details)) {
        return this.normalizeArray<any>(item.templateDetails || item.details).map(field => ({
          ...field,
          templateName: field.templateName || item.templateName
        }));
      }
      return [item];
    });
  }

  get successRequestFields(): Array<{ label: string; value: string; icon: string; iconClass: string; className?: string }> {
    const data = this.successRitmDetails || {};
    const requestedFor = this.normalizeSuccessValue(data.requestedForName || data.requestedFor || this.getDisplayName('requestedFor'));
    const category = this.normalizeSuccessValue(data.categoryName || data.category);
    const subCategory = this.normalizeSuccessValue(data.subCategoryName || data.subCategory);
    const priority = this.normalizeSuccessValue(data.priorityName || data.priority);
    const supportGroup = this.normalizeSuccessValue(data.assignmentGroupName || data.assignmentGroup);
    const requestedBy = this.normalizeSuccessValue(data.requestedByName || data.requestedBy || this.currentUser?.agentName);
    const requestType = this.readDisplayName(data.requestType, ['requestTypeName'])
      || this.normalizeSuccessValue(data.requestTypeName);
    const expectedResolution = this.formatSuccessDate(data.customerResolution);
    const assignedTo = this.normalizeSuccessValue(data.assignedToName || data.assignedTo || this.getDisplayName('assignedTo'));

    return [
      { label: 'Requested For', value: requestedFor || '—', icon: '◔', iconClass: 'primary', className: '' },
      { label: 'Requested By', value: requestedBy || '—', icon: '◐', iconClass: 'muted', className: '' },
      { label: 'Created On', value: this.successCreatedOnLabel, icon: '◧', iconClass: 'primary', className: '' },
      { label: 'Status', value: this.normalizeSuccessValue(data.status?.statusCode || 'OPEN'), icon: '◉', iconClass: 'success', className: 'status-pill' },
      { label: 'Priority', value: priority || '—', icon: '◢', iconClass: 'warning', className: 'priority-pill' },
      { label: 'Category', value: category || '—', icon: '▣', iconClass: 'muted', className: '' },
      { label: 'Sub Category', value: subCategory || '—', icon: '◎', iconClass: 'soft', className: '' },
      { label: 'Assignment Group', value: supportGroup || '—', icon: '◍', iconClass: 'soft', className: '' },
      { label: 'Request Type', value: requestType || '—', icon: '◫', iconClass: 'soft', className: '' },
      { label: 'Expected Resolution', value: expectedResolution || '—', icon: '◐', iconClass: 'muted', className: '' },
      { label: 'Assigned To', value: assignedTo || '—', icon: '◑', iconClass: 'muted', className: '' }
    ];
  }

  private normalizeSuccessValue(value: unknown): string {
    if (value == null || value === '') {
      return '';
    }

    if (typeof value === 'string') {
      return value.trim();
    }

    if (typeof value === 'number' || typeof value === 'boolean') {
      return String(value);
    }

    if (value instanceof Date) {
      return value.toLocaleString();
    }

    if (typeof value === 'object') {
      if ('agentName' in value && typeof value['agentName'] === 'string') {
        return value['agentName'];
      }
      return JSON.stringify(value);
    }

    return String(value);
  }

  private formatSuccessDate(value: unknown): string {
    if (!value) {
      return '';
    }

    const dateValue = new Date(value as string | number | Date);
    if (Number.isNaN(dateValue.getTime())) {
      return this.normalizeSuccessValue(value);
    }

    return dateValue.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  get requestedForControl() {
    return this.ritmForm.get('requestedFor');
  }

  createAnotherRitm() {
    this.router.navigate(['/ticket', this.requestTypeCode], {
      queryParams: { itemId: this.workItemId },
      state: { itemId: this.workItemId, requestType: this.requestTypeCode },
      replaceUrl: true
    });
    this.isEditMode = false;
    this.ritmId = '';
    this.showSuccessScreen = false;
    this.submitError = '';
    this.submitSuccess = '';
    this.successRitmDetails = null;
    this.successWasUpdate = false;
    this.formSubmitted = false;
    this.attachmentFiles = [];
    this.assignmentGroupId = null;
    this.existingTemplateDetails = [];
    this.expandedTemplates = {};
    this.templates.forEach(template => this.getTemplateFields(template).forEach(field => {
      field.value = '';
      field.userValue = '';
      field.defaultApplied = false;
      field.templateError = '';
    }));
    this.ritmForm.reset({
      ritmNumber: '',
      openedBy: '',
      requestedFor: '',
      location: '',
      availabilityTime: '',
      currentTime: '',
      requestTypeId: '',
      category: '',
      subCategory: '',
      assignmentGroup: '',
      priority: '',
      customerResolution: '',
      status: '',
      assignedTo: '',
      watchList: [],
      attachments: []
    }, { emitEvent: false });
    this.ritmForm.get('customerResolution')?.disable({ emitEvent: false });
    this.ritmForm.markAsPristine();
    this.ritmForm.markAsUntouched();
    this.applyFormDefaults();
    this.setRequestedForLocation(this.ritmForm.get('requestedFor')?.value);
  }
}
