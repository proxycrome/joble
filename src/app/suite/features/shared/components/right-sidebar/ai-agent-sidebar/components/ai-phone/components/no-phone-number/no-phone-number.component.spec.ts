import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NoPhoneNumberComponent } from './no-phone-number.component';

describe('NoPhoneNumberComponent', () => {
  let component: NoPhoneNumberComponent;
  let fixture: ComponentFixture<NoPhoneNumberComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NoPhoneNumberComponent]
    });
    fixture = TestBed.createComponent(NoPhoneNumberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
