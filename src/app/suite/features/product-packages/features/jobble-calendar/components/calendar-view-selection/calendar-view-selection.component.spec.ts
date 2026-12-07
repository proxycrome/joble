import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalenderViewSelectionComponent } from './calendar-view-selection.component';

describe('CalenderViewSelectionComponent', () => {
  let component: CalenderViewSelectionComponent;
  let fixture: ComponentFixture<CalenderViewSelectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CalenderViewSelectionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CalenderViewSelectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
