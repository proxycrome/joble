import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatDocumentCardComponent } from './chat-document-card.component';

describe('ChatDocumentCardComponent', () => {
  let component: ChatDocumentCardComponent;
  let fixture: ComponentFixture<ChatDocumentCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatDocumentCardComponent]
    });
    fixture = TestBed.createComponent(ChatDocumentCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
