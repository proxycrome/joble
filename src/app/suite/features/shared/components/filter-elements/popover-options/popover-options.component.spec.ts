import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopoverOptionsComponent } from './popover-options.component';

describe('PopoverOptionsComponent', () => {
  let component: PopoverOptionsComponent;
  let fixture: ComponentFixture<PopoverOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopoverOptionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopoverOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
