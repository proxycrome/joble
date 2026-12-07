import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomFrequencyComponent } from './custom-frequency.component';

describe('CustomFrequencyComponent', () => {
  let component: CustomFrequencyComponent;
  let fixture: ComponentFixture<CustomFrequencyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomFrequencyComponent]
    });
    fixture = TestBed.createComponent(CustomFrequencyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
