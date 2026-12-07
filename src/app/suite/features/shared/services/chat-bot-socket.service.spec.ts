import { TestBed } from '@angular/core/testing';

import { ChatBotSocketService } from './chat-bot-socket.service';

describe('ChatBotSocketServiceService', () => {
  let service: ChatBotSocketService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChatBotSocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
