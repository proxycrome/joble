import { TestBed } from '@angular/core/testing';

import { TelephonyService } from './telephony.service';

describe('TelephonyService', () => {
  let service: TelephonyService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TelephonyService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
