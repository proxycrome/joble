import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SuccessfulScheduleCreationComponent } from './successful-schedule-creation.component';

describe('SuccessfulScheduleCreationComponent', () => {
  let component: SuccessfulScheduleCreationComponent;
  let fixture: ComponentFixture<SuccessfulScheduleCreationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SuccessfulScheduleCreationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SuccessfulScheduleCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
