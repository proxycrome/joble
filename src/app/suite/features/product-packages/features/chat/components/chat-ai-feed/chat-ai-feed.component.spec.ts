import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatAiFeedComponent } from './chat-ai-feed.component';

describe('ChatAiFeedComponent', () => {
  let component: ChatAiFeedComponent;
  let fixture: ComponentFixture<ChatAiFeedComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ChatAiFeedComponent]
    });
    fixture = TestBed.createComponent(ChatAiFeedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
