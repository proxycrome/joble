import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectDashboardEmptyComponent } from './project-dashboard-empty.component';

describe('ProjectDashboardEmptyComponent', () => {
  let component: ProjectDashboardEmptyComponent;
  let fixture: ComponentFixture<ProjectDashboardEmptyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProjectDashboardEmptyComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectDashboardEmptyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
