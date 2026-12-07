import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatMenuHeaderComponent } from './chat-menu-header.component';

describe('ChatMenuHeaderComponent', () => {
  let component: ChatMenuHeaderComponent;
  let fixture: ComponentFixture<ChatMenuHeaderComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatMenuHeaderComponent]
    });
    fixture = TestBed.createComponent(ChatMenuHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
