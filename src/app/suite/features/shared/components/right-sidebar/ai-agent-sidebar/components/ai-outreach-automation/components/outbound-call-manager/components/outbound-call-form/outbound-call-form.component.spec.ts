import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutboundCallFormComponent } from './outbound-call-form.component';

describe('OutboundCallFormComponent', () => {
  let component: OutboundCallFormComponent;
  let fixture: ComponentFixture<OutboundCallFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OutboundCallFormComponent]
    });
    fixture = TestBed.createComponent(OutboundCallFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
