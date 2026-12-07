import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExternalCalendarComponent } from './external-calendar.component';

describe('ExternalCalendarComponent', () => {
  let component: ExternalCalendarComponent;
  let fixture: ComponentFixture<ExternalCalendarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExternalCalendarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExternalCalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
