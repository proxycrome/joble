import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SprintDashboardPageComponent } from './sprint-dashboard-page.component';

describe('SprintDashboardPageComponent', () => {
  let component: SprintDashboardPageComponent;
  let fixture: ComponentFixture<SprintDashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SprintDashboardPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SprintDashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
