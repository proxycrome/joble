import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomTimeEstimateComponent } from './custom-time-estimate.component';

describe('CustomTimeEstimateComponent', () => {
  let component: CustomTimeEstimateComponent;
  let fixture: ComponentFixture<CustomTimeEstimateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CustomTimeEstimateComponent]
    });
    fixture = TestBed.createComponent(CustomTimeEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
