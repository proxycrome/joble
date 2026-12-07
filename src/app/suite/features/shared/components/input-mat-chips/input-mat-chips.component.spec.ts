import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputMatChipsComponent } from './input-mat-chips.component';

describe('InputMatChipsComponent', () => {
  let component: InputMatChipsComponent;
  let fixture: ComponentFixture<InputMatChipsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InputMatChipsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InputMatChipsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
