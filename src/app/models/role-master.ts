export interface RoleMaster {
  roleId: number;
  roleName: string;
}

export interface CreateRoleRequest {
  roleName: string[];
  companyId: number;
  isActive: boolean;
  createdBy: number;
  isCreatedByAdmin: boolean;
}
