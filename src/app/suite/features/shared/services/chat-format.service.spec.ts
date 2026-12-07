import { TestBed } from '@angular/core/testing';

import { ChatFormatService } from './chat-format.service';

describe('ChatFormatService', () => {
  let service: ChatFormatService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChatFormatService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
