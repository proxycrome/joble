import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TriggerCalendarComponent } from './trigger-calendar.component';

describe('TriggerCalendarComponent', () => {
  let component: TriggerCalendarComponent;
  let fixture: ComponentFixture<TriggerCalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TriggerCalendarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TriggerCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
