export interface ServiceOffering {
  offeringId?: number;
  serviceId?: number;
  offeringName: string;
}

export interface BusinessService {
  serviceId: number;
  serviceName: string;
}

export interface BusinessServiceRequest {
  serviceId?: number;
  serviceName: string;
  createdBy: number;
  updatedBy: number;
  isCreatedByAdmin: boolean;
  isUpdatedByAdmin: boolean;
}

export interface CreateBusinessServiceRequest {
  serviceName: string[];
  companyId: number;
  isActive: boolean;
  createdBy: number;
  isCreatedByAdmin: boolean;
}
