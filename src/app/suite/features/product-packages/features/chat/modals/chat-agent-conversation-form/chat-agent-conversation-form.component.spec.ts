import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatAgentConversationFormComponent } from './chat-agent-conversation-form.component';

describe('ChatAgentConversationFormComponent', () => {
  let component: ChatAgentConversationFormComponent;
  let fixture: ComponentFixture<ChatAgentConversationFormComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChatAgentConversationFormComponent]
    });
    fixture = TestBed.createComponent(ChatAgentConversationFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
