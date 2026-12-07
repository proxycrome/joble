import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectReportCardComponent } from './project-report-card.component';

describe('ProjectReportCardComponent', () => {
  let component: ProjectReportCardComponent;
  let fixture: ComponentFixture<ProjectReportCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProjectReportCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProjectReportCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
