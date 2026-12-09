import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { BusinessOfferingService } from '../../service/business-offering.service';
import { ServicesModule } from './services.module';
import { ServicesComponent } from './services.component';

describe('ServicesComponent', () => {
  let component: ServicesComponent;
  let fixture: ComponentFixture<ServicesComponent>;
  let businessOfferingService: jasmine.SpyObj<BusinessOfferingService>;

  beforeEach(() => {
    businessOfferingService = jasmine.createSpyObj<BusinessOfferingService>(
      'BusinessOfferingService',
      ['getAllServices', 'createBusinessService', 'deleteBusinessService']
    );
    businessOfferingService.getAllServices.and.returnValue(of([]));
    businessOfferingService.createBusinessService.and.returnValue(of({}));
    businessOfferingService.deleteBusinessService.and.returnValue(of({}));

    TestBed.configureTestingModule({
      imports: [ServicesModule],
      providers: [
        { provide: BusinessOfferingService, useValue: businessOfferingService },
        { provide: MatDialog, useValue: { open: jasmine.createSpy('open') } }
      ]
    });

    fixture = TestBed.createComponent(ServicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('creates a trimmed service and rejects empty or duplicate names', () => {
    component.serviceForm.setValue({ serviceName: '  Email Support  ' });
    component.addService();

    expect(component.pendingServices).toEqual([{ name: 'Email Support' }]);

    component.serviceForm.setValue({ serviceName: 'email support' });
    component.addService();
    expect(component.formError.serviceName).toBe('Service already exists');

    component.serviceForm.setValue({ serviceName: '   ' });
    component.addService();
    expect(component.formError.serviceName).toBe('Service name is required');
  });

  it('filters pending services and removes an entry', () => {
    component.pendingServices = [{ name: 'Email Support' }, { name: 'Hardware' }];
    component.pendingSearch = 'email';

    expect(component.filteredPendingServices).toEqual([{ name: 'Email Support' }]);

    component.removePendingService(component.pendingServices[0]);
    expect(component.pendingServices).toEqual([{ name: 'Hardware' }]);
  });

  it('submits all service names using the create payload shape', () => {
    localStorage.setItem('userOrgId', '10');
    localStorage.setItem('userId', '25');
    localStorage.setItem('userRole', 'Admin');
    component.pendingServices = [{ name: 'IT Support' }, { name: 'Facilities' }];

    component.onSave();

    expect(businessOfferingService.createBusinessService).toHaveBeenCalledWith({
      serviceName: ['IT Support', 'Facilities'],
      companyId: 10,
      isActive: true,
      createdBy: 25,
      isCreatedByAdmin: true
    });
  });
});
