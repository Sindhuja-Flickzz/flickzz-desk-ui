import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { Requirement } from '../../models/requirement.model';
import { AgentService } from '../../service/agent.service';
import { RequirementService } from '../../service/requirement.service';
import { SkillService } from '../../service/skill.service';
import { RequirementComponent } from './requirementcomponent.component';

describe('RequirementComponent openings', () => {
  let component: RequirementComponent;
  let requirementService: jasmine.SpyObj<RequirementService>;
  let agentService: jasmine.SpyObj<AgentService>;

  beforeEach(() => {
    requirementService = jasmine.createSpyObj<RequirementService>(
      'RequirementService',
      ['getRequirements', 'createRequirement', 'updateRequirement', 'changeRequirementStatus']
    );
    requirementService.getRequirements.and.returnValue(of([]));
    requirementService.createRequirement.and.returnValue(of({}));
    requirementService.updateRequirement.and.returnValue(of({}));
    requirementService.changeRequirementStatus.and.returnValue(of({}));

    agentService = jasmine.createSpyObj<AgentService>('AgentService', ['getActiveAgentList']);
    agentService.getActiveAgentList.and.returnValue(of({ attributes: [] }));
    const skillService = jasmine.createSpyObj<SkillService>('SkillService', ['getAllSkills']);
    component = new RequirementComponent(new FormBuilder(), requirementService, skillService, agentService);
    component.userOrgId = '42';
    component.requirementForm.patchValue({
      requirementCode: 'REQ-1',
      requirementName: 'Engineering hiring'
    });
  });

  afterEach(() => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
  });

  it('submits all openings with skills, selected agent IDs and legacy first-opening fields', () => {
    fillOpening(0, 'Senior Java Developer', 5, 3, 17, [{ skillName: 'Java' }]);
    component.addOpening();
    fillOpening(1, 'React Developer', 3, 2, 22, [{ skillId: 9 }]);

    component.onSave();

    expect(requirementService.createRequirement).toHaveBeenCalledWith(jasmine.objectContaining({
      requirementCode: 'REQ-1',
      requirementName: 'Engineering hiring',
      openings: [
        {
          designation: 'Senior Java Developer',
          skills: [{ skillName: 'Java' }],
          yearsOfExperience: 5,
          requiredResourceCount: 3,
          personResponsibleAgentId: 17
        },
        {
          designation: 'React Developer',
          skills: [{ skillId: 9 }],
          yearsOfExperience: 3,
          requiredResourceCount: 2,
          personResponsibleAgentId: 22
        }
      ],
      minimumExperience: 5,
      numberOfResources: 5
    }));
  });

  it('requires positive experience and positive whole-number resource counts', () => {
    fillOpening(0, 'QA Engineer', 0, 1, 17, [{ skillName: 'Testing' }]);
    component.onSave();
    expect(requirementService.createRequirement).not.toHaveBeenCalled();

    fillOpening(0, 'QA Engineer', 2, -1, 17, [{ skillName: 'Testing' }]);
    component.onSave();
    expect(requirementService.createRequirement).not.toHaveBeenCalled();

    fillOpening(0, 'QA Engineer', 2.5, 1.5, 17, [{ skillName: 'Testing' }]);
    component.onSave();
    expect(requirementService.createRequirement).not.toHaveBeenCalled();

    fillOpening(0, 'QA Engineer', 2.5, 1, 17, [{ skillName: 'Testing' }]);
    component.onSave();
    expect(requirementService.createRequirement).toHaveBeenCalledWith(
      jasmine.objectContaining({
        openings: [jasmine.objectContaining({ yearsOfExperience: 2.5 })]
      })
    );
  });

  it('suggests existing skills and only accepts a selected agent from active agents', () => {
    component.skills = [{
      skillId: 9,
      skillName: 'React',
      experienceYears: 0,
      experienceMonths: 0,
      createdBy: '',
      updatedBy: ''
    }];
    component.activeAgents = [
      { agentId: 17, agentName: 'Rohit Sharma' },
      { agentId: 22, agentName: 'Priya Nair' }
    ];

    component.openings.at(0).patchValue({ skillName: 'rea' });
    component.onOpeningSkillSearch(0);
    expect(component.filteredSkills[0]).toEqual([component.skills[0]]);
    component.addSkillFromSuggestion(0, component.skills[0]);
    expect(component.openingSkills[0]).toEqual([{ skillId: 9 }]);

    component.openings.at(0).patchValue({ personResponsibleQuery: 'roh' });
    component.onAgentSearch(0);
    expect(component.agentSuggestions[0]).toEqual([{ agentId: 17, agentName: 'Rohit Sharma' }]);
    component.selectAgent(0, component.agentSuggestions[0][0]);
    expect(component.openings.at(0).get('personResponsibleAgentId')?.value).toBe(17);
  });

  it('loads active agent suggestions for the current organization', () => {
    agentService.getActiveAgentList.and.returnValue(of({
      attributes: [{ agentId: 17, agentName: 'Rohit Sharma' }]
    }));

    component.loadActiveAgents();

    expect(agentService.getActiveAgentList).toHaveBeenCalledWith('42');
    expect(component.activeAgents).toEqual([{ agentId: 17, agentName: 'Rohit Sharma' }]);
  });

  it('prevents removing the last opening and updates resource totals as rows change', () => {
    component.removeOpening(0);
    expect(component.openings.length).toBe(1);

    fillOpening(0, 'QA Engineer', 2, 1, 17, [{ skillName: 'Testing' }]);
    component.addOpening();
    fillOpening(1, 'Java Engineer', 4, 3, 22, [{ skillName: 'Java' }]);
    expect(component.totalResources).toBe(4);
    component.removeOpening(0);
    expect(component.openings.length).toBe(1);
    expect(component.totalResources).toBe(3);
  });

  it('loads opening rows into edit mode', () => {
    const requirement: Requirement = {
      requirementId: 27,
      requirementCode: 'REQ-27',
      requirementName: 'Engineering hiring',
      skills: [],
      minimumExperience: 3,
      maximumExperience: null,
      numberOfResources: 2,
      companyId: 42,
      openings: [{
        designation: 'React Developer',
        skills: [{ skillName: 'React' }],
        yearsOfExperience: 3,
        requiredResourceCount: 2,
        personResponsibleAgentId: 17
      }]
    };
    component.activeAgents = [{ agentId: 17, agentName: 'Rohit Sharma' }];

    component.editRequirement(requirement);

    expect(component.openings.length).toBe(1);
    expect(component.openings.at(0).get('designation')?.value).toBe('React Developer');
    expect(component.openings.at(0).get('personResponsibleQuery')?.value).toBe('Rohit Sharma');
    expect(component.openingSkills[0]).toEqual([{ skillName: 'React' }]);
  });

  it('sends status updates and updates the row after success', () => {
    localStorage.setItem('userRole', 'Admin');
    localStorage.setItem('userId', '5');
    const requirement: Requirement = {
      requirementId: 21,
      requirementCode: 'REQ-21',
      requirementName: 'Engineering hiring',
      skills: [],
      minimumExperience: 2,
      maximumExperience: null,
      numberOfResources: 1,
      companyId: 7,
      isActive: true
    };

    component.userOrgId = '7';
    component.toggleRequirementStatus(requirement);

    expect(requirementService.changeRequirementStatus).toHaveBeenCalledWith({
      requirementId: 21,
      companyId: 7,
      isActive: false,
      updatedBy: 5,
      isUpdaterAdmin: true
    });
    expect(requirement.isActive).toBeFalse();
  });

  function fillOpening(
    index: number,
    designation: string,
    yearsOfExperience: number,
    requiredResourceCount: number,
    personResponsibleAgentId: number,
    skills: Array<{ skillId?: number; skillName?: string }>
  ): void {
    component.openings.at(index).patchValue({
      designation,
      yearsOfExperience,
      requiredResourceCount,
      personResponsibleAgentId,
      personResponsibleQuery: 'Selected agent'
    });
    component.openingSkills[index] = skills;
  }
});
