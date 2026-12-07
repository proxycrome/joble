
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnreadMessageCountBadgeComponent } from './unread-message-count-badge.component';

describe('UnreadMessageCountBadgeComponent', () => {
  let component: UnreadMessageCountBadgeComponent;
  let fixture: ComponentFixture<UnreadMessageCountBadgeComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [UnreadMessageCountBadgeComponent]
    });
    fixture = TestBed.createComponent(UnreadMessageCountBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
