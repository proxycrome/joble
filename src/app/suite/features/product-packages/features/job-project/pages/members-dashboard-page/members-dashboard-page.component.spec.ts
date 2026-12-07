import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MembersDashboardPageComponent } from './members-dashboard-page.component';

describe('MembersDashboardPageComponent', () => {
  let component: MembersDashboardPageComponent;
  let fixture: ComponentFixture<MembersDashboardPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MembersDashboardPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MembersDashboardPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
