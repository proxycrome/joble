import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimelogProjectSingleComponent } from './timelog-project-single.component';

describe('TimelogProjectSingleComponent', () => {
  let component: TimelogProjectSingleComponent;
  let fixture: ComponentFixture<TimelogProjectSingleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TimelogProjectSingleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TimelogProjectSingleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
