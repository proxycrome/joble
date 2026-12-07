import { TestBed } from '@angular/core/testing';

import { AiSchedulerSocketService } from './ai-scheduler-socket.service';

describe('AiSchedulerSocketService', () => {
  let service: AiSchedulerSocketService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AiSchedulerSocketService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
