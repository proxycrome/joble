import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormAmountInputComponent } from './form-amount-input.component';

describe('FormAmountInputComponent', () => {
  let component: FormAmountInputComponent;
  let fixture: ComponentFixture<FormAmountInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormAmountInputComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormAmountInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
