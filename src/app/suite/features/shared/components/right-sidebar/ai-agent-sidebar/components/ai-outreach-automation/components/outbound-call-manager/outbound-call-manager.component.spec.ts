import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutboundCallManagerComponent } from './outbound-call-manager.component';

describe('OutboundCallManagerComponent', () => {
  let component: OutboundCallManagerComponent;
  let fixture: ComponentFixture<OutboundCallManagerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OutboundCallManagerComponent]
    });
    fixture = TestBed.createComponent(OutboundCallManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
