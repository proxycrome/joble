import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatFeedEmptyComponent } from './chat-feed-empty.component';

describe('ChatFeedEmptyComponent', () => {
  let component: ChatFeedEmptyComponent;
  let fixture: ComponentFixture<ChatFeedEmptyComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatFeedEmptyComponent]
    });
    fixture = TestBed.createComponent(ChatFeedEmptyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
