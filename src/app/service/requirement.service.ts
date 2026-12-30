import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONSTANTS } from '../data/app_constants';
import { RequirementRequest, RequirementStatusChangeRequest } from '../models/requirement.model';

@Injectable({
  providedIn: 'root'
})
export class RequirementService {
  private baseUrl = APP_CONSTANTS.API_BASE_URL;

  constructor(private http: HttpClient) { }

  getRequirementCode(orgId: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.baseUrl}/requirement/get/code/${orgId}`);
  }

  createRequirement(request: RequirementRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/requirement/create`, request);
  }

  updateRequirement(request: RequirementRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/requirement/update`, request);
  }

  changeRequirementStatus(request: RequirementStatusChangeRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/requirement/status/change`, request);
  }

  getRequirements(companyId: number): Observable<unknown> {
    return this.http.get<unknown>(`${this.baseUrl}/requirement/list/${companyId}`);
  }

  getActiveRequirements(companyId: number): Observable<unknown> {
    return this.http.get<unknown>(`${this.baseUrl}/requirement/list/active/${companyId}`);
  }

  deleteRequirement(companyId: number, requirementId: string | number): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/requirement/delete/${companyId}/${encodeURIComponent(requirementId)}`);
  }
}
