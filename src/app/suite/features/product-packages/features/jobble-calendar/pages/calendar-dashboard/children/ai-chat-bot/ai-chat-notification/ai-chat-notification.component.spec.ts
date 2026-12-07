import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiChatNotificationComponent } from './ai-chat-notification.component';

describe('AiChatNotificationComponent', () => {
  let component: AiChatNotificationComponent;
  let fixture: ComponentFixture<AiChatNotificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AiChatNotificationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AiChatNotificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
