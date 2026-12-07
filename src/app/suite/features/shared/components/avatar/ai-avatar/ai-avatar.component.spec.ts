import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiAvatarComponent } from './ai-avatar.component';

describe('AiAvatarComponent', () => {
  let component: AiAvatarComponent;
  let fixture: ComponentFixture<AiAvatarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiAvatarComponent]
    });
    fixture = TestBed.createComponent(AiAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
