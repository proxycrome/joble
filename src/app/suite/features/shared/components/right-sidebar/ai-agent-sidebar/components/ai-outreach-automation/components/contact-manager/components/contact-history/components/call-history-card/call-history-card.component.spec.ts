import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallHistoryCardComponent } from './call-history-card.component';

describe('CallHistoryCardComponent', () => {
  let component: CallHistoryCardComponent;
  let fixture: ComponentFixture<CallHistoryCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CallHistoryCardComponent]
    });
    fixture = TestBed.createComponent(CallHistoryCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
