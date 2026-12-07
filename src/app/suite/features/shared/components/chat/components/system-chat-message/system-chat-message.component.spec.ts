import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SystemChatMessageComponent } from './system-chat-message.component';

describe('SystemChatMessageComponent', () => {
  let component: SystemChatMessageComponent;
  let fixture: ComponentFixture<SystemChatMessageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SystemChatMessageComponent]
    });
    fixture = TestBed.createComponent(SystemChatMessageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
