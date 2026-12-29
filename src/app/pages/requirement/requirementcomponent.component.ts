import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { USER_ROLES } from '../../data/app_constants';
import { AgentMaster } from '../../models/agent-master';
import { SkillMaster } from '../../models/skill-master';
import { Requirement, RequirementOpening, RequirementRequest, RequirementSkill } from '../../models/requirement.model';
import { AgentService } from '../../service/agent.service';
import { SkillService } from '../../service/skill.service';
import { RequirementService } from '../../service/requirement.service';

interface AgentOption {
  agentId: number;
  agentName: string;
}

interface RequirementFormErrors {
  requirementName?: string;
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
  filteredSkills: SkillMaster[][] = [];
  openingSkills: RequirementSkill[][] = [];
  openingSkillErrors: string[] = [];
  activeAgents: AgentOption[] = [];
  agentSuggestions: AgentOption[][] = [];
  formError: RequirementFormErrors = {};
  submitError = '';
  submitSuccess = '';
  listError = '';
  skillLoadError = '';
  agentLoadError = '';
  loading = false;
  isSubmitting = false;
  updatingRequirementId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private requirementService: RequirementService,
    private skillService: SkillService,
    private agentService: AgentService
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
    return this.openingSkills.reduce((total, _skills, index) =>
      total + (Number(this.openings.at(index)?.get('requiredResourceCount')?.value) || 0), 0);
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
  }

  removeOpening(index: number): void {
    if (this.openings.length <= 1) {
      return;
    }
    this.openings.removeAt(index);
    this.openingSkills.splice(index, 1);
    this.filteredSkills.splice(index, 1);
    this.openingSkillErrors.splice(index, 1);
    this.agentSuggestions.splice(index, 1);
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

  loadActiveAgents(): void {
    this.userOrgId = localStorage.getItem('userOrgId') || this.userOrgId;
    if (!this.userOrgId) {
      this.agentLoadError = 'Organization information is unavailable; responsible agents cannot be loaded.';
      return;
    }
    this.agentService.getActiveAgentList(this.userOrgId).subscribe({
      next: response => {
        const result = this.unwrapArray<AgentMaster>(response);
        if (!result) {
          this.agentLoadError = 'Unable to load active agents.';
          return;
        }
        this.activeAgents = result.map(agent => ({
          agentId: Number(agent.agentId),
          agentName: String(agent.agentName || '')
        })).filter(agent => Number.isFinite(agent.agentId) && agent.agentName.trim());
        this.agentLoadError = '';
      },
      error: err => {
        console.error('Failed to load active agents:', err);
        this.agentLoadError = err.error?.description || err.error?.message || 'Failed to load active agents.';
      }
    });
  }

  onAgentSearch(index: number): void {
    const row = this.openings.at(index);
    row.patchValue({ personResponsibleAgentId: null }, { emitEvent: false });
    const query = String(row.get('personResponsibleQuery')?.value || '').trim().toLowerCase();
    this.agentSuggestions[index] = query
      ? this.activeAgents.filter(agent => agent.agentName.toLowerCase().includes(query))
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
    this.formError = {};
    this.submitError = '';
    this.submitSuccess = '';
    this.requirementForm.markAllAsTouched();
    this.openingSkillErrors = this.openings.controls.map(() => '');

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
      skills: firstOpening.skills,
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
    this.addOpening();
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
