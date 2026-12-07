import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserChatProfileComponent } from './user-chat-profile.component';

describe('UserChatProfileComponent', () => {
  let component: UserChatProfileComponent;
  let fixture: ComponentFixture<UserChatProfileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UserChatProfileComponent]
    });
    fixture = TestBed.createComponent(UserChatProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
