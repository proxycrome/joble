import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatDocumentMessageComponent } from './chat-document-message.component';

describe('ChatDocumentMessageComponent', () => {
  let component: ChatDocumentMessageComponent;
  let fixture: ComponentFixture<ChatDocumentMessageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatDocumentMessageComponent]
    });
    fixture = TestBed.createComponent(ChatDocumentMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
