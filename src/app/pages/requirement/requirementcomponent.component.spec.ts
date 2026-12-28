import { FormBuilder } from '@angular/forms';
import { of } from 'rxjs';
import { Requirement } from '../../models/requirement.model';
import { RequirementService } from '../../service/requirement.service';
import { SkillService } from '../../service/skill.service';
import { RequirementComponent } from './requirementcomponent.component';

describe('RequirementComponent maximum experience', () => {
  let component: RequirementComponent;
  let requirementService: jasmine.SpyObj<RequirementService>;

  beforeEach(() => {
    requirementService = jasmine.createSpyObj<RequirementService>(
      'RequirementService',
      ['getRequirements', 'createRequirement', 'updateRequirement', 'changeRequirementStatus']
    );
    requirementService.getRequirements.and.returnValue(of([]));
    requirementService.createRequirement.and.returnValue(of({}));
    requirementService.updateRequirement.and.returnValue(of({}));
    requirementService.changeRequirementStatus.and.returnValue(of({}));

    const skillService = jasmine.createSpyObj<SkillService>('SkillService', ['getAllSkills']);
    component = new RequirementComponent(new FormBuilder(), requirementService, skillService);
    component.userOrgId = '42';
  });

  afterEach(() => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
  });

  it('defaults to no upper limit and submits null maximum experience', () => {
    expect(component.specifyMaximumExperience).toBeFalse();
    expect(component.requirementForm.get('maximumExperience')?.disabled).toBeTrue();

    fillValidForm();
    component.onSave();

    expect(requirementService.createRequirement).toHaveBeenCalledWith(
      jasmine.objectContaining({
        requirementCode: 'REQ-1',
        skills: [{ skillName: 'Angular' }],
        minimumExperience: 2,
        maximumExperience: null
      })
    );
    expect('requirementId' in requirementService.createRequirement.calls.mostRecent().args[0]).toBeFalse();
  });

  it('requires maximum experience only when the toggle is enabled', () => {
    component.onSpecifyMaximumExperienceChange(true);

    expect(component.requirementForm.get('maximumExperience')?.enabled).toBeTrue();
    expect(component.requirementForm.get('maximumExperience')?.hasError('required')).toBeTrue();

    component.onSpecifyMaximumExperienceChange(false);

    expect(component.requirementForm.get('maximumExperience')?.disabled).toBeTrue();
    expect(component.requirementForm.get('maximumExperience')?.value).toBeNull();
  });

  it('rejects a maximum below the minimum and accepts decimal maximum values', () => {
    fillValidForm();
    component.onSpecifyMaximumExperienceChange(true);
    component.requirementForm.patchValue({ maximumExperience: 1.5 });

    component.onSave();
    expect(component.formError.maximumExperience).toContain('greater than or equal');
    expect(requirementService.createRequirement).not.toHaveBeenCalled();

    component.requirementForm.patchValue({ maximumExperience: 2.5 });
    component.onSave();
    expect(requirementService.createRequirement).toHaveBeenCalledWith(
      jasmine.objectContaining({ minimumExperience: 2, maximumExperience: 2.5 })
    );
  });

  it('sets the toggle from the saved maximum when editing', () => {
    component.editRequirement({
      requirementId: 1,
      requirementCode: 'REQ-1',
      requirementName: 'Frontend Engineer',
      skills: [{ skillName: 'Angular' }],
      minimumExperience: 2,
      maximumExperience: null,
      numberOfResources: 1,
      companyId: 42
    });

    expect(component.specifyMaximumExperience).toBeFalse();
    expect(component.requirementForm.get('maximumExperience')?.disabled).toBeTrue();

    component.editRequirement({
      requirementId: 2,
      requirementCode: 'REQ-2',
      requirementName: 'Senior Engineer',
      skills: [{ skillName: 'Angular' }],
      minimumExperience: 2,
      maximumExperience: 4.5,
      numberOfResources: 1,
      companyId: 42
    });

    expect(component.specifyMaximumExperience).toBeTrue();
    expect(component.requirementForm.get('maximumExperience')?.value).toBe(4.5);
  });

  it('includes the edited requirement code in the update request', () => {
    component.editRequirement({
      requirementId: 27,
      requirementCode: 'REQ-27',
      requirementName: 'Frontend Engineer',
      skills: [{ skillName: 'Angular' }],
      minimumExperience: 2,
      maximumExperience: null,
      numberOfResources: 1,
      companyId: 42
    });

    component.onSave();

    expect(requirementService.updateRequirement).toHaveBeenCalledWith(
      jasmine.objectContaining({ requirementId: 27, requirementCode: 'REQ-27' })
    );
  });

  it('sends skill IDs for selected suggestions and names for new skills', () => {
    fillValidForm();
    component.selectedSkills = [];
    component.skills = [{
      skillId: 12,
      skillName: 'Java',
      experienceYears: 0,
      experienceMonths: 0,
      createdBy: '',
      updatedBy: ''
    }];

    component.addSkillFromSuggestion(component.skills[0]);
    component.requirementForm.patchValue({ skillName: 'Spring Boot' });
    component.addTypedSkill();
    component.onSave();

    expect(requirementService.createRequirement).toHaveBeenCalledWith(
      jasmine.objectContaining({
        skills: [{ skillId: 12 }, { skillName: 'Spring Boot' }]
      })
    );
  });

  it('sends the status change request and updates the row after success', () => {
    localStorage.setItem('userRole', 'Admin');
    localStorage.setItem('userId', '5');
    const requirement: Requirement = {
      requirementId: 21,
      requirementCode: 'REQ-21',
      requirementName: 'Frontend Engineer',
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

  function fillValidForm(): void {
    component.requirementForm.patchValue({
      requirementCode: 'REQ-1',
      requirementName: 'Frontend Engineer',
      minimumExperience: 2,
      requiredResourceCount: 1
    });
    component.selectedSkills = [{ skillName: 'Angular' }];
  }
});
