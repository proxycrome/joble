import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobProjectComponent } from './job-project.component';

describe('JobProjectComponent', () => {
  let component: JobProjectComponent;
  let fixture: ComponentFixture<JobProjectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ JobProjectComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobProjectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
