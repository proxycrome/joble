import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatFeedCirclesComponent } from './chat-feed-circles.component';

describe('ChatFeedCirclesComponent', () => {
  let component: ChatFeedCirclesComponent;
  let fixture: ComponentFixture<ChatFeedCirclesComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatFeedCirclesComponent]
    });
    fixture = TestBed.createComponent(ChatFeedCirclesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
