import { TestBed } from '@angular/core/testing';

import { CompareProductivityService } from './compare-productivity.service';

describe('CompareProductivityService', () => {
  let service: CompareProductivityService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CompareProductivityService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
