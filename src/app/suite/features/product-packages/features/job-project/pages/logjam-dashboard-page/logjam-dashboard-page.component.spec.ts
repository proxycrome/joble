import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogjamDashboardPageComponent } from './logjam-dashboard-page.component';

describe('LogjamDashboardPageComponent', () => {
  let component: LogjamDashboardPageComponent;
  let fixture: ComponentFixture<LogjamDashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LogjamDashboardPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogjamDashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
