export interface RoleMaster {
  id?: number;
  roleId: number;
  roleName: string;
  orgId?: number;
  isProjectScope?: boolean;
  isActive?: boolean;
}

export interface CreateRoleRequest {
  roleName: string[];
  companyId: number;
  isActive: boolean;
  createdBy: number;
  isCreatedByAdmin: boolean;
}
