import { TestBed } from '@angular/core/testing';

import { ShareViaSocialMediaService } from './share-via-social-media.service';

describe('ServiceViaSocialMediaService', () => {
  let service: ShareViaSocialMediaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ShareViaSocialMediaService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
