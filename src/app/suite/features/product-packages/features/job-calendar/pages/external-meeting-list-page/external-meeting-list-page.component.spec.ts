import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExternalMeetingListPageComponent } from './external-meeting-list-page.component';

describe('ExternalMeetingListPageComponent', () => {
  let component: ExternalMeetingListPageComponent;
  let fixture: ComponentFixture<ExternalMeetingListPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ExternalMeetingListPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExternalMeetingListPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
