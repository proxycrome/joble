import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyDashboardEmptyComponent } from './company-dashboard-empty.component';

describe('CompanyDashboardEmptyComponent', () => {
  let component: CompanyDashboardEmptyComponent;
  let fixture: ComponentFixture<CompanyDashboardEmptyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyDashboardEmptyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyDashboardEmptyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
