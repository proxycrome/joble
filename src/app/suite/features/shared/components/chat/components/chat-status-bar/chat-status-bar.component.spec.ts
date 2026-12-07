import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatStatusBarComponent } from './chat-status-bar.component';

describe('ChatStatusBarComponent', () => {
  let component: ChatStatusBarComponent;
  let fixture: ComponentFixture<ChatStatusBarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatStatusBarComponent]
    });
    fixture = TestBed.createComponent(ChatStatusBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
