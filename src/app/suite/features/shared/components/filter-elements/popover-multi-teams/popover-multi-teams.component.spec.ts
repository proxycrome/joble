import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PopoverMultiTeamsComponent } from './popover-multi-teams.component';

describe('PopoverMultiTeamsComponent', () => {
  let component: PopoverMultiTeamsComponent;
  let fixture: ComponentFixture<PopoverMultiTeamsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PopoverMultiTeamsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PopoverMultiTeamsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
