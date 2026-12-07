import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BotChatMessageComponent } from './bot-chat-message.component';

describe('BotChatMessageComponent', () => {
  let component: BotChatMessageComponent;
  let fixture: ComponentFixture<BotChatMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BotChatMessageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BotChatMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
