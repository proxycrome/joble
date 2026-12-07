import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceOtpComponent } from './workspace-otp.component';

describe('WorkspaceOtpComponent', () => {
  let component: WorkspaceOtpComponent;
  let fixture: ComponentFixture<WorkspaceOtpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WorkspaceOtpComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkspaceOtpComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
