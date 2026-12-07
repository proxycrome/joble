import { TestBed } from '@angular/core/testing';

import { AiScheduleMessageService } from './ai-schedule-message.service';

describe('AiScheduleMessageService', () => {
  let service: AiScheduleMessageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AiScheduleMessageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
