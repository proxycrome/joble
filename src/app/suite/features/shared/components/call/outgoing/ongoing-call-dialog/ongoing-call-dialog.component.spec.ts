import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OngoingCallDialogComponent } from './ongoing-call-dialog.component';

describe('OutgoingCallDialogComponent', () => {
  let component: OngoingCallDialogComponent;
  let fixture: ComponentFixture<OngoingCallDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OngoingCallDialogComponent],
    });
    fixture = TestBed.createComponent(OngoingCallDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
