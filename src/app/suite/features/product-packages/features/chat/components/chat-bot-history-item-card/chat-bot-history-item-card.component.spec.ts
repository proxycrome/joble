import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatBotHistoryItemCardComponent } from './chat-bot-history-item-card.component';

describe('ChatBotHistoryItemCardComponent', () => {
  let component: ChatBotHistoryItemCardComponent;
  let fixture: ComponentFixture<ChatBotHistoryItemCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatBotHistoryItemCardComponent]
    });
    fixture = TestBed.createComponent(ChatBotHistoryItemCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
