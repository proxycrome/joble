import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserProfileAvatarTwoComponent } from './user-profile-avatar-two.component';

describe('UserProfileAvatarTwoComponent', () => {
  let component: UserProfileAvatarTwoComponent;
  let fixture: ComponentFixture<UserProfileAvatarTwoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UserProfileAvatarTwoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserProfileAvatarTwoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
