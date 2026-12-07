import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompanyDashboardPageComponent } from './company-dashboard-page.component';

describe('CompanyDashboardPageComponent', () => {
  let component: CompanyDashboardPageComponent;
  let fixture: ComponentFixture<CompanyDashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CompanyDashboardPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompanyDashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
