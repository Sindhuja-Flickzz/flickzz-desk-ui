import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { USER_ROLES } from '../../data/app_constants';
import { AgentMaster } from '../../models/agent-master';
import { SkillMaster } from '../../models/skill-master';
import { Requirement, RequirementOpening, RequirementRequest, RequirementSkill } from '../../models/requirement.model';
import { AgentService } from '../../service/agent.service';
import { SkillService } from '../../service/skill.service';
import { RequirementService } from '../../service/requirement.service';
import { ConfirmationDialogComponent, ConfirmationDialogData } from '../../shared/confirmation-dialog/confirmation-dialog.component';
import { PreviousPageDirective } from '../../shared/previous-page.directive';

interface AgentOption {
  agentId: number;
  agentName: string;
  mailId?: string;
}

interface RequirementFormErrors {
  requirementName?: string;
}

@Component({
  selector: 'app-requirement',
  templateUrl: './requirementcomponent.component.html',
  styleUrls: ['./requirementcomponent.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatDialogModule,
    MatIconModule,
    MatTooltipModule,
    PreviousPageDirective
  ]
})
export class RequirementComponent implements OnInit {
  requirementForm: FormGroup;
  activeTab: 'create' | 'list' = 'create';
  pageTitle = 'Create Openings';
  isEditMode = false;
  private editingRequirementId: string | number | null = null;
  userOrgId = localStorage.getItem('userOrgId') || '';
  requirements: Requirement[] = [];
  skills: SkillMaster[] = [];
  filteredSkills: SkillMaster[][] = [];
  openingSkills: RequirementSkill[][] = [];
  openingSkillErrors: string[] = [];
  importRowNumbers: Array<number | null> = [];
  importRowsProcessed = 0;
  importEmptyRowsSkipped = 0;
  importError = '';
  importSummaryVisible = false;
  activeAgents: AgentOption[] = [];
  agentsLoaded = false;
  agentSuggestions: AgentOption[][] = [];
  formError: RequirementFormErrors = {};
  submitError = '';
  submitSuccess = '';
  listError = '';
  skillLoadError = '';
  agentLoadError = '';
  loading = false;
  isSubmitting = false;
  isImporting = false;
  updatingRequirementId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private requirementService: RequirementService,
    private skillService: SkillService,
    private agentService: AgentService,
    private dialog: MatDialog
  ) {
    this.requirementForm = this.fb.group({
      requirementCode: [{ value: '', disabled: true }],
      requirementName: ['', Validators.required],
      openings: this.fb.array([])
    });
    this.addOpening();
  }

  ngOnInit(): void {
    this.loadSkills();
    this.loadActiveAgents();
    this.loadRequirementCode();
  }

  get openings(): FormArray {
    return this.requirementForm.get('openings') as FormArray;
  }

  get totalResources(): number {
    return this.openings.controls.reduce((total, opening) =>
      total + (Number(opening.get('requiredResourceCount')?.value) || 0), 0);
  }

  get hasUnresolvedImportErrors(): boolean {
    return this.importRowNumbers.some((rowNumber, index) =>
      rowNumber !== null && this.getOpeningErrors(index).length > 0);
  }

  get importedRowsSuccessfully(): number {
    return this.importRowNumbers.reduce<number>((count, rowNumber, index) =>
      count + (rowNumber !== null && this.getOpeningErrors(index).length === 0 ? 1 : 0), 0);
  }

  get importedRowsInvalid(): number {
    return this.importRowNumbers.reduce<number>((count, rowNumber, index) =>
      count + (rowNumber !== null && this.getOpeningErrors(index).length > 0 ? 1 : 0), 0);
  }

  get importedRowsRemoved(): number {
    return Math.max(0, this.importRowsProcessed -
      this.importRowNumbers.filter(rowNumber => rowNumber !== null).length);
  }

  selectTab(tab: 'create' | 'list'): void {
    this.formError = {};
    this.activeTab = tab;
    this.submitError = '';
    this.submitSuccess = '';
    if (tab === 'list') {
      this.isEditMode = false;
      this.pageTitle = 'Create Openings';
      this.resetForm();
      this.loadRequirements();
    } else if (!this.isEditMode) {
      this.resetForm();
    }
  }

  loadSkills(): void {
    this.userOrgId = localStorage.getItem('userOrgId') || '';
    this.skillService.getAllSkills(this.userOrgId).subscribe({
      next: (response) => {
        const result = this.unwrapArray<SkillMaster>(response);
        if (!result) {
          this.skillLoadError = 'Unable to load organization skills.';
          return;
        }
        this.skills = result;
        this.skillLoadError = '';
      },
      error: (err) => {
        console.error('Failed to load skills:', err);
        this.skillLoadError = err.error?.description || 'Failed to load organization skills.';
      }
    });
  }

  addOpening(): void {
    this.openings.push(this.fb.group({
      designation: ['', [Validators.required, Validators.pattern(/\S/)]],
      skillName: [''],
      yearsOfExperience: [null, [Validators.required, this.validatePositiveNumber]],
      requiredResourceCount: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
      personResponsibleAgentId: [null, Validators.required],
      personResponsibleQuery: ['', Validators.required]
    }));
    this.openingSkills.push([]);
    this.filteredSkills.push([]);
    this.openingSkillErrors.push('');
    this.agentSuggestions.push([]);
    this.importRowNumbers.push(null);
  }

  removeOpening(index: number): void {
    const invalidImportedLastRow = this.importRowNumbers[index] !== null &&
      this.getOpeningErrors(index).length > 0;
    if (this.openings.length <= 1 && !invalidImportedLastRow) {
      return;
    }
    this.openings.removeAt(index);
    this.openingSkills.splice(index, 1);
    this.filteredSkills.splice(index, 1);
    this.openingSkillErrors.splice(index, 1);
    this.agentSuggestions.splice(index, 1);
    this.importRowNumbers.splice(index, 1);
  }

  getOpeningErrors(index: number): string[] {
    const opening = this.openings.at(index);
    if (!opening) {
      return [];
    }

    const errors: string[] = [];
    if (!String(opening.get('designation')?.value || '').trim()) {
      errors.push('Job Designation is required.');
    }
    if (!this.openingSkills[index]?.length) {
      errors.push('At least one skill is required.');
    }

    const experience = opening.get('yearsOfExperience')?.value;
    if (experience === null || experience === undefined || experience === '') {
      errors.push('Experience (Years) is required.');
    } else if (!Number.isFinite(Number(experience)) || Number(experience) <= 0) {
      errors.push('Experience (Years) must be a positive number; decimals are supported.');
    }

    const resourceCount = Number(opening.get('requiredResourceCount')?.value);
    if (!Number.isInteger(resourceCount) || resourceCount <= 0) {
      errors.push('No. of Positions must be a positive integer.');
    }

    const agentId = Number(opening.get('personResponsibleAgentId')?.value);
    if (!Number.isFinite(agentId) || !this.activeAgents.some(agent => agent.agentId === agentId)) {
      errors.push('Person Responsible Email must match an active organization user.');
    }
    return errors;
  }

  onExcelFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      this.importError = 'Select an Excel .xlsx file.';
      return;
    }

    this.importError = '';
    if (!this.hasExistingOpeningData()) {
      void this.importExcelFile(file);
      return;
    }

    const dialogData: ConfirmationDialogData = {
      title: 'Replace opening details?',
      message: 'Uploading this file will replace the opening rows currently in the table. Continue?',
      confirmText: 'Replace rows',
      cancelText: 'Keep existing rows',
      type: 'info'
    };
    this.dialog.open<ConfirmationDialogComponent, ConfirmationDialogData, boolean>(
      ConfirmationDialogComponent,
      { width: '420px', data: dialogData }
    ).afterClosed().subscribe(confirmed => {
      if (confirmed) {
        void this.importExcelFile(file);
      }
    });
  }

  async downloadExcelTemplate(): Promise<void> {
    try {
      const { RequirementExcelService } = await import('../../service/requirement-excel.service');
      const blob = await new RequirementExcelService().createTemplate();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'requirement-openings-template.xlsx';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error) {
      console.error('Failed to generate requirement Excel template:', error);
      this.importError = 'Unable to generate the Excel template. Please try again.';
    }
  }

  async importExcelFile(file: File): Promise<void> {
    this.importError = '';
    if (!file.name.toLowerCase().endsWith('.xlsx')) {
      this.importError = 'Select an Excel .xlsx file.';
      return;
    }

    this.isImporting = true;
    try {
      const { RequirementExcelService } = await import('../../service/requirement-excel.service');
      const excelImport = await new RequirementExcelService().parseFile(file);
      const importedRows = excelImport.rows.map(row => {
        const agent = row.personResponsibleEmail
          ? this.activeAgents.find(candidate =>
            candidate.mailId?.trim().toLowerCase() === row.personResponsibleEmail.toLowerCase())
          : undefined;
        return {
          rowNumber: row.rowNumber,
          designation: row.designation,
          skills: this.parseImportedSkills(row.skills),
          yearsOfExperience: this.parseImportedNumber(row.yearsOfExperience),
          requiredResourceCount: this.parseImportedNumber(row.requiredResourceCount),
          personResponsibleQuery: agent?.agentName || row.personResponsibleEmail,
          personResponsibleAgentId: agent?.agentId ?? null
        };
      });

      if (importedRows.length === 0) {
        this.importError = `No opening rows were found; the existing table was not changed.${
          excelImport.emptyRowsSkipped
            ? ` ${excelImport.emptyRowsSkipped} empty row(s) were skipped.`
            : ''
        }`;
        return;
      }

      this.clearOpenings();
      importedRows.forEach(row => {
        this.addOpening();
        const index = this.openings.length - 1;
        this.openings.at(index).patchValue({
          designation: row.designation,
          yearsOfExperience: row.yearsOfExperience,
          requiredResourceCount: row.requiredResourceCount,
          personResponsibleAgentId: row.personResponsibleAgentId,
          personResponsibleQuery: row.personResponsibleQuery
        });
        this.openingSkills[index] = row.skills;
        this.importRowNumbers[index] = row.rowNumber;
      });
      this.importRowsProcessed = importedRows.length;
      this.importEmptyRowsSkipped = excelImport.emptyRowsSkipped;
      this.importSummaryVisible = true;
    } catch (error) {
      if (!(error instanceof Error && error.name === 'RequirementExcelError')) {
        console.error('Failed to parse requirement Excel file:', error);
      }
      this.importError = error instanceof Error
        ? error.message
        : 'Unable to read this Excel workbook. Check that it is a valid, unprotected .xlsx file.';
    } finally {
      this.isImporting = false;
    }
  }

  private hasExistingOpeningData(): boolean {
    return this.openings.controls.some((opening, index) =>
      !!String(opening.get('designation')?.value || '').trim() ||
      !!String(opening.get('skillName')?.value || '').trim() ||
      !!this.openingSkills[index]?.length ||
      (opening.get('yearsOfExperience')?.value !== null &&
        opening.get('yearsOfExperience')?.value !== undefined &&
        opening.get('yearsOfExperience')?.value !== '') ||
      !!opening.get('personResponsibleAgentId')?.value ||
      (Number(opening.get('requiredResourceCount')?.value) !== 1 &&
        opening.get('requiredResourceCount')?.value !== null)
    );
  }

  private clearOpenings(): void {
    this.openings.clear();
    this.openingSkills = [];
    this.filteredSkills = [];
    this.openingSkillErrors = [];
    this.agentSuggestions = [];
    this.importRowNumbers = [];
  }

  private parseImportedSkills(value: string): RequirementSkill[] {
    const seen = new Set<string>();
    return value.split(',').map(name => name.trim()).filter(name => {
      const key = name.toLowerCase();
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    }).map(name => {
      const match = this.skills.find(skill => skill.skillName.trim().toLowerCase() === name.toLowerCase());
      return match ? { skillId: match.skillId } : { skillName: name };
    });
  }

  private parseImportedNumber(value: string): number | string | null {
    if (!value) {
      return null;
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : value;
  }

  onOpeningSkillSearch(index: number): void {
    const term = String(this.openings.at(index)?.get('skillName')?.value || '').trim().toLowerCase();
    this.filteredSkills[index] = term
      ? this.skills.filter(skill => skill.skillName.toLowerCase().includes(term))
      : [];
  }

  onSkillEnter(index: number, event: Event): void {
    if (!this.filteredSkills[index]?.length) {
      event.preventDefault();
      this.addTypedSkill(index);
    }
  }

  addSkillFromSuggestion(index: number, skill: SkillMaster): void {
    this.addSkill(index, { skillId: skill.skillId }, skill.skillName);
  }

  addTypedSkill(index: number): void {
    const skillName = String(this.openings.at(index)?.get('skillName')?.value || '');
    this.addSkill(index, { skillName }, skillName);
  }

  private addSkill(index: number, skill: RequirementSkill, displayName: string): void {
    const skillName = displayName.trim();
    this.submitError = '';
    if (!skillName) {
      this.openingSkillErrors[index] = 'Enter or select a skill.';
      return;
    }
    if (this.openingSkills[index].some(selectedSkill =>
      this.getSkillLabel(selectedSkill).toLowerCase() === skillName.toLowerCase() ||
      (skill.skillId !== undefined && selectedSkill.skillId === skill.skillId))) {
      this.openingSkillErrors[index] = 'Skill already added.';
      return;
    }
    this.openingSkills[index] = [...this.openingSkills[index], skill];
    this.openings.at(index).patchValue({ skillName: '' });
    this.filteredSkills[index] = [];
    this.openingSkillErrors[index] = '';
  }

  removeSkill(openingIndex: number, skill: RequirementSkill): void {
    this.openingSkills[openingIndex] = this.openingSkills[openingIndex]
      .filter(selectedSkill => selectedSkill !== skill);
  }

  getSkillLabel(skill: RequirementSkill): string {
    if (skill.skillName) {
      return skill.skillName;
    }
    return this.skills.find(existingSkill => existingSkill.skillId === skill.skillId)?.skillName ||
      `Skill ${skill.skillId}`;
  }

  getSkillsDisplay(skills: RequirementSkill[]): string {
    return skills.map(skill => this.getSkillLabel(skill)).join(', ');
  }

  getOpeningsDisplay(openings?: RequirementOpening[]): string {
    if (!openings?.length) {
      return '-';
    }
    return openings
      .map(opening => opening.designation?.trim())
      .filter((designation): designation is string => !!designation)
      .join(', ') || '-';
  }

  getOpeningsTooltip(openings?: RequirementOpening[]): string {
    if (!openings?.length) {
      return 'No openings';
    }
    return openings.map((opening, index) => {
      const designation = opening.designation?.trim() || '-';
      const skills = this.getSkillsDisplay(opening.skills || []);
      const experience = opening.yearsOfExperience ?? '-';
      const resources = opening.requiredResourceCount ?? '-';
      const responsibleAgent = opening.personResponsibleAgent?.agentName ||
        this.activeAgents.find(agent => agent.agentId === opening.personResponsibleAgentId)?.agentName ||
        '-';
      // return [
      //   `${index + 1}. ${designation}`,
      //   `Skills: ${skills || '-'}`,
      //   `Year of Exp: ${experience}`,
      //   `Required Resources: ${resources}`,
      //   `Person Responsible: ${responsibleAgent}`
      // ].join('\n');
      return [`${index + 1}. ${designation}`].join('\n');
    }).join('\n\n');
  }

  loadActiveAgents(): void {
    this.userOrgId = localStorage.getItem('userOrgId') || this.userOrgId;
    if (!this.userOrgId) {
      this.agentLoadError = 'Organization information is unavailable; responsible agents cannot be loaded.';
      this.agentsLoaded = true;
      return;
    }
    this.agentService.getActiveAgentList(this.userOrgId).subscribe({
      next: response => {
        const result = this.unwrapArray<AgentMaster>(response);
        if (!result) {
          this.agentLoadError = 'Unable to load active agents.';
          this.agentsLoaded = true;
          return;
        }
        this.activeAgents = result.map(agent => ({
          agentId: Number(agent.agentId),
          agentName: String(agent.agentName || ''),
          mailId: String(agent.mailId || '')
        })).filter(agent => Number.isFinite(agent.agentId) && agent.agentName.trim());
        this.agentLoadError = '';
        this.agentsLoaded = true;
      },
      error: err => {
        console.error('Failed to load active agents:', err);
        this.agentLoadError = err.error?.description || err.error?.message || 'Failed to load active agents.';
        this.agentsLoaded = true;
      }
    });
  }

  onAgentSearch(index: number): void {
    const row = this.openings.at(index);
    row.patchValue({ personResponsibleAgentId: null }, { emitEvent: false });
    const query = String(row.get('personResponsibleQuery')?.value || '').trim().toLowerCase();
    this.agentSuggestions[index] = query
      ? this.activeAgents.filter(agent =>
        agent.agentName.toLowerCase().includes(query) || agent.mailId?.toLowerCase().includes(query))
      : [];
  }

  selectAgent(index: number, agent: AgentOption): void {
    this.openings.at(index).patchValue({
      personResponsibleAgentId: agent.agentId,
      personResponsibleQuery: agent.agentName
    });
    this.agentSuggestions[index] = [];
  }

  onSave(): void {
    if (this.isSubmitting || this.isImporting) {
      return;
    }

    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';
    this.requirementForm.markAllAsTouched();
    this.openingSkillErrors = this.openings.controls.map(() => '');

    if (this.hasUnresolvedImportErrors) {
      this.submitError = 'Resolve or remove all invalid Excel rows before creating the requirement.';
      return;
    }
    if (this.openings.length === 0) {
      this.submitError = 'Add at least one opening before creating the requirement.';
      return;
    }

    if (!String(this.requirementForm.get('requirementName')?.value || '').trim()) {
      this.formError.requirementName = 'Requirement name is required.';
    }

    this.openings.controls.forEach((_control, index) => {
      if (this.openingSkills[index].length === 0) {
        this.openingSkillErrors[index] = 'At least one skill is required.';
      }
    });
    if (this.requirementForm.invalid || Object.keys(this.formError).length > 0 ||
      this.openingSkillErrors.some(error => !!error)) {
      return;
    }

    const requirementCode = this.requirementForm.getRawValue().requirementCode;
    if (!requirementCode) {
      this.submitError = 'Requirement code is unavailable. Please try again.';
      return;
    }

    const openings = this.openings.controls.map((control, index) => ({
      designation: String(control.get('designation')?.value || '').trim(),
      skills: this.openingSkills[index].map(skill => skill.skillId !== undefined
        ? { skillId: skill.skillId }
        : { skillName: skill.skillName || '' }),
      yearsOfExperience: Number(control.get('yearsOfExperience')?.value),
      requiredResourceCount: Number(control.get('requiredResourceCount')?.value),
      personResponsibleAgentId: Number(control.get('personResponsibleAgentId')?.value)
    }));
    const firstOpening = openings[0];
    const requirementId = this.isEditMode ? this.editingRequirementId : null;
    if (this.isEditMode && requirementId === null) {
      this.submitError = 'Requirement ID is unavailable for update.';
      return;
    }

    const request: RequirementRequest = {
      ...(requirementId !== null ? { requirementId } : {}),
      requirementCode: String(requirementCode),
      requirementName: String(this.requirementForm.get('requirementName')?.value || '').trim(),
      openings,
      minimumExperience: firstOpening.yearsOfExperience,
      maximumExperience: null,
      numberOfResources: this.totalResources,
      companyId: Number(this.userOrgId),
      createdBy: Number(localStorage.getItem('userId') || 0),
      updatedBy: Number(localStorage.getItem('userId') || 0)
    };

    this.isSubmitting = true;
    const request$ = this.isEditMode
      ? this.requirementService.updateRequirement(request)
      : this.requirementService.createRequirement(request);
    request$.subscribe({
      next: () => {
        this.isSubmitting = false;
        this.submitSuccess = this.isEditMode
          ? 'Requirement updated successfully.'
          : 'Requirement created successfully.';
        this.loadRequirements();
        this.activeTab = 'list';
        this.isEditMode = false;
        this.resetForm();
      },
      error: (err) => {
        this.isSubmitting = false;
        console.error('Save requirement error:', err);
        this.submitError = err.error?.description || err.error?.message || 'Failed to save requirement.';
      }
    });
  }

  editRequirement(requirement: Requirement): void {
    this.isEditMode = true;
    this.editingRequirementId = requirement.requirementId;
    this.activeTab = 'create';
    this.pageTitle = 'Edit Requirement';
    this.submitError = '';
    this.submitSuccess = '';
    this.formError = {};
    const requirementOpenings = this.toRequirementOpenings(requirement.openings);
    const openingsToEdit = requirementOpenings.length ? requirementOpenings : [{
      designation: requirement.requirementName,
      skills: requirement.skills,
      yearsOfExperience: requirement.minimumExperience,
      requiredResourceCount: requirement.numberOfResources,
      personResponsibleAgentId: 0
    }];
    while (this.openings.length) {
      this.openings.removeAt(0);
    }
    this.openingSkills = [];
    this.filteredSkills = [];
    this.openingSkillErrors = [];
    this.agentSuggestions = [];
    this.importRowNumbers = [];
    this.importRowsProcessed = 0;
    this.importEmptyRowsSkipped = 0;
    this.importError = '';
    this.importSummaryVisible = false;
    openingsToEdit.forEach(opening => {
      this.addOpening();
      const index = this.openings.length - 1;
      const agent = this.activeAgents.find(item => item.agentId === opening.personResponsibleAgentId);
      this.openings.at(index).patchValue({
        designation: opening.designation,
        yearsOfExperience: opening.yearsOfExperience,
        requiredResourceCount: opening.requiredResourceCount,
        personResponsibleAgentId: opening.personResponsibleAgentId || null,
        personResponsibleQuery: agent?.agentName || (opening.personResponsibleAgentId
          ? opening.personResponsibleAgent?.agentName || String(opening.personResponsibleAgentId)
          : '')
      });
      this.openingSkills[index] = this.toRequirementSkills(opening.skills);
    });
    this.requirementForm.patchValue({
      requirementCode: requirement.requirementCode || String(requirement.requirementId),
      requirementName: requirement.requirementName,
    });
  }

  toggleRequirementStatus(requirement: Requirement): void {
    if (requirement.requirementId == null) {
      this.submitError = 'Unable to change requirement status: missing identifier.';
      return;
    }
    if (this.updatingRequirementId !== null) {
      return;
    }

    const isActive = requirement.isActive !== true;
    this.submitError = '';
    this.submitSuccess = '';
    this.updatingRequirementId = requirement.requirementId;

    this.requirementService.changeRequirementStatus({
      requirementId: requirement.requirementId,
      companyId: Number(this.userOrgId),
      isActive,
      updatedBy: Number(localStorage.getItem('userId') || 0),
      isUpdaterAdmin: localStorage.getItem('userRole')?.toLowerCase() === USER_ROLES.ADMIN.toLowerCase()
    }).subscribe({
      next: () => {
        requirement.isActive = isActive;
        this.updatingRequirementId = null;
        this.submitSuccess = `Requirement ${isActive ? 'activated' : 'inactivated'} successfully.`;
      },
      error: (err) => {
        this.updatingRequirementId = null;
        console.error('Change requirement status error:', err);
        this.submitError = err.error?.description || err.error?.message || 'Failed to change requirement status.';
      }
    });
  }

  loadRequirements(): void {
    this.loading = true;
    this.listError = '';
    this.requirementService.getRequirements(Number(this.userOrgId)).subscribe({
      next: (response) => {
        const result = this.unwrapArray<Requirement>(response);
        if (!result) {
          this.requirements = [];
          this.listError = 'Unable to load requirements.';
        } else {
          this.requirements = result.map(requirement => ({
            ...requirement,
            maximumExperience: requirement.maximumExperience ?? null,
            requirementCode: requirement.requirementCode || String(requirement.requirementId),
            skills: this.toRequirementSkills(requirement.skills),
            openings: this.toRequirementOpenings(requirement.openings),
            isActive: requirement.isActive === true
          }));
        }
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        console.error('Failed to load requirements:', err);
        this.listError = err.error?.description || err.error?.message || 'Failed to load requirements.';
      }
    });
  }

  resetForm(): void {
    this.requirementForm.reset({
      requirementCode: '',
      requirementName: ''
    });
    while (this.openings.length) {
      this.openings.removeAt(0);
    }
    this.openingSkills = [];
    this.filteredSkills = [];
    this.openingSkillErrors = [];
    this.agentSuggestions = [];
    this.importRowNumbers = [];
    this.importRowsProcessed = 0;
    this.importEmptyRowsSkipped = 0;
    this.importError = '';
    this.importSummaryVisible = false;
    this.addOpening();
    this.formError = {};
    this.isEditMode = false;
    this.editingRequirementId = null;
    this.pageTitle = 'Create Openings';
    if (this.activeTab === 'create') {
      this.loadRequirementCode();
    }
  }

  private loadRequirementCode(): void {
    this.requirementService.getRequirementCode(this.userOrgId).subscribe({
      next: response => {
        const value = this.unwrapValue(response, ['attributes']);
        if (value === null || value === undefined || value === '') {
          this.submitError = 'Requirement code could not be loaded.';
          return;
        }
        this.requirementForm.patchValue({ requirementCode: value });
      },
      error: err => {
        console.error('Failed to load requirement code:', err);
        this.submitError = err.error?.description || err.error?.message || 'Failed to load requirement code.';
      }
    });
  }

  private unwrapArray<T>(response: unknown): T[] | null {
    if (Array.isArray(response)) {
      return response as T[];
    }
    if (this.isRecord(response) && Array.isArray(response['attributes'])) {
      return response['attributes'] as T[];
    }
    return null;
  }

  private unwrapValue(response: unknown, keys: string[]): unknown {
    if (!this.isRecord(response)) {
      return response;
    }
    const attributes = response['attributes'];
    const source = this.isRecord(attributes) ? attributes : response;
    for (const key of keys) {
      if (source[key] !== undefined && source[key] !== null) {
        return source[key];
      }
    }
    return attributes;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }

  private validatePositiveNumber(control: AbstractControl): ValidationErrors | null {
    if (control.value === null || control.value === '') {
      return null;
    }
    return Number(control.value) > 0 ? null : { positive: true };
  }

  private toRequirementSkills(value: unknown): RequirementSkill[] {
    if (Array.isArray(value)) {
      return value.reduce<RequirementSkill[]>((result, skill) => {
        if (typeof skill === 'string' && skill.trim()) {
          result.push({ skillName: skill.trim() });
        } else if (this.isRecord(skill)) {
          const nestedSkill = this.isRecord(skill['skill']) ? skill['skill'] : skill;
          const skillId = nestedSkill['skillId'] ?? nestedSkill['id'];
          if (skillId !== undefined && skillId !== null && Number.isFinite(Number(skillId))) {
            result.push({ skillId: Number(skillId) });
          } else {
            const skillName = nestedSkill['skillName'] ?? nestedSkill['name'];
            if (typeof skillName === 'string' && skillName.trim()) {
              result.push({ skillName: skillName.trim() });
            }
          }
        }
        return result;
      }, []);
    }
    if (typeof value === 'string') {
      return value.split(',').map(skillName => ({ skillName: skillName.trim() })).filter(skill => !!skill.skillName);
    }
    return [];
  }

  private toRequirementOpenings(value: unknown): RequirementOpening[] {
    if (!Array.isArray(value)) {
      return [];
    }
    return value.reduce<RequirementOpening[]>((result, opening) => {
      if (!this.isRecord(opening)) {
        return result;
      }
      const designation = opening['designation'];
      const yearsOfExperience = Number(opening['yearsOfExperience']);
      const requiredResourceCount = Number(opening['requiredResourceCount']);
      const personResponsibleAgent = this.isRecord(opening['personResponsibleAgent'])
        ? opening['personResponsibleAgent']
        : null;
      const personResponsibleAgentId = Number(
        opening['personResponsibleAgentId'] ?? personResponsibleAgent?.['agentId']
      );
      if (typeof designation !== 'string' || !Number.isFinite(yearsOfExperience) ||
        !Number.isFinite(requiredResourceCount)) {
        return result;
      }
      result.push({
        designation,
        skills: this.toRequirementSkills(opening['skills']),
        yearsOfExperience,
        requiredResourceCount,
        personResponsibleAgentId: Number.isFinite(personResponsibleAgentId) ? personResponsibleAgentId : 0,
        personResponsibleAgent: personResponsibleAgent
          ? {
            agentId: Number(personResponsibleAgent['agentId']),
            agentName: String(personResponsibleAgent['agentName'] || '')
          }
          : undefined
      });
      return result;
    }, []);
  }
}
