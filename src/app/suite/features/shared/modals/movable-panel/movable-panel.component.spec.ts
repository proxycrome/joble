import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MovablePanelComponent } from './movable-panel.component';

describe('MovablePanelComponent', () => {
  let component: MovablePanelComponent;
  let fixture: ComponentFixture<MovablePanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MovablePanelComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MovablePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
