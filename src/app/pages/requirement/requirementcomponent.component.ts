import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { USER_ROLES } from '../../data/app_constants';
import { SkillMaster } from '../../models/skill-master';
import { Requirement, RequirementRequest, RequirementSkill } from '../../models/requirement.model';
import { SkillService } from '../../service/skill.service';
import { RequirementService } from '../../service/requirement.service';

interface RequirementFormErrors {
  requirementCode?: string;
  requirementName?: string;
  skillName?: string;
  skillsRequired?: string;
  minimumExperience?: string;
  maximumExperience?: string;
  requiredResourceCount?: string;
  [key: string]: string | undefined;
}

@Component({
  selector: 'app-requirement',
  templateUrl: './requirementcomponent.component.html',
  styleUrls: ['./requirementcomponent.component.scss']
})
export class RequirementComponent implements OnInit {
  requirementForm: FormGroup;
  activeTab: 'create' | 'list' = 'create';
  pageTitle = 'Create Requirement';
  isEditMode = false;
  private editingRequirementId: string | number | null = null;
  userOrgId = localStorage.getItem('userOrgId') || '';
  requirements: Requirement[] = [];
  skills: SkillMaster[] = [];
  filteredSkills: SkillMaster[] = [];
  selectedSkills: RequirementSkill[] = [];
  specifyMaximumExperience = false;
  formError: RequirementFormErrors = {};
  submitError = '';
  submitSuccess = '';
  listError = '';
  skillLoadError = '';
  loading = false;
  isSubmitting = false;
  updatingRequirementId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private requirementService: RequirementService,
    private skillService: SkillService
  ) {
    this.requirementForm = this.fb.group({
      requirementCode: [{ value: '', disabled: true }],
      requirementName: ['', Validators.required],
      skillName: [''],
      minimumExperience: [null, [Validators.required, Validators.min(0)]],
      maximumExperience: [{ value: null, disabled: true }],
      requiredResourceCount: [1, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadSkills();
    this.loadRequirementCode();
  }

  selectTab(tab: 'create' | 'list'): void {
    this.formError = {};
    this.activeTab = tab;
    this.submitError = '';
    this.submitSuccess = '';
    if (tab === 'list') {
      this.isEditMode = false;
      this.pageTitle = 'Create Requirement';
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

  onSkillSearch(): void {
    const term = String(this.requirementForm.get('skillName')?.value || '').trim().toLowerCase();
    this.filteredSkills = term
      ? this.skills.filter(skill => skill.skillName.toLowerCase().includes(term))
      : [];
  }

  addSkillFromSuggestion(skill: SkillMaster): void {
    this.addSkill({ skillId: skill.skillId }, skill.skillName);
  }

  addTypedSkill(): void {
    const skillName = String(this.requirementForm.get('skillName')?.value || '');
    this.addSkill({ skillName }, skillName);
  }

  private addSkill(skill: RequirementSkill, displayName: string): void {
    const skillName = displayName.trim();
    this.submitError = '';
    delete this.formError.skillsRequired;
    if (!skillName) {
      this.formError.skillName = 'Enter or select a skill.';
      return;
    }
    if (this.selectedSkills.some(selectedSkill =>
      this.getSkillLabel(selectedSkill).toLowerCase() === skillName.toLowerCase() ||
      (skill.skillId !== undefined && selectedSkill.skillId === skill.skillId))) {
      this.formError.skillName = 'Skill already added.';
      return;
    }
    this.selectedSkills = [...this.selectedSkills, skill];
    this.requirementForm.patchValue({ skillName: '' });
    this.filteredSkills = [];
    delete this.formError.skillName;
  }

  removeSkill(skill: RequirementSkill): void {
    this.selectedSkills = this.selectedSkills.filter(selectedSkill => selectedSkill !== skill);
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

  onSave(): void {
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';
    this.requirementForm.markAllAsTouched();

    Object.keys(this.requirementForm.controls).forEach(key => {
      const control = this.requirementForm.get(key);
      if (control?.hasError('required')) {
        this.formError[key] = `${this.fieldLabel(key)} is required.`;
      } else if (control?.hasError('min')) {
        this.formError[key] = key === 'requiredResourceCount'
          ? 'Required resource count must be at least 1.'
          : 'Experience cannot be negative.';
      }
    });

    if (!String(this.requirementForm.get('requirementName')?.value || '').trim()) {
      this.formError.requirementName = 'Requirement name is required.';
    }

    const minimumExperience = Number(this.requirementForm.get('minimumExperience')?.value);
    const maximumExperience = this.specifyMaximumExperience
      ? Number(this.requirementForm.get('maximumExperience')?.value)
      : null;
    if (this.specifyMaximumExperience && maximumExperience !== null &&
      Number.isFinite(minimumExperience) && Number.isFinite(maximumExperience) &&
      maximumExperience < minimumExperience) {
      this.formError.maximumExperience = 'Maximum experience must be greater than or equal to minimum experience.';
    }
    if (this.selectedSkills.length === 0) {
      this.formError.skillsRequired = 'At least one required skill is required.';
    }
    if (Object.keys(this.formError).length > 0) {
      return;
    }

    const requirementCode = this.requirementForm.getRawValue().requirementCode;
    if (!requirementCode) {
      this.submitError = 'Requirement code is unavailable. Please try again.';
      return;
    }

    const requirementId = this.isEditMode ? this.editingRequirementId : null;
    if (this.isEditMode && requirementId === null) {
      this.submitError = 'Requirement ID is unavailable for update.';
      return;
    }

    const request: RequirementRequest = {
      ...(requirementId !== null ? { requirementId } : {}),
      requirementCode: String(requirementCode),
      requirementName: String(this.requirementForm.get('requirementName')?.value || '').trim(),
      skills: this.selectedSkills.map(skill => skill.skillId !== undefined
        ? { skillId: skill.skillId }
        : { skillName: skill.skillName || '' }),
      minimumExperience,
      maximumExperience,
      numberOfResources: Number(this.requirementForm.get('requiredResourceCount')?.value),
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
    this.selectedSkills = this.toRequirementSkills(requirement.skills);
    this.requirementForm.patchValue({
      requirementCode: requirement.requirementCode || String(requirement.requirementId),
      requirementName: requirement.requirementName,
      minimumExperience: requirement.minimumExperience,
      maximumExperience: requirement.maximumExperience ?? null,
      requiredResourceCount: requirement.numberOfResources,
      skillName: ''
    });
    this.onSpecifyMaximumExperienceChange(requirement.maximumExperience !== null && requirement.maximumExperience !== undefined);
  }

  onSpecifyMaximumExperienceChange(enabled: boolean): void {
    this.specifyMaximumExperience = enabled;
    const maximumExperienceControl = this.requirementForm.get('maximumExperience');
    if (enabled) {
      maximumExperienceControl?.setValidators([Validators.required, Validators.min(0)]);
      maximumExperienceControl?.enable({ emitEvent: false });
    } else {
      maximumExperienceControl?.clearValidators();
      maximumExperienceControl?.setValue(null, { emitEvent: false });
      maximumExperienceControl?.disable({ emitEvent: false });
      delete this.formError.maximumExperience;
    }
    maximumExperienceControl?.updateValueAndValidity({ emitEvent: false });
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
      requirementName: '',
      skillName: '',
      minimumExperience: null,
      maximumExperience: null,
      requiredResourceCount: 1
    });
    this.onSpecifyMaximumExperienceChange(false);
    this.selectedSkills = [];
    this.filteredSkills = [];
    this.formError = {};
    this.isEditMode = false;
    this.editingRequirementId = null;
    this.pageTitle = 'Create Requirement';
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

  private fieldLabel(field: string): string {
    return ({
      requirementName: 'Requirement name',
      minimumExperience: 'Minimum experience',
      maximumExperience: 'Maximum experience',
      requiredResourceCount: 'Required resource count'
    } as Record<string, string>)[field] || field;
  }
}
