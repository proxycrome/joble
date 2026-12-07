import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallFrameComponent } from './call-frame.component';

describe('CallFrameComponent', () => {
  let component: CallFrameComponent;
  let fixture: ComponentFixture<CallFrameComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CallFrameComponent]
    });
    fixture = TestBed.createComponent(CallFrameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
