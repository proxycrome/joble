import { TestBed } from '@angular/core/testing';

import { ScheduleMessageService } from './schedule-message.service';

describe('ScheduleMessageService', () => {
  let service: ScheduleMessageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ScheduleMessageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
