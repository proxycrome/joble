import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteExternalButtonComponent } from './invite-external-button.component';

describe('InviteExternalButtonComponent', () => {
  let component: InviteExternalButtonComponent;
  let fixture: ComponentFixture<InviteExternalButtonComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [InviteExternalButtonComponent]
    });
    fixture = TestBed.createComponent(InviteExternalButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
