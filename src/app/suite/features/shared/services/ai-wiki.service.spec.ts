import { TestBed } from '@angular/core/testing';

import { AiWikiService } from './ai-wiki.service';

describe('AiWikiService', () => {
  let service: AiWikiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AiWikiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
