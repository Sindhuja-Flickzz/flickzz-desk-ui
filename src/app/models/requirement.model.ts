export interface RequirementSkill {
  skillId?: number;
  skillName?: string;
}

export interface Requirement {
  requirementId: number;
  requirementCode?: string;
  requirementName: string;
  skills: RequirementSkill[];
  minimumExperience: number;
  maximumExperience: number | null;
  numberOfResources: number;
  isActive?: boolean;
  companyId: number;
  createdBy?: number;
  updatedBy?: number;
}

export interface RequirementRequest extends Omit<Requirement, 'requirementId' | 'requirementCode'> {
  requirementId?: string | number;
  requirementCode: string;
}

export interface RequirementStatusChangeRequest {
  requirementId: number;
  companyId: number;
  isActive: boolean;
  updatedBy: number;
  isUpdaterAdmin: boolean;
}
