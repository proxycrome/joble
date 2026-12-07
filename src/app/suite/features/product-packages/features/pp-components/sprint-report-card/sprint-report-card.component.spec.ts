import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintReportCardComponent } from './sprint-report-card.component';

describe('SprintReportCardComponent', () => {
  let component: SprintReportCardComponent;
  let fixture: ComponentFixture<SprintReportCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SprintReportCardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SprintReportCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
