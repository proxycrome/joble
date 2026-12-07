import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SetProjectRateComponent } from './set-project-rate.component';

describe('SetProjectRateComponent', () => {
  let component: SetProjectRateComponent;
  let fixture: ComponentFixture<SetProjectRateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SetProjectRateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SetProjectRateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
