import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatBotHistorySearchComponent } from './chat-bot-history-search.component';

describe('ChatBotHistorySearchComponent', () => {
  let component: ChatBotHistorySearchComponent;
  let fixture: ComponentFixture<ChatBotHistorySearchComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChatBotHistorySearchComponent]
    });
    fixture = TestBed.createComponent(ChatBotHistorySearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
