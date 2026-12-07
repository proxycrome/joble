import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnGoingCallComponent } from './on-going-call.component';

describe('OnGoingCallComponent', () => {
  let component: OnGoingCallComponent;
  let fixture: ComponentFixture<OnGoingCallComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OnGoingCallComponent]
    });
    fixture = TestBed.createComponent(OnGoingCallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
