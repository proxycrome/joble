import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiSophiaAvatarComponent } from './ai-sophia-avatar.component';

describe('AiSophiaAvatarComponent', () => {
  let component: AiSophiaAvatarComponent;
  let fixture: ComponentFixture<AiSophiaAvatarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AiSophiaAvatarComponent],
    });
    fixture = TestBed.createComponent(AiSophiaAvatarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
