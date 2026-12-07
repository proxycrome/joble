import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatFeedScheduledMessagesComponent } from './chat-feed-scheduled-messages.component';

describe('ChatFeedScheduledMessagesComponent', () => {
  let component: ChatFeedScheduledMessagesComponent;
  let fixture: ComponentFixture<ChatFeedScheduledMessagesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatFeedScheduledMessagesComponent]
    });
    fixture = TestBed.createComponent(ChatFeedScheduledMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
