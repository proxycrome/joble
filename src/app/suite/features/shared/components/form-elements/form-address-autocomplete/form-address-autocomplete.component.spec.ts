import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormAddressAutocompleteComponent } from './form-address-autocomplete.component';

describe('FormAddressAutocompleteComponent', () => {
  let component: FormAddressAutocompleteComponent;
  let fixture: ComponentFixture<FormAddressAutocompleteComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormAddressAutocompleteComponent]
    });
    fixture = TestBed.createComponent(FormAddressAutocompleteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
