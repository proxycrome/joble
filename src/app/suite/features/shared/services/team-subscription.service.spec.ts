import { TestBed } from '@angular/core/testing';

import { TeamSubscriptionService } from './team-subscription.service';

describe('TeamSubscriptionService', () => {
  let service: TeamSubscriptionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TeamSubscriptionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
