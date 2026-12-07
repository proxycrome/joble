import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChatEmptyDashboardComponent } from './chat-empty-dashboard.component';

describe('ChatEmptyDashboardComponent', () => {
  let component: ChatEmptyDashboardComponent;
  let fixture: ComponentFixture<ChatEmptyDashboardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ChatEmptyDashboardComponent]
    });
    fixture = TestBed.createComponent(ChatEmptyDashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
