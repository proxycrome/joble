import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalendarPickerSingleComponent } from './calendar-picker-single.component';

describe('CalendarPickerSingleComponent', () => {
  let component: CalendarPickerSingleComponent;
  let fixture: ComponentFixture<CalendarPickerSingleComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CalendarPickerSingleComponent]
    });
    fixture = TestBed.createComponent(CalendarPickerSingleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
