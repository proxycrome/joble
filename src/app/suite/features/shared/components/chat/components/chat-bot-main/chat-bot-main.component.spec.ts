import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatBotMainComponent } from './chat-bot-main.component';

describe('ChatBotMainComponent', () => {
  let component: ChatBotMainComponent;
  let fixture: ComponentFixture<ChatBotMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChatBotMainComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatBotMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
