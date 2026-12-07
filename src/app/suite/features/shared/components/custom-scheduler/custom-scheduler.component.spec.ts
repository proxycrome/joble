import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomSchedulerComponent } from './custom-scheduler.component';

describe('CustomSchedulerComponent', () => {
  let component: CustomSchedulerComponent;
  let fixture: ComponentFixture<CustomSchedulerComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CustomSchedulerComponent]
    });
    fixture = TestBed.createComponent(CustomSchedulerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
