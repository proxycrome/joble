import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiVoiceChatComponent } from './ai-voice-chat.component';

describe('AiVoiceChatComponent', () => {
  let component: AiVoiceChatComponent;
  let fixture: ComponentFixture<AiVoiceChatComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AiVoiceChatComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AiVoiceChatComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
