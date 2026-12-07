import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopoverMultiSwitchesComponent } from './popover-multi-switches.component';

describe('PopoverMultiSwitchesComponent', () => {
  let component: PopoverMultiSwitchesComponent;
  let fixture: ComponentFixture<PopoverMultiSwitchesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopoverMultiSwitchesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopoverMultiSwitchesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
