import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatTopMenubarComponent } from './chat-top-menubar.component';

describe('ChatTopMenubarComponent', () => {
  let component: ChatTopMenubarComponent;
  let fixture: ComponentFixture<ChatTopMenubarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatTopMenubarComponent]
    });
    fixture = TestBed.createComponent(ChatTopMenubarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
