import { TestBed } from '@angular/core/testing';

import { PhoneHubService } from './phone-hub.service';

describe('PhoneHubService', () => {
  let service: PhoneHubService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PhoneHubService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
