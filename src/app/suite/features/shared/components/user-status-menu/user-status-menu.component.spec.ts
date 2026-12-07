import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserStatusMenuComponent } from './user-status-menu.component';

describe('UserStatusMenuComponent', () => {
  let component: UserStatusMenuComponent;
  let fixture: ComponentFixture<UserStatusMenuComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UserStatusMenuComponent]
    });
    fixture = TestBed.createComponent(UserStatusMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
