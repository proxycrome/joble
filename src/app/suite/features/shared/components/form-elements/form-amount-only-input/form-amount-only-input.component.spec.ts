import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormAmountOnlyInputComponent } from './form-amount-only-input.component';

describe('FormAmountOnlyInputComponent', () => {
  let component: FormAmountOnlyInputComponent;
  let fixture: ComponentFixture<FormAmountOnlyInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormAmountOnlyInputComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormAmountOnlyInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
