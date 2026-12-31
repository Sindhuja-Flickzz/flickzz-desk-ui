import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SystemAuditComponent } from './system-audit.component';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AuditService } from './audit.service';
import { Audit } from './audit.model';
import { MatNativeDateModule } from '@angular/material/core';

describe('SystemAuditComponent', () => {
  let component: SystemAuditComponent;
  let fixture: ComponentFixture<SystemAuditComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SystemAuditComponent, NoopAnimationsModule, MatNativeDateModule],
      providers: [provideHttpClient(), provideHttpClientTesting(), AuditService]
    }).compileComponents();

    fixture = TestBed.createComponent(SystemAuditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should open the audit drawer when an audit is selected', () => {
    const audit: Audit = { auditId: 'AUDIT-42', action: 'UPDATE', status: 'SUCCESS' };
    component.selectAudit(audit);

    expect(component.drawerOpen()).toBeTrue();
    expect(component.selectedAudit()).toBe(audit);
  });
});
