import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatItemActivityComponent } from './chat-item-activity.component';

describe('ChatItemActivityComponent', () => {
  let component: ChatItemActivityComponent;
  let fixture: ComponentFixture<ChatItemActivityComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatItemActivityComponent]
    });
    fixture = TestBed.createComponent(ChatItemActivityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
