import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatMenuMoreComponent } from './chat-menu-more.component';

describe('ChatMenuMoreComponent', () => {
  let component: ChatMenuMoreComponent;
  let fixture: ComponentFixture<ChatMenuMoreComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatMenuMoreComponent]
    });
    fixture = TestBed.createComponent(ChatMenuMoreComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
