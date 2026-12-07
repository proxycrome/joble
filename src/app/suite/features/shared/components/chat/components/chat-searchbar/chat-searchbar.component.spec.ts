import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatSearchbarComponent } from './chat-searchbar.component';

describe('ChatSearchbarComponent', () => {
  let component: ChatSearchbarComponent;
  let fixture: ComponentFixture<ChatSearchbarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatSearchbarComponent]
    });
    fixture = TestBed.createComponent(ChatSearchbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
