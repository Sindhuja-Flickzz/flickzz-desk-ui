import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { PreviousPageDirective } from '../../shared/previous-page.directive';
import { RequirementService } from '../../service/requirement.service';
import {
  AgentSkillValidation,
  AgentValidationResult,
  BusinessPartnerOption,
  ManpowerAssignmentService
} from '../../service/manpower-assignment.service';

interface RequirementOption {
  requirementId: number;
  requirementCode?: string;
  requirementName?: string;
  title?: string;
  isActive?: boolean;
}

interface SelectableAgent extends AgentValidationResult {
  selected: boolean;
  companyEmail: string;
  centralizedAccess: boolean;
}

interface ManpowerListRow {
  requirementName?: string;
  requirementCode?: string;
  companyName?: string;
  bpAgentEmail?: string;
  companyEmail?: string;
  centralizedAccess?: boolean;
  status?: string;
}

@Component({
  selector: 'app-manpower-assignment',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, PreviousPageDirective],
  templateUrl: './manpower-assignment.component.html',
  styleUrls: ['./manpower-assignment.component.scss']
})
export class ManpowerAssignmentComponent implements OnInit {
  activeTab: 'create' | 'list' = 'create';
  readonly orgId = Number(localStorage.getItem('userOrgId') || 0);

  requirements: RequirementOption[] = [];
  selectedRequirementId: number | null = null;
  businessPartners: BusinessPartnerOption[] = [];
  selectedPartnerId: number | null = null;
  agentEmails = '';
  validationResults: SelectableAgent[] = [];
  assignments: ManpowerListRow[] = [];

  loadingRequirements = false;
  loadingPartners = false;
  validatingAgents = false;
  assigningAgents = false;
  loadingAssignments = false;

  requirementError = '';
  partnerError = '';
  validationError = '';
  assignmentError = '';
  assignmentSuccess = '';
  listError = '';

  constructor(
    private requirementService: RequirementService,
    private manpowerService: ManpowerAssignmentService
  ) { }

  ngOnInit(): void {
    this.loadRequirements();
  }

  selectTab(tab: 'create' | 'list'): void {
    this.activeTab = tab;
    if (tab === 'list') {
      this.loadAssignments();
    }
  }

  loadRequirements(): void {
    this.requirementError = '';
    if (!this.orgId) {
      this.requirementError = 'Organization information is unavailable.';
      return;
    }

    this.loadingRequirements = true;
    this.requirementService.getActiveRequirements(this.orgId).subscribe({
      next: (response) => {
        this.loadingRequirements = false;
        const requirements = this.unwrapArray<RequirementOption>(response);
        if (!requirements) {
          this.requirements = [];
          this.requirementError = 'Unable to load active requirements.';
          return;
        }
        this.requirements = requirements.filter(item => item.isActive !== false);
      },
      error: (error) => {
        this.loadingRequirements = false;
        this.requirements = [];
        this.requirementError = this.getErrorMessage(error, 'Failed to load active requirements.');
      }
    });
  }

  onRequirementChange(): void {
    this.businessPartners = [];
    this.selectedPartnerId = null;
    this.validationResults = [];
    this.validationError = '';
    this.assignmentError = '';
    this.assignmentSuccess = '';
    this.partnerError = '';

    if (this.selectedRequirementId === null) {
      return;
    }

    this.loadingPartners = true;
    this.manpowerService.getBusinessPartners(this.selectedRequirementId, this.orgId).subscribe({
      next: (response) => {
        this.loadingPartners = false;
        const partners = this.unwrapArray<BusinessPartnerOption>(response);
        if (!partners) {
          this.partnerError = 'Unable to load business partners for this requirement.';
          return;
        }
        this.businessPartners = partners;
        if (partners.length === 0) {
          this.partnerError = 'No business partners are linked to this requirement.';
        }
      },
      error: (error) => {
        this.loadingPartners = false;
        this.partnerError = this.getErrorMessage(error, 'Failed to load business partners.');
      }
    });
  }

  onPartnerChange(): void {
    this.validationResults = [];
    this.validationError = '';
    this.assignmentError = '';
    this.assignmentSuccess = '';
  }

  validateAgents(): void {
    this.validationError = '';
    this.assignmentError = '';
    this.assignmentSuccess = '';

    if (this.selectedRequirementId === null) {
      this.validationError = 'Select a requirement first.';
      return;
    }
    if (this.selectedPartnerId === null) {
      this.validationError = 'Select a business partner first.';
      return;
    }

    const emails = this.parseAgentEmails();
    if (emails.length === 0) {
      this.validationError = 'Enter at least one agent email address.';
      return;
    }
    const invalidEmails = emails.filter(email => !this.isEmail(email));
    if (invalidEmails.length > 0) {
      this.validationError = `Enter valid email addresses: ${invalidEmails.join(', ')}`;
      return;
    }

    this.validatingAgents = true;
    this.manpowerService.validateAgents({
      requirementId: this.selectedRequirementId,
      orgId: this.orgId,
      bpOrgId: this.selectedPartnerId,
      bpAgentEmails: emails
    }).subscribe({
      next: (response) => {
        this.validatingAgents = false;
        const results = this.unwrapArray<AgentValidationResult>(response);
        if (!results) {
          this.validationResults = [];
          this.validationError = 'The agent validation response was not in the expected format.';
          return;
        }
        this.validationResults = results.map(result => ({
          ...result,
          skills: Array.isArray(result.skills) ? result.skills : [],
          selected: result.matches === true,
          companyEmail: '',
          centralizedAccess: false
        }));
        if (this.validationResults.length === 0) {
          this.validationError = 'No validation results were returned for these agents.';
        }
      },
      error: (error) => {
        this.validatingAgents = false;
        this.validationResults = [];
        this.validationError = this.getErrorMessage(error, 'Failed to validate agents.');
      }
    });
  }

  parseAgentEmails(): string[] {
    const uniqueEmails = new Map<string, string>();
    this.agentEmails.split(/[\s,;]+/).forEach(value => {
      const email = value.trim();
      if (email && !uniqueEmails.has(email.toLowerCase())) {
        uniqueEmails.set(email.toLowerCase(), email);
      }
    });
    return Array.from(uniqueEmails.values());
  }

  isEmail(value: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  get eligibleAgents(): SelectableAgent[] {
    return this.validationResults.filter(agent => agent.matches);
  }

  get allEligibleSelected(): boolean {
    return this.eligibleAgents.length > 0 && this.eligibleAgents.every(agent => agent.selected);
  }

  toggleAllEligible(selected: boolean): void {
    this.eligibleAgents.forEach(agent => agent.selected = selected);
  }

  onSelectAllChange(event: Event): void {
    const checkbox = event.target as HTMLInputElement | null;
    this.toggleAllEligible(checkbox?.checked === true);
  }

  assignSelectedAgents(): void {
    this.assignmentError = '';
    this.assignmentSuccess = '';
    const selectedAgents = this.validationResults.filter(agent => agent.selected && agent.matches);

    if (this.selectedRequirementId === null || this.selectedPartnerId === null) {
      this.assignmentError = 'Select a requirement and business partner before assigning agents.';
      return;
    }
    if (selectedAgents.length === 0) {
      this.assignmentError = 'Select at least one eligible agent to assign.';
      return;
    }
    const missingCompanyEmail = selectedAgents.find(agent => !this.isEmail(agent.companyEmail.trim()));
    if (missingCompanyEmail) {
      this.assignmentError = `Enter a valid company email for ${missingCompanyEmail.bpAgentEmail}.`;
      return;
    }

    this.assigningAgents = true;
    this.manpowerService.assignAgents({
      requirementId: this.selectedRequirementId,
      orgId: this.orgId,
      bpOrgId: this.selectedPartnerId,
      agents: selectedAgents.map(agent => ({
        bpAgentEmail: agent.bpAgentEmail,
        companyEmail: agent.companyEmail.trim(),
        centralizedAccess: agent.centralizedAccess
      }))
    }).subscribe({
      next: () => {
        this.assigningAgents = false;
        this.assignmentSuccess = `${selectedAgents.length} agent${selectedAgents.length === 1 ? '' : 's'} assigned successfully.`;
      },
      error: (error) => {
        this.assigningAgents = false;
        this.assignmentError = this.getErrorMessage(error, 'Failed to assign selected agents.');
      }
    });
  }

  loadAssignments(): void {
    this.loadingAssignments = true;
    this.listError = '';
    this.manpowerService.getAssignments().subscribe({
      next: (response) => {
        this.loadingAssignments = false;
        const assignments = this.unwrapArray<ManpowerListRow>(response);
        if (!assignments) {
          this.assignments = [];
          this.listError = 'The manpower assignment response was not in the expected format.';
          return;
        }
        this.assignments = assignments;
      },
      error: (error) => {
        this.loadingAssignments = false;
        this.assignments = [];
        this.listError = this.getErrorMessage(error, 'Failed to load manpower assignments.');
      }
    });
  }

  formatSkills(skills: AgentSkillValidation[]): string {
    return skills.map(skill => {
      const experience = `${skill.experienceYears || 0}y ${skill.experienceMonths || 0}m`;
      const skillStatus = skill.skillMatched && skill.experienceMatched ? 'matched' : 'not matched';
      return `${skill.skillName}: ${experience} (${skillStatus})`;
    }).join('; ');
  }

  getRequirementName(item: ManpowerListRow): string {
    return item.requirementName || item.requirementCode || '-';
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

  private getErrorMessage(error: unknown, fallback: string): string {
    if (this.isRecord(error)) {
      const details = error['error'];
      if (this.isRecord(details)) {
        const message = details['description'] || details['message'];
        if (typeof message === 'string') {
          return message;
        }
      }
    }
    return fallback;
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
  }
}
