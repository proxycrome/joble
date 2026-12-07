import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputMatDropdownComponent } from './input-mat-dropdown.component';

describe('InputMatDropdownComponent', () => {
  let component: InputMatDropdownComponent;
  let fixture: ComponentFixture<InputMatDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InputMatDropdownComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InputMatDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
