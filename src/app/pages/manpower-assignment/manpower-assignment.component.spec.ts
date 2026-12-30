import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { RequirementService } from '../../service/requirement.service';
import { ManpowerAssignmentService } from '../../service/manpower-assignment.service';
import { ManpowerAssignmentComponent } from './manpower-assignment.component';

describe('ManpowerAssignmentComponent', () => {
  let component: ManpowerAssignmentComponent;
  let manpowerService: jasmine.SpyObj<ManpowerAssignmentService>;

  beforeEach(async () => {
    manpowerService = jasmine.createSpyObj<ManpowerAssignmentService>(
      'ManpowerAssignmentService',
      ['getBusinessPartners', 'validateAgents', 'assignAgents', 'getAssignments']
    );
    manpowerService.assignAgents.and.returnValue(of({}));
    manpowerService.getBusinessPartners.and.returnValue(of({ attributes: [] }));
    manpowerService.validateAgents.and.returnValue(of({ attributes: [] }));
    manpowerService.getAssignments.and.returnValue(of({ attributes: [] }));

    await TestBed.configureTestingModule({
      imports: [ManpowerAssignmentComponent],
      providers: [
        {
          provide: RequirementService,
          useValue: { getActiveRequirements: () => of({ attributes: [] }) }
        },
        { provide: ManpowerAssignmentService, useValue: manpowerService }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(ManpowerAssignmentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('submits only selected eligible agents with their company email and access setting', () => {
    component.selectedRequirementId = 12;
    component.selectedPartnerId = 8;
    component.validationResults = [
      {
        requirementId: 12,
        bpAgentEmail: 'selected@partner.com',
        matches: true,
        minimumExperience: 2,
        maximumExperience: null,
        skills: [],
        selected: true,
        companyEmail: 'selected@company.com',
        centralizedAccess: true
      },
      {
        requirementId: 12,
        bpAgentEmail: 'unselected@partner.com',
        matches: true,
        minimumExperience: 2,
        maximumExperience: null,
        skills: [],
        selected: false,
        companyEmail: 'unselected@company.com',
        centralizedAccess: false
      },
      {
        requirementId: 12,
        bpAgentEmail: 'ineligible@partner.com',
        matches: false,
        minimumExperience: 2,
        maximumExperience: null,
        skills: [],
        selected: true,
        companyEmail: 'ineligible@company.com',
        centralizedAccess: true
      }
    ];

    component.assignSelectedAgents();

    expect(manpowerService.assignAgents).toHaveBeenCalledOnceWith({
      requirementId: 12,
      orgId: component.orgId,
      bpOrgId: 8,
      agents: [{
        bpAgentEmail: 'selected@partner.com',
        companyEmail: 'selected@company.com',
        centralizedAccess: true
      }]
    });
  });

  it('does not assign when a selected agent has an invalid company email', () => {
    component.selectedRequirementId = 12;
    component.selectedPartnerId = 8;
    component.validationResults = [{
      requirementId: 12,
      bpAgentEmail: 'selected@partner.com',
      matches: true,
      minimumExperience: 2,
      maximumExperience: null,
      skills: [],
      selected: true,
      companyEmail: 'not-an-email',
      centralizedAccess: false
    }];

    component.assignSelectedAgents();

    expect(manpowerService.assignAgents).not.toHaveBeenCalled();
    expect(component.assignmentError).toContain('valid company email');
  });
});
