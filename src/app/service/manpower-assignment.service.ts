import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONSTANTS } from '../data/app_constants';

export interface BusinessPartnerOption {
  companyId: number;
  companyName: string;
  refNo: string;
}

export interface AgentSkillValidation {
  skillName: string;
  skillMatched: boolean;
  experienceMatched: boolean;
  experienceYears: number;
  experienceMonths: number;
}

export interface AgentValidationResult {
  requirementId: number;
  bpAgentEmail: string;
  matches: boolean;
  minimumExperience: number;
  maximumExperience: number | null;
  skills: AgentSkillValidation[];
}

export interface ManpowerAgentAssignment {
  bpAgentEmail: string;
  companyEmail: string;
  centralizedAccess: boolean;
}

export interface ManpowerAssignmentRequest {
  requirementId: number;
  orgId: number;
  bpOrgId: number;
  agents: ManpowerAgentAssignment[];
}

@Injectable({
  providedIn: 'root'
})
export class ManpowerAssignmentService {
  private baseUrl = APP_CONSTANTS.API_BASE_URL;

  constructor(private http: HttpClient) { }

  getBusinessPartners(requirementId: number, orgId: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/requirement/get/bp`, { requirementId, orgId });
  }

  validateAgents(request: {
    requirementId: number;
    orgId: number;
    bpOrgId: number;
    bpAgentEmails: string[];
  }): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/requirement/validate-agent`, request);
  }

  assignAgents(request: ManpowerAssignmentRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/bp/manpower/assign`, request);
  }

  getAssignments(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/manpower/list`);
  }
}
