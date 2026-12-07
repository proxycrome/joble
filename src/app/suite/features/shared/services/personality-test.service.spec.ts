/* tslint:disable:no-unused-variable */

import { TestBed, async, inject } from '@angular/core/testing';
import { PersonalityTestService } from './personality-test.service';

describe('Service: PersonalityTest', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PersonalityTestService]
    });
  });

  it('should ...', inject([PersonalityTestService], (service: PersonalityTestService) => {
    expect(service).toBeTruthy();
  }));
});
