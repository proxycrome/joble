import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintReportPageComponent } from './sprint-report-page.component';

describe('SprintReportPageComponent', () => {
  let component: SprintReportPageComponent;
  let fixture: ComponentFixture<SprintReportPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SprintReportPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SprintReportPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
