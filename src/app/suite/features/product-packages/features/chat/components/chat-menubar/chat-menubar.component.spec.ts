import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatMenubarComponent } from './chat-menubar.component';

describe('ChatMenubarComponent', () => {
  let component: ChatMenubarComponent;
  let fixture: ComponentFixture<ChatMenubarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatMenubarComponent]
    });
    fixture = TestBed.createComponent(ChatMenubarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
