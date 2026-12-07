import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatItemBotComponent } from './chat-item-bot.component';

describe('ChatItemBotComponent', () => {
  let component: ChatItemBotComponent;
  let fixture: ComponentFixture<ChatItemBotComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatItemBotComponent]
    });
    fixture = TestBed.createComponent(ChatItemBotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
