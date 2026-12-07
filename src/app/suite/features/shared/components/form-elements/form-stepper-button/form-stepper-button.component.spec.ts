import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormStepperButtonComponent } from './form-stepper-button.component';

describe('FormStepperButtonComponent', () => {
  let component: FormStepperButtonComponent;
  let fixture: ComponentFixture<FormStepperButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormStepperButtonComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormStepperButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
