import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatPinsComponent } from './chat-pins.component';

describe('ChatPinsComponent', () => {
  let component: ChatPinsComponent;
  let fixture: ComponentFixture<ChatPinsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChatPinsComponent]
    });
    fixture = TestBed.createComponent(ChatPinsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
