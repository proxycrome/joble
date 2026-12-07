import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiChatInputComponent } from './ai-chat-input.component';

describe('AiChatInputComponent', () => {
  let component: AiChatInputComponent;
  let fixture: ComponentFixture<AiChatInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AiChatInputComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AiChatInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
