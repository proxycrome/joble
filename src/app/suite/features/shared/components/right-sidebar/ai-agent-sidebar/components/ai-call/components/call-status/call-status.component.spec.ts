import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallStatusComponent } from './call-status.component';

describe('CallStatusComponent', () => {
  let component: CallStatusComponent;
  let fixture: ComponentFixture<CallStatusComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CallStatusComponent]
    });
    fixture = TestBed.createComponent(CallStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
