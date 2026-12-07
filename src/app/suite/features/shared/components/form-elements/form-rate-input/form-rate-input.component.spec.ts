import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormRateInputComponent } from './form-rate-input.component';

describe('FormRateInputComponent', () => {
  let component: FormRateInputComponent;
  let fixture: ComponentFixture<FormRateInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FormRateInputComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormRateInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
