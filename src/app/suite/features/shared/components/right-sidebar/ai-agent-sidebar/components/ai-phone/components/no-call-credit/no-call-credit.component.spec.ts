import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoCallCreditComponent } from './no-call-credit.component';

describe('NoCallCreditComponent', () => {
  let component: NoCallCreditComponent;
  let fixture: ComponentFixture<NoCallCreditComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NoCallCreditComponent]
    });
    fixture = TestBed.createComponent(NoCallCreditComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
