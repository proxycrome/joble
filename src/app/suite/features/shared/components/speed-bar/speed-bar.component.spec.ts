import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpeedBarComponent } from './speed-bar.component';

describe('SpeedBarComponent', () => {
  let component: SpeedBarComponent;
  let fixture: ComponentFixture<SpeedBarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SpeedBarComponent]
    });
    fixture = TestBed.createComponent(SpeedBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
