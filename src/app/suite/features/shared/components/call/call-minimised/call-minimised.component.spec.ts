import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallMinimisedComponent } from './call-minimised.component';

describe('CallMinimisedComponent', () => {
  let component: CallMinimisedComponent;
  let fixture: ComponentFixture<CallMinimisedComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CallMinimisedComponent]
    });
    fixture = TestBed.createComponent(CallMinimisedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
