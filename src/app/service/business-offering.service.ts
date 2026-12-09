import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONSTANTS } from '../data/app_constants';
import { BusinessService, BusinessServiceRequest, CreateBusinessServiceRequest } from '../models/business-offering';

@Injectable({
  providedIn: 'root'
})
export class BusinessOfferingService {
  private baseUrl = APP_CONSTANTS.API_BASE_URL;

  constructor(private http: HttpClient) { }

  getAllServices(companyId: number): Observable<BusinessService[] | { attributes: BusinessService[] }> {
    return this.http.get<BusinessService[] | { attributes: BusinessService[] }>(`${this.baseUrl}/service/list/${companyId}`);
  }

  createBusinessService(request: CreateBusinessServiceRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/service/create`, request);
  }

  updateBusinessService(request: BusinessServiceRequest): Observable<any> {
    return this.http.post(`${this.baseUrl}/settings/business/service/update`, request);
  }

  deleteBusinessService(serviceId: number, companyId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/service/delete/${serviceId}/${companyId}`);
  }
}
