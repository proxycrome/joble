import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FloatingChatMainComponent } from './floating-chat-main.component';

describe('FloatingChatMainComponent', () => {
  let component: FloatingChatMainComponent;
  let fixture: ComponentFixture<FloatingChatMainComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FloatingChatMainComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FloatingChatMainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
