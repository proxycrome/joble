import { TestBed } from '@angular/core/testing';

import { AiChatAgentService } from './ai-chat-agent.service';

describe('AiChatAgentService', () => {
  let service: AiChatAgentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AiChatAgentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
