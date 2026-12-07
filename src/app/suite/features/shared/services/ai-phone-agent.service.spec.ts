import { TestBed } from '@angular/core/testing';

import { AiPhoneAgentService } from './ai-phone-agent.service';

describe('AiPhoneAgentService', () => {
  let service: AiPhoneAgentService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AiPhoneAgentService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
