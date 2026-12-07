import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatMainLayoutComponent } from './chat-main-layout.component';

describe('ChatMainLayoutComponent', () => {
  let component: ChatMainLayoutComponent;
  let fixture: ComponentFixture<ChatMainLayoutComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatMainLayoutComponent]
    });
    fixture = TestBed.createComponent(ChatMainLayoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
