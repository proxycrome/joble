import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OutboundCallCardComponent } from './outbound-call-card.component';

describe('OutboundCallCardComponent', () => {
  let component: OutboundCallCardComponent;
  let fixture: ComponentFixture<OutboundCallCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [OutboundCallCardComponent]
    });
    fixture = TestBed.createComponent(OutboundCallCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
