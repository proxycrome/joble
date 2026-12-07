import { TestBed } from '@angular/core/testing';

import { PhoneHubSessionService } from './phone-hub-session.service';

describe('PhoneHubSessionService', () => {
  let service: PhoneHubSessionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PhoneHubSessionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
