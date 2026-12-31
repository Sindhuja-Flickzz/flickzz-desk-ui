import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RequirementService } from '../../service/requirement.service';
import { PreviousPageDirective } from '../../shared/previous-page.directive';

interface CollaborationOpening {
  openingId: number;
  designation: string;
  skills: Array<{ skillId?: number | null; skillName: string }>;
  yearsOfExperience: number;
  requiredResourceCount: number;
  personResponsibleAgentId?: number;
  selectedResources: ResourceOption[];
  searchText: string;
  suggestions: ResourceOption[];
}

interface PartnerRequirement {
  requirementId: number;
  companyId: number;
  companyName: string;
  requirementName: string;
  requirementCode: string;
  minimumExperience: number;
  maximumExperience: number | null;
  numberOfResources: number;
  isActive: boolean;
  openings: CollaborationOpening[];
}

interface ResourceOption {
  agentId: number;
  agentName: string;
  mailId: string;
}

@Component({
  selector: 'app-partner-collaboration',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, PreviousPageDirective],
  templateUrl: './partner-collaboration.component.html',
  styleUrls: ['./partner-collaboration.component.scss']
})
export class PartnerCollaborationComponent implements OnInit {
  activeTab: 'available' | 'proposals' = 'available';
  readonly orgId = localStorage.getItem('userOrgId') || '';

  requirements: PartnerRequirement[] = [];
  resources: ResourceOption[] = [];
  selectedRequirement: PartnerRequirement | null = null;
  loadingRequirements = false;
  loadingResources = false;
  validating = false;
  listError = '';
  resourceError = '';
  validationError = '';
  validationMessage = '';

  constructor(private requirementService: RequirementService) {}

  ngOnInit(): void {
    this.loadRequirements();
    this.loadResources();
  }

  setTab(tab: 'available' | 'proposals'): void {
    this.activeTab = tab;
  }

  openRequirement(requirement: PartnerRequirement): void {
    this.selectedRequirement = requirement;
    this.validationError = '';
    this.validationMessage = '';
  }

  backToRequirements(): void {
    this.selectedRequirement = null;
    this.validationError = '';
    this.validationMessage = '';
  }

  searchResources(opening: CollaborationOpening): void {
    const query = opening.searchText.trim().toLowerCase();
    opening.suggestions = query
      ? this.resources.filter(resource =>
        (resource.agentName || '').toLowerCase().includes(query) ||
        (resource.mailId || '').toLowerCase().includes(query))
      : [];
  }

  addResource(opening: CollaborationOpening, resource: ResourceOption): void {
    if (opening.selectedResources.length >= opening.requiredResourceCount ||
        opening.selectedResources.some(selected => selected.agentId === resource.agentId)) {
      return;
    }

    opening.selectedResources.push(resource);
    opening.searchText = '';
    opening.suggestions = [];
    this.validationError = '';
    this.validationMessage = '';
  }

  removeResource(opening: CollaborationOpening, agentId: number): void {
    opening.selectedResources = opening.selectedResources.filter(resource => resource.agentId !== agentId);
    this.validationError = '';
    this.validationMessage = '';
  }

  resetResources(): void {
    this.selectedRequirement?.openings.forEach(opening => {
      opening.selectedResources = [];
      opening.searchText = '';
      opening.suggestions = [];
    });
    this.validationError = '';
    this.validationMessage = '';
  }

  validate(): void {
    const requirement = this.selectedRequirement;
    this.validationError = '';
    this.validationMessage = '';
    if (!requirement || !this.orgId) {
      this.validationError = 'Organization or requirement information is unavailable.';
      return;
    }

    const selectedOpenings = requirement.openings.filter(opening => opening.selectedResources.length > 0);
    if (selectedOpenings.length === 0) {
      this.validationError = 'Select at least one resource to validate.';
      return;
    }

    this.validating = true;
    this.requirementService.validateResources({
      requirementId: requirement.requirementId,
      partnerOrgId: requirement.companyId,
      orgId: Number(this.orgId),
      openings: selectedOpenings.map(opening => ({
        openingId: opening.openingId,
        designation: opening.designation,
        skills: opening.skills,
        yearsOfExperience: opening.yearsOfExperience,
        requiredResourceCount: opening.requiredResourceCount,
        agentIds: opening.selectedResources.map(resource => resource.agentId)
      }))
    }).subscribe({
      next: response => {
        this.validating = false;
        this.validationMessage = this.getResponseMessage(response) || 'Resources validated successfully.';
      },
      error: error => {
        this.validating = false;
        this.validationError = this.getErrorMessage(error, 'Failed to validate resources.');
      }
    });
  }

  trackByRequirement(_index: number, requirement: PartnerRequirement): number {
    return requirement.requirementId;
  }

  private loadRequirements(): void {
    if (!this.orgId) {
      this.listError = 'Organization information is unavailable.';
      return;
    }

    this.loadingRequirements = true;
    this.requirementService.getBusinessPartnerRequirements(this.orgId).subscribe({
      next: response => {
        this.loadingRequirements = false;
        const items = this.unwrapArray<Record<string, unknown>>(response);
        if (!items) {
          this.listError = 'Unable to load available openings.';
          return;
        }
        this.requirements = items.map(item => ({
          requirementId: Number(item['requirementId']),
          companyId: Number(item['companyId']),
          companyName: String(item['companyName'] || ''),
          requirementName: String(item['requirementName'] || ''),
          requirementCode: String(item['requirementCode'] || ''),
          minimumExperience: Number(item['minimumExperience'] || 0),
          maximumExperience: item['maximumExperience'] === null ? null : Number(item['maximumExperience']),
          numberOfResources: Number(item['numberOfResources'] || 0),
          isActive: item['isActive'] !== false,
          openings: Array.isArray(item['openings'])
            ? (item['openings'] as Array<Record<string, unknown>>).map(opening => ({
              openingId: Number(opening['openingId']),
              designation: String(opening['designation'] || ''),
              skills: Array.isArray(opening['skills'])
                ? (opening['skills'] as Array<Record<string, unknown>>).map(skill => ({
                  skillId: skill['skillId'] == null ? undefined : Number(skill['skillId']),
                  skillName: String(skill['skillName'] || '')
                }))
                : [],
              yearsOfExperience: Number(opening['yearsOfExperience'] || 0),
              requiredResourceCount: Number(opening['requiredResourceCount'] || 0),
              personResponsibleAgentId: opening['personResponsibleAgentId'] == null
                ? undefined
                : Number(opening['personResponsibleAgentId']),
              selectedResources: [],
              searchText: '',
              suggestions: []
            }))
            : []
        })).filter(requirement => requirement.isActive);
      },
      error: error => {
        this.loadingRequirements = false;
        this.listError = this.getErrorMessage(error, 'Failed to load available openings.');
      }
    });
  }

  private loadResources(): void {
    if (!this.orgId) {
      this.resourceError = 'Organization information is unavailable.';
      return;
    }

    this.loadingResources = true;
    this.requirementService.getActiveResources(this.orgId).subscribe({
      next: response => {
        this.loadingResources = false;
        const items = this.unwrapArray<Record<string, unknown>>(response);
        if (!items) {
          this.resourceError = 'Unable to load active resources.';
          return;
        }
        this.resources = items.map(item => ({
          agentId: Number(item['agentId']),
          agentName: String(item['agentName'] || ''),
          mailId: String(item['mailId'] || '')
        })).filter(resource => Number.isFinite(resource.agentId) && resource.agentName);
      },
      error: error => {
        this.loadingResources = false;
        this.resourceError = this.getErrorMessage(error, 'Failed to load active resources.');
      }
    });
  }

  private unwrapArray<T>(response: unknown): T[] | null {
    if (Array.isArray(response)) {
      return response as T[];
    }
    if (response && typeof response === 'object' && 'attributes' in response) {
      const attributes = (response as { attributes?: unknown }).attributes;
      return Array.isArray(attributes) ? attributes as T[] : null;
    }
    return null;
  }

  private getResponseMessage(response: unknown): string {
    if (response && typeof response === 'object' && 'description' in response) {
      return String((response as { description?: unknown }).description || '');
    }
    return '';
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (error && typeof error === 'object' && 'error' in error) {
      const body = (error as { error?: { description?: string; message?: string } }).error;
      return body?.description || body?.message || fallback;
    }
    return fallback;
  }
}
