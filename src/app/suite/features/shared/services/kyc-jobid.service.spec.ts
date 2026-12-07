import { TestBed } from '@angular/core/testing';

import { KycJobidService } from './kyc-jobid.service';

describe('KycJobidService', () => {
  let service: KycJobidService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(KycJobidService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
