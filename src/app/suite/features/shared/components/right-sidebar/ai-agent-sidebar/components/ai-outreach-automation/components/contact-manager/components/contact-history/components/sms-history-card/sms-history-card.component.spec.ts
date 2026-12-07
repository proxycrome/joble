import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmsHistoryCardComponent } from './sms-history-card.component';

describe('SmsHistoryCardComponent', () => {
  let component: SmsHistoryCardComponent;
  let fixture: ComponentFixture<SmsHistoryCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SmsHistoryCardComponent]
    });
    fixture = TestBed.createComponent(SmsHistoryCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
