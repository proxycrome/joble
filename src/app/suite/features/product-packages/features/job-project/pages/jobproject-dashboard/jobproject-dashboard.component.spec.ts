import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobprojectDashboardComponent } from './jobproject-dashboard.component';

describe('JobprojectDashboardComponent', () => {
  let component: JobprojectDashboardComponent;
  let fixture: ComponentFixture<JobprojectDashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobprojectDashboardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobprojectDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
