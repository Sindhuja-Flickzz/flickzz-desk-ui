import { FormBuilder } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatDialogRef } from '@angular/material/dialog';
import * as XLSX from '@e965/xlsx';
import { of } from 'rxjs';
import { Requirement } from '../../models/requirement.model';
import { AgentService } from '../../service/agent.service';
import { RequirementService } from '../../service/requirement.service';
import { SkillService } from '../../service/skill.service';
import { RequirementExcelService } from '../../service/requirement-excel.service';
import { RequirementComponent } from './requirementcomponent.component';

describe('RequirementComponent openings', () => {
  let component: RequirementComponent;
  let requirementService: jasmine.SpyObj<RequirementService>;
  let agentService: jasmine.SpyObj<AgentService>;
  let dialog: jasmine.SpyObj<MatDialog>;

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
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    const dialogRef = jasmine.createSpyObj<MatDialogRef<unknown>>('MatDialogRef', ['afterClosed']);
    dialogRef.afterClosed.and.returnValue(of(false));
    dialog.open.and.returnValue(dialogRef);
    component = new RequirementComponent(new FormBuilder(), requirementService, skillService, agentService, dialog);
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

  it('submits all openings without skills and includes selected agent IDs and legacy fields', () => {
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
    const submittedRequest = requirementService.createRequirement.calls.mostRecent().args[0];
    expect(Object.prototype.hasOwnProperty.call(submittedRequest, 'skills')).toBeFalse();
    expect(submittedRequest.openings[0].skills).toEqual([{ skillName: 'Java' }]);
    expect(submittedRequest.openings[1].skills).toEqual([{ skillId: 9 }]);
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
      attributes: [{ agentId: 17, agentName: 'Rohit Sharma', mailId: 'rohit@org.com' }]
    }));

    component.loadActiveAgents();

    expect(agentService.getActiveAgentList).toHaveBeenCalledWith('42');
    expect(component.activeAgents).toEqual([{
      agentId: 17,
      agentName: 'Rohit Sharma',
      mailId: 'rohit@org.com'
    }]);
  });

  it('imports valid openings by email and keeps invalid rows editable until corrected or removed', async () => {
    component.activeAgents = [{
      agentId: 17,
      agentName: 'Rohit Sharma',
      mailId: 'rohit@org.com'
    }];
    component.skills = [{
      skillId: 9,
      skillName: 'React',
      experienceYears: 0,
      experienceMonths: 0,
      createdBy: '',
      updatedBy: ''
    }];

    await component.importExcelFile(await makeExcelFile([
      ['Frontend Engineer', 'React, TypeScript', 2.5, 3, 'ROHIT@ORG.COM'],
      ['', '', '', '', ''],
      ['', '', 0, 0, 'unknown@org.com']
    ]));

    expect(component.importRowsProcessed).toBe(2);
    expect(component.importEmptyRowsSkipped).toBe(1);
    expect(component.importedRowsSuccessfully).toBe(1);
    expect(component.importedRowsInvalid).toBe(1);
    expect(component.importRowNumbers).toEqual([2, 4]);
    expect(component.openings.length).toBe(2);
    expect(component.totalResources).toBe(3);
    expect(component.openingSkills[0]).toEqual([{ skillId: 9 }, { skillName: 'TypeScript' }]);
    expect(component.openings.at(0).get('personResponsibleQuery')?.value).toBe('Rohit Sharma');
    expect(component.hasUnresolvedImportErrors).toBeTrue();
    component.onSave();
    expect(requirementService.createRequirement).not.toHaveBeenCalled();

    component.openings.at(1).patchValue({
      designation: 'QA Engineer',
      yearsOfExperience: 1,
      requiredResourceCount: 1,
      personResponsibleAgentId: 17,
      personResponsibleQuery: 'Rohit Sharma'
    });
    component.openingSkills[1] = [{ skillName: 'Testing' }];
    expect(component.importedRowsInvalid).toBe(0);
    expect(component.hasUnresolvedImportErrors).toBeFalse();
    expect(component.totalResources).toBe(4);

    component.removeOpening(1);
    component.onSave();
    expect(requirementService.createRequirement).toHaveBeenCalled();
  });

  it('creates a downloadable workbook with the opening example and instructions', async () => {
    const blob = new RequirementExcelService().createTemplate();
    const workbook = XLSX.read(await blob.arrayBuffer(), { type: 'array' });
    const openingRows = XLSX.utils.sheet_to_json(workbook.Sheets['Openings'], {
      header: 1,
      raw: false,
      defval: ''
    }) as unknown[][];
    const instructions = XLSX.utils.sheet_to_json(workbook.Sheets['Instructions'], {
      header: 1,
      raw: false,
      defval: ''
    }) as unknown[][];

    expect(workbook.SheetNames).toEqual(['Openings', 'Instructions']);
    expect(openingRows[0]).toEqual([
      'Job Designation',
      'Required Skills',
      'Experience (Years)',
      'No. of Positions',
      'Person Responsible Email'
    ]);
    expect(XLSX.utils.sheet_to_csv(workbook.Sheets['Openings'])).toContain('Java, Spring Boot');
    expect(openingRows[0]).not.toContain('Requirement Code');
    expect(instructions.flat().join(' ')).toContain('Separate multiple skills with commas');
  });

  it('starts a browser download from the template action', async () => {
    const createObjectUrl = spyOn(URL, 'createObjectURL').and.returnValue('blob:requirement-template');
    const revokeObjectUrl = spyOn(URL, 'revokeObjectURL');
    const anchorClick = spyOn(HTMLAnchorElement.prototype, 'click');

    await component.downloadExcelTemplate();
    await new Promise(resolve => window.setTimeout(resolve, 1));

    expect(createObjectUrl).toHaveBeenCalled();
    expect(anchorClick).toHaveBeenCalled();
    expect(revokeObjectUrl).toHaveBeenCalledWith('blob:requirement-template');
  });

  it('rejects a workbook missing required headers without replacing current rows', async () => {
    const originalCount = component.openings.length;

    await component.importExcelFile(await makeExcelFile([], ['Designation']));

    expect(component.importError).toContain('Missing required column header');
    expect(component.openings.length).toBe(originalCount);
  });

  it('allows removing a single invalid imported row', async () => {
    await component.importExcelFile(await makeExcelFile([
      ['Developer', 'Java', 2, 1, 'unknown@org.com']
    ]));

    expect(component.importedRowsInvalid).toBe(1);
    component.removeOpening(0);

    expect(component.openings.length).toBe(0);
    expect(component.hasUnresolvedImportErrors).toBeFalse();
    expect(component.importedRowsRemoved).toBe(1);
  });

  it('asks before replacing manually entered opening rows', async () => {
    component.openings.at(0).patchValue({ designation: 'Existing opening' });
    const file = await makeExcelFile([['New opening', 'Java', 2, 1, 'user@org.com']]);
    const input = {
      files: [file],
      value: 'openings.xlsx'
    } as unknown as HTMLInputElement;

    component.onExcelFileSelected({ target: input } as unknown as Event);

    expect(dialog.open).toHaveBeenCalled();
    expect(component.openings.at(0).get('designation')?.value).toBe('Existing opening');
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

  it('displays requirement openings in the list instead of skills', () => {
    expect(component.getOpeningsDisplay([
      {
        designation: 'React Developer',
        skills: [{ skillName: 'React' }],
        yearsOfExperience: 3,
        requiredResourceCount: 2,
        personResponsibleAgentId: 17
      },
      {
        designation: 'Java Developer',
        skills: [{ skillName: 'Java' }],
        yearsOfExperience: 5,
        requiredResourceCount: 3,
        personResponsibleAgentId: 22
      }
    ])).toBe('React Developer, Java Developer');
    expect(component.getOpeningsDisplay([])).toBe('-');
  });

  it('builds hover information for requirement openings', () => {
    component.activeAgents = [{ agentId: 17, agentName: 'Rohit Sharma' }];

    const tooltip = component.getOpeningsTooltip([{
      designation: 'React Developer',
      skills: [{ skillName: 'React' }, { skillName: 'TypeScript' }],
      yearsOfExperience: 3,
      requiredResourceCount: 2,
      personResponsibleAgentId: 17
    }]);

    expect(tooltip).toContain('React Developer');
    expect(tooltip).toContain('Skills: React, TypeScript');
    expect(tooltip).toContain('Year of Exp: 3');
    expect(tooltip).toContain('Required Resources: 2');
    expect(tooltip).toContain('Person Responsible: Rohit Sharma');
    expect(tooltip.split('\n').length).toBeGreaterThanOrEqual(5);
    expect(component.getOpeningsTooltip([])).toBe('No openings');
  });

  it('formats every opening on separate tooltip lines', () => {
    const tooltip = component.getOpeningsTooltip([
      {
        designation: 'React Developer',
        skills: [{ skillName: 'React' }],
        yearsOfExperience: 3,
        requiredResourceCount: 2,
        personResponsibleAgentId: 17
      },
      {
        designation: 'Java Developer',
        skills: [{ skillName: 'Java' }],
        yearsOfExperience: 5,
        requiredResourceCount: 3,
        personResponsibleAgentId: 22
      }
    ]);

    expect(tooltip).toContain('1. React Developer');
    expect(tooltip).toContain('2. Java Developer');
    expect(tooltip).toContain('\n\n');
  });

  it('includes each opening skills in update payload and excludes parent skills', () => {
    component.editRequirement({
      requirementId: 27,
      requirementCode: 'REQ-27',
      requirementName: 'Engineering hiring',
      skills: [{ skillName: 'Legacy parent skill' }],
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
    });
    component.activeAgents = [{ agentId: 17, agentName: 'Rohit Sharma' }];
    component.openingSkills[0] = [{ skillId: 9 }, { skillName: 'TypeScript' }];

    component.onSave();

    expect(requirementService.updateRequirement).toHaveBeenCalledWith(
      jasmine.objectContaining({
        requirementId: 27,
        openings: [jasmine.objectContaining({
          designation: 'React Developer',
          skills: [{ skillId: 9 }, { skillName: 'TypeScript' }]
        })]
      })
    );
    const submittedRequest = requirementService.updateRequirement.calls.mostRecent().args[0];
    expect(Object.prototype.hasOwnProperty.call(submittedRequest, 'skills')).toBeFalse();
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

  async function makeExcelFile(rows: unknown[][], headers = [
    'Job Designation',
    'Required Skills',
    'Experience (Years)',
    'No. of Positions',
    'Person Responsible Email'
  ]): Promise<File> {
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Openings');
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    return new File([buffer], 'openings.xlsx');
  }
});
