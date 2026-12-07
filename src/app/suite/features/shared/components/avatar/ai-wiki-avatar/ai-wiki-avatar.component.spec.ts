import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiWikiAvatarComponent } from './ai-wiki-avatar.component';

describe('AiWikiAvatarComponent', () => {
  let component: AiWikiAvatarComponent;
  let fixture: ComponentFixture<AiWikiAvatarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AiWikiAvatarComponent]
    });
    fixture = TestBed.createComponent(AiWikiAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
