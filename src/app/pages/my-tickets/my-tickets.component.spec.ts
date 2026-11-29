import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AgentService } from '../../service/agent.service';
import { RitmService } from '../../service/ritm.service';
import { SupportGroupService } from '../../service/support-group.service';
import { VariantService } from '../../service/variant.service';
import { MyTicketsComponent } from './my-tickets.component';

describe('MyTicketsComponent', () => {
  let component: MyTicketsComponent;
  let fixture: ComponentFixture<MyTicketsComponent>;
  let ritmService: jasmine.SpyObj<RitmService>;
  let variantService: jasmine.SpyObj<VariantService>;

  beforeEach(async () => {
    ritmService = jasmine.createSpyObj('RitmService', [
      'getRequestedByMe',
      'getAssignedToMe',
      'getActiveStatuses'
    ]);
    ritmService.getRequestedByMe.and.returnValue(of([
      { ticketNumber: 'T-1', workItem: { code: 'SR' } },
      { ticketNumber: 'T-2', workItem: { code: 'INC' } }
    ]));
    ritmService.getAssignedToMe.and.returnValue(of([]));
    ritmService.getActiveStatuses.and.returnValue(of([]));

    variantService = jasmine.createSpyObj('VariantService', ['getWorkItemList', 'getRitmTemplateDetails']);
    variantService.getWorkItemList.and.returnValue(of([
      { itemId: 1, code: 'INC' },
      { itemId: 2, code: 'SR' }
    ]));
    variantService.getRitmTemplateDetails.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [MyTicketsComponent],
      providers: [
        { provide: RitmService, useValue: ritmService },
        { provide: VariantService, useValue: variantService },
        { provide: SupportGroupService, useValue: jasmine.createSpyObj('SupportGroupService', ['getSupportGroupIdsForAgent']) },
        { provide: AgentService, useValue: jasmine.createSpyObj('AgentService', ['getAgentIdByUserId']) },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) }
      ]
    }).compileComponents();
  });

  it('should create', () => {
    fixture = TestBed.createComponent(MyTicketsComponent);
    component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('selects the first ticket work item after tickets and categories load', () => {
    fixture = TestBed.createComponent(MyTicketsComponent);
    component = fixture.componentInstance;
    const userId = localStorage.getItem('userId');
    const userOrgId = localStorage.getItem('userOrgId');
    localStorage.removeItem('userId');
    localStorage.removeItem('userOrgId');

    try {
      component.ngOnInit();

      expect(component.filterWorkItemCode).toBe('SR');
      expect(component.selectedWorkItemId).toBe(2);
      expect(component.currentList.map(ticket => ticket.ticketNumber)).toEqual(['T-1']);
    } finally {
      if (userId === null) {
        localStorage.removeItem('userId');
      } else {
        localStorage.setItem('userId', userId);
      }
      if (userOrgId === null) {
        localStorage.removeItem('userOrgId');
      } else {
        localStorage.setItem('userOrgId', userOrgId);
      }
    }
  });
});
