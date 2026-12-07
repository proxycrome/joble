import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContactSmsComponent } from './contact-sms.component';

describe('ContactSmsComponent', () => {
  let component: ContactSmsComponent;
  let fixture: ComponentFixture<ContactSmsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ContactSmsComponent]
    });
    fixture = TestBed.createComponent(ContactSmsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
