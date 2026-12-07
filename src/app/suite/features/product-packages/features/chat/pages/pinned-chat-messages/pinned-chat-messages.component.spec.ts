import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PinnedChatMessagesComponent } from './pinned-chat-messages.component';

describe('PinnedChatMessagesComponent', () => {
  let component: PinnedChatMessagesComponent;
  let fixture: ComponentFixture<PinnedChatMessagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PinnedChatMessagesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PinnedChatMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
