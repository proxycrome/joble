import { TestBed } from '@angular/core/testing';

import { PersistUserService } from './persist-user.service';

describe('PersistUserService', () => {
  let service: PersistUserService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PersistUserService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
