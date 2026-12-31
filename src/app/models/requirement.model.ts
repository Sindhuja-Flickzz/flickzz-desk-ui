export interface RequirementSkill {
  skillId?: number;
  skillName?: string;
}

export interface RequirementOpening {
  openingId?: number;
  designation: string;
  skills: RequirementSkill[];
  yearsOfExperience: number;
  requiredResourceCount: number;
  personResponsibleAgentId: number;
  personResponsibleAgent?: {
    agentId?: number;
    agentName?: string;
  };
}

export interface RequirementOpeningRequest {
  designation: string;
  skills: RequirementSkill[];
  yearsOfExperience: number;
  requiredResourceCount: number;
  personResponsibleAgentId: number;
}

export interface Requirement {
  requirementId: number;
  requirementCode?: string;
  requirementName: string;
  skills: RequirementSkill[];
  minimumExperience: number;
  maximumExperience: number | null;
  numberOfResources: number;
  openings?: RequirementOpening[];
  isActive?: boolean;
  companyId: number;
  createdBy?: number;
  updatedBy?: number;
}

export interface RequirementRequest extends Omit<
  Requirement,
  'requirementId' | 'requirementCode' | 'openings' | 'skills'
> {
  requirementId?: string | number;
  requirementCode: string;
  openings: RequirementOpeningRequest[];
}

export interface RequirementStatusChangeRequest {
  requirementId: number;
  companyId: number;
  isActive: boolean;
  updatedBy: number;
  isUpdaterAdmin: boolean;
}
