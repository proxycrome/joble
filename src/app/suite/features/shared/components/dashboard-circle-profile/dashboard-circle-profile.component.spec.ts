import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardCircleProfileComponent } from './dashboard-circle-profile.component';

describe('DashboardCircleProfileComponent', () => {
  let component: DashboardCircleProfileComponent;
  let fixture: ComponentFixture<DashboardCircleProfileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DashboardCircleProfileComponent]
    });
    fixture = TestBed.createComponent(DashboardCircleProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
