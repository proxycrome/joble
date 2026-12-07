import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelogAllProjectComponent } from './timelog-all-project.component';

describe('TimelogAllProjectComponent', () => {
  let component: TimelogAllProjectComponent;
  let fixture: ComponentFixture<TimelogAllProjectComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TimelogAllProjectComponent]
    });
    fixture = TestBed.createComponent(TimelogAllProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
