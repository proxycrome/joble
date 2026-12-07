import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareMeetingComponent } from './share-meeting.component';

describe('ShareMeetingComponent', () => {
  let component: ShareMeetingComponent;
  let fixture: ComponentFixture<ShareMeetingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShareMeetingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShareMeetingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
