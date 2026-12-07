import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviteMembersPageComponent } from './invite-members-page.component';

describe('InviteMembersPageComponent', () => {
  let component: InviteMembersPageComponent;
  let fixture: ComponentFixture<InviteMembersPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InviteMembersPageComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InviteMembersPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
