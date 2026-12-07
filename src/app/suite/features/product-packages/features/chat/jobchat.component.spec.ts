import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobchatComponent } from './jobchat.component';

describe('JobchatComponent', () => {
  let component: JobchatComponent;
  let fixture: ComponentFixture<JobchatComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [JobchatComponent]
    });
    fixture = TestBed.createComponent(JobchatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
