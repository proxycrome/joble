import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutgoingCallComponent } from './outgoing-call.component';

describe('OutgoingCallComponent', () => {
  let component: OutgoingCallComponent;
  let fixture: ComponentFixture<OutgoingCallComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [OutgoingCallComponent]
    });
    fixture = TestBed.createComponent(OutgoingCallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
