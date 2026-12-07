import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatPinMessageComponent } from './chat-pin-message.component';

describe('ChatPinMessageComponent', () => {
  let component: ChatPinMessageComponent;
  let fixture: ComponentFixture<ChatPinMessageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChatPinMessageComponent]
    });
    fixture = TestBed.createComponent(ChatPinMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
