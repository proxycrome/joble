import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallActivityCardComponent } from './call-activity-card.component';

describe('CallActivityCardComponent', () => {
  let component: CallActivityCardComponent;
  let fixture: ComponentFixture<CallActivityCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CallActivityCardComponent]
    });
    fixture = TestBed.createComponent(CallActivityCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
