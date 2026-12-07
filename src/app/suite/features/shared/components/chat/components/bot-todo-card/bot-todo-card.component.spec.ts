import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BotTodoCardComponent } from './bot-todo-card.component';

describe('BotTodoCardComponent', () => {
  let component: BotTodoCardComponent;
  let fixture: ComponentFixture<BotTodoCardComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BotTodoCardComponent]
    });
    fixture = TestBed.createComponent(BotTodoCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
