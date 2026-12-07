import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatItemAiWikiComponent } from './chat-item-ai-wiki.component';

describe('ChatItemAiWikiComponent', () => {
  let component: ChatItemAiWikiComponent;
  let fixture: ComponentFixture<ChatItemAiWikiComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatItemAiWikiComponent]
    });
    fixture = TestBed.createComponent(ChatItemAiWikiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
