import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatCircleComponent } from './chat-circle.component';

describe('ChatCircleComponent', () => {
  let component: ChatCircleComponent;
  let fixture: ComponentFixture<ChatCircleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChatCircleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ChatCircleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
