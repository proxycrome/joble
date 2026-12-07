import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateContactMenuComponent } from './create-contact-menu.component';

describe('CreateContactMenuComponent', () => {
  let component: CreateContactMenuComponent;
  let fixture: ComponentFixture<CreateContactMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CreateContactMenuComponent]
    });
    fixture = TestBed.createComponent(CreateContactMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
