import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { APP_CONSTANTS } from '../data/app_constants';
import { CreateRoleRequest, RoleMaster } from '../models/role-master';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private baseUrl = APP_CONSTANTS.API_BASE_URL;

  constructor(private http: HttpClient) {}

  getAllRoles(companyId: number): Observable<RoleMaster[] | { attributes: RoleMaster[] }> {
    return this.http.get<RoleMaster[] | { attributes: RoleMaster[] }>(
      `${this.baseUrl}/roles/list/${companyId}`
    );
  }

  getAllActiveRoles(companyId: number): Observable<RoleMaster[] | { attributes: RoleMaster[] }> {
    return this.http.get<RoleMaster[] | { attributes: RoleMaster[] }>(
      `${this.baseUrl}/roles/active/list/${companyId}`
    );
  }

  createRole(request: CreateRoleRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/roles/create`, request);
  }

  deleteRole(roleId: number, companyId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/roles/delete/${roleId}/${companyId}`);
  }
}
