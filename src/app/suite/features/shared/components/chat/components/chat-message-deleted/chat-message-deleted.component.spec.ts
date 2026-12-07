import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatMessageDeletedComponent } from './chat-message-deleted.component';

describe('ChatMessageDeletedComponent', () => {
  let component: ChatMessageDeletedComponent;
  let fixture: ComponentFixture<ChatMessageDeletedComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChatMessageDeletedComponent]
    });
    fixture = TestBed.createComponent(ChatMessageDeletedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
