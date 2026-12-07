import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BotChatCommandComponent } from './bot-chat-command.component';

describe('BotChatCommandComponent', () => {
  let component: BotChatCommandComponent;
  let fixture: ComponentFixture<BotChatCommandComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BotChatCommandComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BotChatCommandComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
