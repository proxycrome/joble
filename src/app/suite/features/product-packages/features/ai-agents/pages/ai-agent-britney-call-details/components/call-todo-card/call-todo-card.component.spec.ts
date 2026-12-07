import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CallTodoCardComponent } from './call-todo-card.component';

describe('CallTodoCardComponent', () => {
  let component: CallTodoCardComponent;
  let fixture: ComponentFixture<CallTodoCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CallTodoCardComponent]
    });
    fixture = TestBed.createComponent(CallTodoCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
