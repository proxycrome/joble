import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatFeedDirectMessagesComponent } from './chat-feed-direct-messages.component';

describe('ChatFeedDirectMessagesComponent', () => {
  let component: ChatFeedDirectMessagesComponent;
  let fixture: ComponentFixture<ChatFeedDirectMessagesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatFeedDirectMessagesComponent]
    });
    fixture = TestBed.createComponent(ChatFeedDirectMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
