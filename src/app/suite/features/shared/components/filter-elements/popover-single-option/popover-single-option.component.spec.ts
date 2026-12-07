import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopoverSingleOptionComponent } from './popover-single-option.component';

describe('PopoverSingleOptionComponent', () => {
  let component: PopoverSingleOptionComponent;
  let fixture: ComponentFixture<PopoverSingleOptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopoverSingleOptionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopoverSingleOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
