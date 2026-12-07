import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallTimerComponent } from './call-timer.component';

describe('CallTimerComponent', () => {
  let component: CallTimerComponent;
  let fixture: ComponentFixture<CallTimerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CallTimerComponent]
    });
    fixture = TestBed.createComponent(CallTimerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
